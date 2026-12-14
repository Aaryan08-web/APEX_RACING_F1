/* Application bootstrap: navigation, scroll tracking, intro sequence, 360 studio, and 3D stage init. */
(() => {
  'use strict';

  const Apex = (window.Apex = window.Apex || {});
  const {
    qs, qsa, createEl, prefersReducedMotion,
    lockScroll, unlockScroll, trapFocus, clamp, audio
  } = Apex.utils;

  /* Shared application state */
  const state = {
    team: 1,
    aero: 0,
    xrayOn: true,
    part: -1,
    unit: 0,
    tyre: 0,
    studio: false,
    studioXray: false,
    booting: false,
    gameArming: false,
    progressI: 0,
    orbit: { az: 35, el: 14, r: 9, spin: !prefersReducedMotion(), pts: new Map(), pinch: 0 }
  };

  let stage = null;
  const getStage = () => stage;

  /* Navigation & section tracking */
  const secs = qsa('main .sec');
  const railEl = qs('#rail');
  const menuEl = qs('#menu');
  const menuCloseBtn = qs('#menuX');
  const burgerBtn = qs('#burger');
  const progressEl = qs('#progress');

  secs.forEach((sec, i) => {
    const name = sec.dataset.name || sec.id;
    if (railEl) railEl.appendChild(createEl('a', { href: '#' + sec.id, 'aria-label': name, title: name }));
    if (menuEl) {
      menuEl.appendChild(createEl('a', { href: '#' + sec.id }, {
        html: `<small>${String(i).padStart(2, '0')}</small>${name}`
      }));
    }
  });

  const railLinks = qsa('#rail a');
  const navLinks = qsa('.links a');

  function openMenu(open) {
    if (!menuEl) return;
    menuEl.hidden = !open;
    if (burgerBtn) burgerBtn.setAttribute('aria-expanded', String(open));
    if (open) lockScroll('menu');
    else unlockScroll('menu');
    const targetFocus = open ? menuCloseBtn : burgerBtn;
    if (targetFocus) targetFocus.focus({ preventScroll: true });
  }

  if (burgerBtn) burgerBtn.addEventListener('click', () => openMenu(true));
  if (menuCloseBtn) menuCloseBtn.addEventListener('click', () => openMenu(false));
  if (menuEl) {
    qsa('a', menuEl).forEach(a => a.addEventListener('click', () => openMenu(false)));
    menuEl.addEventListener('keydown', e => trapFocus(menuEl, e));
  }

  let tops = [];
  let maxScroll = 1;
  let activeIdx = -1;
  let measureRaf = 0;

  function onScroll() {
    if (!tops.length || state.studio) return;
    const y = window.scrollY;
    const vh = window.innerHeight || 1;
    const mid = y + vh / 2;
    let i = 0;
    while (i < tops.length - 1 && mid >= tops[i + 1].top) i++;

    const s = tops[i];
    const half = vh * 0.5;
    let p = i;
    if (i < tops.length - 1 && mid > s.top + s.h - half) {
      p = i + Math.min(0.5, (mid - (s.top + s.h - half)) / (2 * half));
    }
    if (i > 0 && mid < s.top + half) {
      p = i - 0.5 + Math.max(0, (mid - s.top) / (2 * half));
    }
    state.progressI = p;

    if (i !== activeIdx) {
      activeIdx = i;
      railLinks.forEach((a, k) => a.classList.toggle('on', k === i));
      navLinks.forEach(a => a.classList.toggle('on', a.hash === '#' + secs[i].id));
    }
    if (progressEl) {
      progressEl.style.transform = `scaleX(${Math.min(1, y / maxScroll)})`;
    }
  }

  function measure() {
    const vh = window.innerHeight || 1;
    tops = secs.map(s => ({ top: s.offsetTop, h: s.offsetHeight }));
    maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    onScroll();
  }

  function measureSoon() {
    cancelAnimationFrame(measureRaf);
    measureRaf = requestAnimationFrame(measure);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', measureSoon);
  window.addEventListener('orientationchange', measureSoon);
  if ('ResizeObserver' in window && qs('main')) {
    new ResizeObserver(measureSoon).observe(qs('main'));
  }

  if ('IntersectionObserver' in window && !prefersReducedMotion()) {
    document.documentElement.classList.add('anim');
    const revealIo = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const col = entry.target.querySelector('.col');
          if (col) col.classList.add('enter');
          revealIo.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -15% 0px' });
    secs.slice(1).forEach(s => revealIo.observe(s));
  }

  /* Feature initializations */
  let galleryApi = null;
  const sectionsApi = Apex.initSections({
    state,
    getStage,
    onLayoutChange: measureSoon,
    onTeamChange: () => {
      if (galleryApi) galleryApi.invalidate(true);
    }
  });
  galleryApi = Apex.initGallery({ state, getStage });
  Apex.initReactionGame({ state });
  Apex.initRating();

  /* Sound toggle */
  const soundBtn = qs('#sound');
  if (soundBtn) {
    if (!audio.isSupported()) {
      soundBtn.disabled = true;
      soundBtn.title = 'Web Audio is not supported in this browser';
    } else {
      soundBtn.addEventListener('click', () => {
        const enabled = audio.toggle();
        soundBtn.textContent = enabled ? 'Sound on' : 'Sound off';
        soundBtn.setAttribute('aria-pressed', String(enabled));
      });
    }
  }

  /* 360-degree studio */
  const studioEl = qs('#studio');
  const sExitBtn = qs('#sExit');
  const sAeroBtn = qs('#sAero');
  const sXrayBtn = qs('#sXray');
  const sSpinBtn = qs('#sSpin');
  let studioReturnY = 0;
  let studioSavedAero = 0;
  let studioOpener = null;

  function setStudio(open, openerEl = null) {
    if (open === state.studio || (open && !stage)) return;
    if (open) {
      studioReturnY = window.scrollY;
      studioSavedAero = state.aero;
      studioOpener = openerEl || document.activeElement;
      state.orbit.az = 35;
      state.orbit.el = 14;
      state.orbit.r = 9;
      if (state.part >= 0) sectionsApi.selectPart(-1);
    }
    state.studio = open;
    state.studioXray = false;
    document.body.classList.toggle('inspect', open);
    if (studioEl) studioEl.hidden = !open;
    if (sXrayBtn) sXrayBtn.setAttribute('aria-pressed', 'false');

    if (open) {
      if (sExitBtn) sExitBtn.focus({ preventScroll: true });
    } else {
      sectionsApi.setAero(studioSavedAero);
      window.scrollTo({ top: studioReturnY, behavior: 'instant' });
      onScroll();
      if (studioOpener && typeof studioOpener.focus === 'function') {
        studioOpener.focus({ preventScroll: true });
      }
      studioOpener = null;
    }
  }

  qsa('[data-studio]').forEach(btn => {
    btn.addEventListener('click', () => setStudio(true, btn));
  });
  if (sExitBtn) sExitBtn.addEventListener('click', () => setStudio(false));
  if (sAeroBtn) sAeroBtn.addEventListener('click', () => sectionsApi.setAero(state.aero ? 0 : 1));
  if (sXrayBtn) {
    sXrayBtn.addEventListener('click', () => {
      state.studioXray = !state.studioXray;
      sXrayBtn.setAttribute('aria-pressed', String(state.studioXray));
    });
  }
  if (sSpinBtn) {
    sSpinBtn.setAttribute('aria-pressed', String(state.orbit.spin));
    sSpinBtn.addEventListener('click', () => {
      state.orbit.spin = !state.orbit.spin;
      sSpinBtn.setAttribute('aria-pressed', String(state.orbit.spin));
    });
  }

  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (galleryApi.isOpen()) galleryApi.closeLight();
      else if (state.studio) setStudio(false);
      else if (menuEl && !menuEl.hidden) openMenu(false);
    }
    if (galleryApi.isOpen()) {
      if (e.key === 'ArrowLeft') galleryApi.stepLight(-1);
      if (e.key === 'ArrowRight') galleryApi.stepLight(1);
    }
    if (state.studio && e.key.startsWith('Arrow')) {
      e.preventDefault();
      if (e.key === 'ArrowLeft') state.orbit.az += 8;
      if (e.key === 'ArrowRight') state.orbit.az -= 8;
      if (e.key === 'ArrowUp') state.orbit.el = clamp(state.orbit.el + 5, 2, 85);
      if (e.key === 'ArrowDown') state.orbit.el = clamp(state.orbit.el - 5, 2, 85);
    }
  });

  /* Start-signal intro */
  const preEl = qs('#pre');
  const skipBtn = qs('#skip');
  let introSkipped = false;
  let revealIntro = null;

  if (skipBtn) {
    skipBtn.addEventListener('click', () => {
      introSkipped = true;
      if (revealIntro) {
        revealIntro();
      } else if (preEl) {
        preEl.hidden = true;
        unlockScroll('intro');
      }
    });
  }

  function runIntro() {
    const preLights = qs('#preLights');
    const preText = qs('#preText');
    if (!preEl || !preLights || introSkipped) return;

    if (prefersReducedMotion()) {
      preEl.hidden = true;
      return;
    }

    const cols = Array.from(preLights.children);
    const timers = [];
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));

    state.booting = true;
    lockScroll('intro');

    revealIntro = function reveal() {
      if (!state.booting) return;
      timers.forEach(clearTimeout);
      state.booting = false;
      unlockScroll('intro');
      preEl.classList.add('done');
      const heroCol = qs('#grid .col');
      if (heroCol && !prefersReducedMotion()) heroCol.classList.add('enter');
      setTimeout(() => { preEl.hidden = true; }, 700);
    };

    cols.forEach((c, i) => at(500 + 700 * i, () => {
      c.classList.add('on');
      if (preText) preText.textContent = i < 4 ? 'Cars on the grid' : 'Hold\u2026';
    }));
    at(500 + 700 * 4 + 1100, () => {
      cols.forEach(c => c.classList.remove('on'));
      preEl.classList.add('go');
      if (preText) preText.textContent = 'Lights out and away we go!';
    });
    at(500 + 700 * 4 + 1900, revealIntro);
  }

  /* Boot 3D stage with graceful fallback */
  try {
    stage = Apex.createStage({
      canvas: qs('#gl'),
      veil: qs('#veil'),
      sections: secs,
      getState: () => state,
      onPartExit: () => sectionsApi.selectPart(-1),
      onPitSwap: () => sectionsApi.showTyre((state.tyre + 1) % 3),
      onPitProgress: seconds => sectionsApi.onPitProgress(seconds),
      onPitComplete: () => sectionsApi.onPitComplete(),
      onContextRestored: () => {
        galleryApi.invalidate(true);
      }
    });
    galleryApi.setWebGLAvailable(true);
    galleryApi.observe();
  } catch (err) {
    console.warn('3D disabled:', err && err.message ? err.message : err);
    document.body.classList.add('nogl');
    qsa('[data-studio], #pit').forEach(b => { b.hidden = true; });
    galleryApi.setWebGLAvailable(false);
  }

  sectionsApi.showUnit();
  sectionsApi.showTyre(0);
  requestAnimationFrame(() => requestAnimationFrame(runIntro));
  measure();
  window.addEventListener('load', measure);
})();
