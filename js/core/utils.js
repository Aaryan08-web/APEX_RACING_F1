/* Core DOM, storage, focus-management, motion, and Web Audio utilities. */
(() => {
  'use strict';

  const Apex = (window.Apex = window.Apex || {});

  const qs = (selector, root = document) => root.querySelector(selector);
  const qsa = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  function createEl(tag, attrs = {}, options = {}) {
    const node = document.createElement(tag);
    for (const key in attrs) {
      if (Object.prototype.hasOwnProperty.call(attrs, key) && attrs[key] !== undefined && attrs[key] !== null) {
        node.setAttribute(key, String(attrs[key]));
      }
    }
    if (options.text !== undefined) node.textContent = options.text;
    else if (options.html !== undefined) node.innerHTML = options.html;
    return node;
  }

  function setPressed(buttons, activeButton) {
    buttons.forEach(btn => btn.setAttribute('aria-pressed', String(btn === activeButton)));
  }

  const store = {
    get(key) {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, String(value));
        return true;
      } catch {
        /* localStorage may be disabled in private browsing */
        return false;
      }
    }
  };

  /* Live reduced-motion preference */
  const motionQuery = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;
  let reducedMotion = motionQuery ? motionQuery.matches : false;
  if (motionQuery) {
    const onMotionChange = e => { reducedMotion = e.matches; };
    if (typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', onMotionChange);
    } else if (typeof motionQuery.addListener === 'function') {
      motionQuery.addListener(onMotionChange);
    }
  }
  const prefersReducedMotion = () => reducedMotion;

  /* Keyed scroll lock prevents overlays from overriding one another */
  const activeLocks = new Set();
  function syncScrollLock() {
    document.body.style.overflow = activeLocks.size > 0 ? 'hidden' : '';
  }
  function lockScroll(key) {
    activeLocks.add(key);
    syncScrollLock();
  }
  function unlockScroll(key) {
    activeLocks.delete(key);
    syncScrollLock();
  }

  /* Focus trap helper for modal dialogs */
  const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
  function trapFocus(container, event) {
    if (event.key !== 'Tab' || !container || container.hidden) return;
    const focusables = qsa(FOCUSABLE, container).filter(node => !node.hidden && node.offsetParent !== null);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const wrapAngle = deg => ((deg + 180) % 360 + 360) % 360 - 180;

  /* Web Audio engine synthesizer & start-light tone */
  function createAudioController() {
    const AC = window.AudioContext || window.webkitAudioContext;
    const state = { ctx: null, gain: null, lp: null, osc: null, on: false };

    function init() {
      if (state.ctx) return true;
      if (!AC) return false;
      try {
        const ctx = new AC();
        const gain = ctx.createGain();
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 900;
        gain.gain.value = 0;
        lp.connect(gain);
        gain.connect(ctx.destination);
        const osc = [['sawtooth', 1], ['square', 0.5], ['sawtooth', 1.51]].map(([type, mult]) => {
          const o = ctx.createOscillator();
          o.type = type;
          o.frequency.value = 80 * mult;
          o.connect(lp);
          o.start();
          return [o, mult];
        });
        Object.assign(state, { ctx, gain, lp, osc });
        return true;
      } catch {
        return false;
      }
    }

    function toggle() {
      if (!init()) return false;
      state.on = !state.on;
      if (state.on) {
        if (state.ctx.state === 'suspended') state.ctx.resume().catch(() => {});
      } else {
        const now = state.ctx.currentTime;
        state.gain.gain.setTargetAtTime(0, now, 0.04);
      }
      return state.on;
    }

    function setEngineRev(rev) {
      if (!state.ctx || !state.on || document.hidden) return;
      if (state.ctx.state === 'suspended') return;
      const t = state.ctx.currentTime;
      const freq = 62 + rev * 260;
      state.osc.forEach(([o, mult]) => o.frequency.setTargetAtTime(freq * mult, t, 0.08));
      state.lp.frequency.setTargetAtTime(500 + rev * 2600, t, 0.1);
      state.gain.gain.setTargetAtTime(0.025 + rev * 0.04, t, 0.12);
    }

    function beep(freq, dur) {
      if (!state.on || !state.ctx || state.ctx.state !== 'running') return;
      const now = state.ctx.currentTime;
      const osc = state.ctx.createOscillator();
      const gain = state.ctx.createGain();
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(state.ctx.destination);
      osc.start(now);
      osc.stop(now + dur);
    }

    document.addEventListener('visibilitychange', () => {
      if (!state.ctx) return;
      if (document.hidden) {
        state.ctx.suspend().catch(() => {});
      } else if (state.on) {
        state.ctx.resume().catch(() => {});
      }
    });

    return {
      isSupported: () => Boolean(AC),
      isOn: () => state.on,
      toggle,
      setEngineRev,
      beep
    };
  }

  Apex.utils = {
    qs,
    qsa,
    createEl,
    setPressed,
    store,
    prefersReducedMotion,
    lockScroll,
    unlockScroll,
    trapFocus,
    clamp,
    wrapAngle,
    audio: createAudioController()
  };
})();
