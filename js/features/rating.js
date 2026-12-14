/* End-of-page star rating section with verified local device persistence. */
(() => {
  'use strict';

  const Apex = (window.Apex = window.Apex || {});

  function initRating() {
    const { qs, qsa, store } = Apex.utils;

    const starsHost = qs('#rateStars');
    const starBtns = qsa('#rateStars button');
    const submitBtn = qs('#rateSubmit');
    const statusEl = qs('#rateStatus');

    if (!starsHost || !starBtns.length || !submitBtn) return;

    const STORAGE_KEY = 'apex-rating';
    let selected = 0;
    let submittedRating = 0;
    let savedPersisted = false;
    let popTimer = 0;

    function applyStars(value) {
      starBtns.forEach((btn, idx) => {
        const starNum = idx + 1;
        btn.classList.toggle('lit', starNum <= value);
        btn.setAttribute('aria-pressed', String(starNum === value));
      });
    }

    function previewHover(value) {
      starBtns.forEach((btn, idx) => {
        btn.classList.toggle('hover', idx + 1 <= value);
      });
    }

    function pulseStar(btn) {
      clearTimeout(popTimer);
      starBtns.forEach(b => b.classList.remove('pop'));
      btn.classList.add('pop');
      popTimer = setTimeout(() => btn.classList.remove('pop'), 180);
    }

    function selectStar(value, btn) {
      selected = value;
      previewHover(0);
      applyStars(value);
      if (btn) pulseStar(btn);

      const alreadySubmitted = submittedRating === value;
      submitBtn.disabled = alreadySubmitted;

      if (statusEl) {
        if (alreadySubmitted) {
          statusEl.textContent = savedPersisted
            ? `Saved on this device: ${value}/5.`
            : `Rated ${value}/5 for this session (local storage unavailable).`;
        } else {
          statusEl.textContent = `${value}/5 selected — click Submit Rating to save on this device.`;
        }
      }
    }

    function submitRating() {
      if (!Number.isInteger(selected) || selected < 1 || selected > 5 || submittedRating === selected) return;
      const savedOk = store.set(STORAGE_KEY, selected);
      submittedRating = selected;
      savedPersisted = savedOk;
      submitBtn.disabled = true;
      if (statusEl) {
        statusEl.textContent = savedOk
          ? `Thank you — your ${selected}/5 rating was saved on this device.`
          : `Selected ${selected}/5 for this session, but local storage is unavailable so it could not be saved on this device.`;
      }
    }

    starBtns.forEach((btn, idx) => {
      const val = idx + 1;
      btn.addEventListener('pointerenter', e => {
        if (e.pointerType !== 'touch') previewHover(val);
      });
      btn.addEventListener('click', () => selectStar(val, btn));
      btn.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
          e.preventDefault();
          starBtns[Math.min(starBtns.length - 1, idx + 1)].focus();
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
          e.preventDefault();
          starBtns[Math.max(0, idx - 1)].focus();
        } else if (e.key === 'Home') {
          e.preventDefault();
          starBtns[0].focus();
        } else if (e.key === 'End') {
          e.preventDefault();
          starBtns[starBtns.length - 1].focus();
        }
      });
    });

    starsHost.addEventListener('pointerleave', () => previewHover(0));
    submitBtn.addEventListener('click', submitRating);

    const raw = store.get(STORAGE_KEY);
    const saved = raw === null ? 0 : Number(raw);
    if (Number.isInteger(saved) && saved >= 1 && saved <= 5) {
      selected = saved;
      submittedRating = saved;
      savedPersisted = true;
      applyStars(saved);
      submitBtn.disabled = true;
      if (statusEl) statusEl.textContent = `Saved on this device: ${saved}/5.`;
    }
  }

  Apex.initRating = initRating;
})();
