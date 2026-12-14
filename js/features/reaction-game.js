/* Five-red-lights reaction-time game. */
(() => {
  'use strict';

  const Apex = (window.Apex = window.Apex || {});

  function initReactionGame(ctx) {
    const { qs, createEl, store, audio } = Apex.utils;
    const { state } = ctx;

    const lightsEl = qs('#lights');
    const reactEl = qs('#react');
    const goBtn = qs('#go');
    const bestEl = qs('#best');

    const lamps = [];
    if (lightsEl) {
      for (let i = 0; i < 5; i++) {
        const col = createEl('div', {}, { html: '<i></i><i></i>' });
        lightsEl.appendChild(col);
        lamps.push(col);
      }
    }

    const game = { phase: 'idle', timers: [], t0: 0 };

    function renderBest() {
      if (!bestEl) return;
      const best = store.get('lightsout-best');
      bestEl.textContent = best ? `Your best on this device: ${Number(best).toFixed(3)} s` : '';
    }

    function reset() {
      game.timers.forEach(clearTimeout);
      game.timers = [];
      lamps.forEach(l => l.classList.remove('on'));
      game.phase = 'idle';
      state.gameArming = false;
    }

    function start() {
      reset();
      game.phase = 'arming';
      state.gameArming = true;
      if (reactEl) reactEl.textContent = 'Wait\u2026';
      if (goBtn) goBtn.textContent = 'Tap on lights out';

      lamps.forEach((l, i) => {
        game.timers.push(setTimeout(() => {
          l.classList.add('on');
          audio.beep(440, 0.09);
        }, 800 * (i + 1)));
      });

      game.timers.push(setTimeout(() => {
        lamps.forEach(l => l.classList.remove('on'));
        game.phase = 'go';
        state.gameArming = false;
        game.t0 = performance.now();
      }, 4400 + Math.random() * 2400));
    }

    function tap() {
      if (game.phase === 'idle') {
        start();
        return;
      }
      if (game.phase === 'arming') {
        reset();
        if (reactEl) reactEl.textContent = 'Jump start!';
        if (goBtn) goBtn.textContent = 'Try again';
        return;
      }
      const elapsed = (performance.now() - game.t0) / 1000;
      reset();
      if (reactEl) reactEl.textContent = elapsed.toFixed(3) + ' s';
      if (goBtn) goBtn.textContent = 'Go again';
      const prevBest = Number(store.get('lightsout-best'));
      if (elapsed > 0.08 && (!prevBest || elapsed < prevBest)) {
        store.set('lightsout-best', elapsed);
      }
      renderBest();
    }

    let pointerTap = false;
    let pointerTimer = 0;

    function clearPointerTapSoon() {
      clearTimeout(pointerTimer);
      pointerTimer = setTimeout(() => { pointerTap = false; }, 120);
    }

    if (goBtn) {
      goBtn.addEventListener('pointerdown', e => {
        if (e.button) return;
        pointerTap = true;
        clearTimeout(pointerTimer);
        tap();
      });
      goBtn.addEventListener('pointerup', clearPointerTapSoon);
      goBtn.addEventListener('pointercancel', () => {
        pointerTap = false;
        clearTimeout(pointerTimer);
      });
      goBtn.addEventListener('click', () => {
        if (!pointerTap) tap();
        pointerTap = false;
        clearTimeout(pointerTimer);
      });
    }

    if (lightsEl) {
      lightsEl.addEventListener('pointerdown', e => {
        if (e.button) return;
        if (game.phase !== 'idle') tap();
      });
    }

    renderBest();
    return { reset };
  }

  Apex.initReactionGame = initReactionGame;
})();
