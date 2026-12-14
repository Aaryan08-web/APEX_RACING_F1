/* Staggered 3D render gallery and accessible lightbox viewer. */
(() => {
  'use strict';

  const Apex = (window.Apex = window.Apex || {});

  function initGallery(ctx) {
    const { qs, createEl, lockScroll, unlockScroll, trapFocus } = Apex.utils;
    const { SHOTS } = Apex.data;
    const { state, getStage } = ctx;

    const galHost = qs('#gal');
    const galNote = qs('#galNote');
    const lightEl = qs('#light');
    const lightImg = qs('#lightImg');
    const lightCap = qs('#lightCap');
    const lClose = qs('#lClose');
    const lPrev = qs('#lPrev');
    const lNext = qs('#lNext');

    const shots = new Array(SHOTS.length).fill('');
    let shotTeam = -1;
    let queueRaf = 0;
    let queueIndex = 0;
    let lightI = 0;

    const galBtns = SHOTS.map((s, i) => {
      const btn = createEl(
        'button',
        { type: 'button', 'aria-label': `Enlarge: ${s[0]}` },
        { html: `<img alt="3D render: ${s[0]}" hidden><span>${s[0]}</span>` }
      );
      btn.addEventListener('click', () => openLight(i));
      if (galHost) galHost.appendChild(btn);
      return btn;
    });

    function renderSingleShot(i) {
      const stage = getStage();
      if (!stage) return false;
      const dataUrl = stage.snapshot(SHOTS[i]);
      shots[i] = dataUrl;
      const img = galBtns[i] && galBtns[i].querySelector('img');
      if (img) {
        img.src = dataUrl;
        img.hidden = false;
      }
      return true;
    }

    function stepQueue() {
      queueRaf = 0;
      const stage = getStage();
      if (!stage || shotTeam !== state.team) return;
      if (queueIndex < SHOTS.length) {
        if (!shots[queueIndex]) renderSingleShot(queueIndex);
        queueIndex++;
        if (queueIndex < SHOTS.length) {
          queueRaf = requestAnimationFrame(stepQueue);
        }
      }
    }

    function renderShots() {
      const stage = getStage();
      if (!stage) return;
      if (shotTeam === state.team && queueIndex >= SHOTS.length) return;
      if (shotTeam !== state.team) {
        shots.fill('');
        shotTeam = state.team;
        queueIndex = 0;
      }
      cancelAnimationFrame(queueRaf);
      queueRaf = requestAnimationFrame(stepQueue);
    }

    function invalidate(immediateIfVisible = false) {
      shotTeam = -1;
      cancelAnimationFrame(queueRaf);
      queueRaf = 0;
      if (immediateIfVisible && galHost) {
        const rect = galHost.getBoundingClientRect();
        if (rect.top < window.innerHeight + 250 && rect.bottom > -250) {
          renderShots();
        }
      }
    }

    function openLight(i) {
      const stage = getStage();
      if (!stage) return;
      lightI = (i + SHOTS.length) % SHOTS.length;
      if (shotTeam !== state.team) {
        shots.fill('');
        shotTeam = state.team;
        queueIndex = 0;
      }
      if (!shots[lightI]) renderSingleShot(lightI);
      if (!shots[lightI]) return;

      if (lightImg) {
        lightImg.src = shots[lightI];
        lightImg.alt = `3D render: ${SHOTS[lightI][0]}`;
      }
      if (lightCap) lightCap.textContent = SHOTS[lightI][0];
      if (lightEl && lightEl.hidden) {
        lightEl.hidden = false;
        lockScroll('light');
        if (lClose) lClose.focus({ preventScroll: true });
      }
    }

    function closeLight() {
      if (!lightEl || lightEl.hidden) return;
      lightEl.hidden = true;
      unlockScroll('light');
      if (galBtns[lightI]) galBtns[lightI].focus({ preventScroll: true });
    }

    function stepLight(delta) {
      openLight(lightI + delta);
    }

    if (lClose) lClose.addEventListener('click', closeLight);
    if (lPrev) lPrev.addEventListener('click', () => openLight(lightI - 1));
    if (lNext) lNext.addEventListener('click', () => openLight(lightI + 1));

    if (lightEl) {
      lightEl.addEventListener('click', e => {
        if (e.target === lightEl) closeLight();
      });
      lightEl.addEventListener('keydown', e => {
        trapFocus(lightEl, e);
      });
    }

    function setWebGLAvailable(available) {
      galBtns.forEach(b => { b.disabled = !available; });
      if (galNote) galNote.hidden = available;
    }

    function observe() {
      const gallerySec = qs('#gallery');
      if (!gallerySec) return;
      let observeTimer = 0;
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(entries => {
          clearTimeout(observeTimer);
          if (entries[0].isIntersecting) {
            observeTimer = setTimeout(renderShots, 150);
          }
        }, { rootMargin: '220px' });
        io.observe(gallerySec);
      } else {
        renderShots();
      }
    }

    return {
      renderShots,
      invalidate,
      openLight,
      closeLight,
      stepLight,
      isOpen: () => Boolean(lightEl && !lightEl.hidden),
      setWebGLAvailable,
      observe
    };
  }

  Apex.initGallery = initGallery;
})();
