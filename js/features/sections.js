/* Interactive educational and championship sections. */
(() => {
  'use strict';

  const Apex = (window.Apex = window.Apex || {});

  function initSections(ctx) {
    const { qs, qsa, createEl, setPressed } = Apex.utils;
    const {
      PARTS, UNITS, TYRES, TEAMS, DRIVERS, CAL,
      CHAMPIONS, TIMELINE, WEEK, PTS, FLAGS, MONTHS, DECADES
    } = Apex.data;

    const { state, getStage, onLayoutChange, onTeamChange } = ctx;

    function makeButtonGroup(hostSelector, labels, onClick, isHtml = false) {
      const host = qs(hostSelector);
      if (!host) return [];
      return labels.map((label, i) => {
        const btn = createEl(
          'button',
          { type: 'button', 'aria-pressed': 'false' },
          isHtml ? { html: label } : { text: label }
        );
        btn.addEventListener('click', () => onClick(i, btn));
        host.appendChild(btn);
        return btn;
      });
    }

    /* 01 · Anatomy */
    const partNameEl = qs('#partName');
    const partTextEl = qs('#partText');
    const partBtns = makeButtonGroup('#parts', PARTS.map(p => p[0]), i => selectPart(state.part === i ? -1 : i));

    function selectPart(i) {
      state.part = i;
      setPressed(partBtns, partBtns[i]);
      if (partNameEl) partNameEl.textContent = i < 0 ? 'Pick a part' : PARTS[i][0];
      if (partTextEl) {
        partTextEl.textContent = i < 0
          ? 'Choose a component to light it up and move the camera to it.'
          : PARTS[i][2];
      }
      const stage = getStage();
      if (stage) stage.highlight(i < 0 ? null : PARTS[i][1]);
    }
    selectPart(-1);

    /* 02 · Aerodynamics */
    const aeroBtns = qsa('[data-aero]');
    const mDownEl = qs('#mDown');
    const mDragEl = qs('#mDrag');
    const aeroTextEl = qs('#aeroText');
    const studioAeroBtn = qs('#sAero');

    function setAero(v) {
      state.aero = v;
      aeroBtns.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.aero) === v)));
      if (mDownEl) mDownEl.style.transform = `scaleX(${v ? 0.42 : 0.88})`;
      if (mDragEl) mDragEl.style.transform = `scaleX(${v ? 0.34 : 0.8})`;
      if (aeroTextEl) {
        aeroTextEl.textContent = v
          ? 'Flaps open. Less air resistance, so higher top speed and less energy used.'
          : 'Flaps closed. More load on the tyres, so higher cornering speed.';
      }
      if (studioAeroBtn) studioAeroBtn.setAttribute('aria-pressed', String(Boolean(v)));
    }
    aeroBtns.forEach(b => b.addEventListener('click', () => setAero(Number(b.dataset.aero))));
    setAero(0);

    /* 03 · Power unit */
    const unitNameEl = qs('#unitName');
    const unitTextEl = qs('#unitText');
    const xrayBtn = qs('#xray');

    function showUnit() {
      setPressed(unitBtns, unitBtns[state.unit]);
      if (unitNameEl) unitNameEl.textContent = UNITS[state.unit][0];
      if (unitTextEl) unitTextEl.textContent = UNITS[state.unit][2];
      const stage = getStage();
      if (stage) stage.unit(UNITS[state.unit][1]);
    }

    function toggleXray() {
      state.xrayOn = !state.xrayOn;
      if (xrayBtn) xrayBtn.setAttribute('aria-pressed', String(state.xrayOn));
    }

    const unitBtns = makeButtonGroup('#units', UNITS.map(u => u[0]), i => {
      state.unit = i;
      showUnit();
      if (!state.xrayOn) toggleXray();
    });
    if (xrayBtn) xrayBtn.addEventListener('click', toggleXray);

    /* 04 · Tyres & pit stop */
    const tyreTextEl = qs('#tyreText');
    const pitBtn = qs('#pit');
    const pitTimeEl = qs('#pitTime');
    let lastPitText = '0.00s';

    const tyreBtns = makeButtonGroup(
      '#compounds',
      TYRES.map(t => `<i class="tyre-dot" aria-hidden="true" style="--c:${t[1]}"></i>${t[0]}`),
      i => showTyre(i),
      true
    );

    function showTyre(i) {
      state.tyre = i;
      setPressed(tyreBtns, tyreBtns[i]);
      if (tyreTextEl) tyreTextEl.textContent = TYRES[i][2];
      const stage = getStage();
      if (stage) stage.compound(TYRES[i][1]);
    }

    if (pitBtn) {
      pitBtn.addEventListener('click', () => {
        const stage = getStage();
        if (stage && stage.pit()) pitBtn.disabled = true;
      });
    }

    function onPitProgress(seconds) {
      const nextText = seconds.toFixed(2) + 's';
      if (pitTimeEl && nextText !== lastPitText) {
        lastPitText = nextText;
        pitTimeEl.textContent = nextText;
      }
    }

    function onPitComplete() {
      if (pitBtn) pitBtn.disabled = false;
    }

    /* 05 · Race weekend */
    const weekBtns = qsa('[data-week]');
    const daysEl = qs('#days');
    const ptsTitleEl = qs('#ptsTitle');
    const ptsEl = qs('#pts');
    const flagsEl = qs('#flags');

    function showWeek(k) {
      weekBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.week === k)));
      if (daysEl) {
        daysEl.innerHTML = WEEK[k].map(d =>
          `<div class="panel"><h3>${d[0]}</h3><ul>${d[1].map(r =>
            `<li class="${r[2] ? 'key' : ''}">${r[0]}<span>${r[1]}</span></li>`
          ).join('')}</ul></div>`
        ).join('');
      }
      if (ptsTitleEl) {
        ptsTitleEl.textContent = k === 'std'
          ? 'Grand Prix points'
          : 'Sprint points (the Grand Prix still pays 25 to 1)';
      }
      if (ptsEl) {
        ptsEl.innerHTML = PTS[k].map((p, i) => `<div><b>${p}</b><span>P${i + 1}</span></div>`).join('');
      }
    }
    weekBtns.forEach(b => b.addEventListener('click', () => showWeek(b.dataset.week)));
    showWeek('std');
    if (flagsEl) {
      flagsEl.innerHTML = FLAGS.map(f =>
        `<div><i aria-hidden="true" style="background:${f[0]}"></i><span>${f[1]}</span></div>`
      ).join('');
    }

    /* 06 · Teams and liveries */
    const teamGridEl = qs('#teamgrid');
    const swatchesEl = qs('#swatches');
    const teamNameEl = qs('#teamName');
    const teamInfoEl = qs('#teamInfo');

    const teamBtns = TEAMS.map((t, i) => {
      const btn = createEl('button', { type: 'button', style: `--c:${t[1]}`, 'aria-pressed': 'false' }, {
        html: `<i aria-hidden="true"></i><span>${t[0]}</span>`
      });
      btn.addEventListener('click', () => setTeam(i));
      if (teamGridEl) teamGridEl.appendChild(btn);
      return btn;
    });

    const swatches = TEAMS.map((t, i) => {
      const btn = createEl('button', {
        type: 'button',
        style: `--c:${t[1]}`,
        'aria-label': `${t[0]} colours`,
        title: t[0],
        'aria-pressed': 'false'
      });
      btn.addEventListener('click', () => setTeam(i));
      if (swatchesEl) swatchesEl.appendChild(btn);
      return btn;
    });

    function setTeam(i) {
      state.team = i;
      const t = TEAMS[i];
      setPressed(teamBtns, teamBtns[i]);
      setPressed(swatches, swatches[i]);
      if (teamNameEl) teamNameEl.textContent = t[0];
      if (teamInfoEl) {
        teamInfoEl.innerHTML = `<dt>Drivers</dt><dd>${t[3]}</dd><dt>Power unit</dt><dd>${t[4]}</dd><dt>2026 result</dt><dd>P${t[5]}, ${t[6]} points</dd>`;
      }
      const stage = getStage();
      if (stage) stage.livery(t[1], t[2]);
      if (onTeamChange) onTeamChange();
    }
    setTeam(1);

    /* 07 · Standings */
    const standingsTable = qs('#standings');
    const moreBtn = qs('#more');
    const stBtns = qsa('[data-st]');
    let stMode = 'd';
    let stAll = false;

    function renderStandings() {
      const isDrivers = stMode === 'd';
      const rows = isDrivers
        ? DRIVERS.slice(0, stAll ? DRIVERS.length : 10).map(r => [r[0], TEAMS[r[1]][0], TEAMS[r[1]][1], r[2]])
        : TEAMS.map(t => [t[0], '', t[1], t[6]]);
      const max = rows[0][3] || 1;
      if (standingsTable) {
        standingsTable.innerHTML =
          `<caption class="sr-only">${isDrivers ? '2026 Drivers Championship standings' : '2026 Constructors Championship standings'}</caption>` +
          `<thead><tr><th scope="col">Pos</th><th scope="col">${isDrivers ? 'Driver' : 'Team'}</th><th scope="col">Points</th></tr></thead>` +
          `<tbody>${rows.map((r, i) =>
            `<tr><td>${i + 1}</td><td class="wide-cell">${r[0]} ${r[1] ? `<span class="small">${r[1]}</span>` : ''}<div class="bar" style="--c:${r[2]};width:${Math.max(0.5, (r[3] / max) * 100)}%"></div></td><td>${r[3]}</td></tr>`
          ).join('')}</tbody>`;
      }
      if (moreBtn) {
        moreBtn.hidden = !isDrivers;
        moreBtn.textContent = stAll ? 'Show top 10' : 'Show all drivers';
        moreBtn.setAttribute('aria-expanded', String(stAll));
      }
    }

    stBtns.forEach(b => b.addEventListener('click', () => {
      stMode = b.dataset.st;
      setPressed(stBtns, b);
      renderStandings();
      onLayoutChange();
    }));

    if (moreBtn) {
      moreBtn.addEventListener('click', () => {
        stAll = !stAll;
        renderStandings();
        onLayoutChange();
      });
    }
    renderStandings();

    /* 08 · Calendar */
    const calEl = qs('#cal');
    const calBtns = qsa('[data-cal]');
    const countdownEl = qs('#countdown');

    function renderCalendar(filter) {
      if (!calEl) return;
      calEl.innerHTML = CAL
        .map((r, i) => ({ r, i }))
        .filter(o => filter === 'all' || o.r[3])
        .map(({ r, i }) => {
          const [m, d] = r[0].split('-').map(Number);
          return `<article><small><span>R${i + 1} \u00b7 ${d} ${MONTHS[m - 1]}</span>${r[3] ? '<em>SPRINT</em>' : ''}</small><h3>${r[1]}</h3><p>${r[2]}</p></article>`;
        }).join('');
    }
    calBtns.forEach(b => b.addEventListener('click', () => {
      setPressed(calBtns, b);
      renderCalendar(b.dataset.cal);
      onLayoutChange();
    }));
    renderCalendar('all');

    if (countdownEl) {
      const now = Date.now();
      const next = CAL
        .map((r, i) => ({ r, i, endTs: new Date(`2027-${r[0]}T23:59:00`).getTime() }))
        .find(o => o.endTs > now);
      if (!next) {
        countdownEl.textContent = 'The 2027 season has finished.';
      } else {
        const days = Math.max(0, Math.ceil((new Date(`2027-${next.r[0]}T00:00:00`).getTime() - now) / 864e5));
        countdownEl.textContent = `${days} days until the ${next.r[1]} Grand Prix, round ${next.i + 1}.`;
      }
    }

    /* 09 · History */
    const champsTable = qs('#champs');
    const timelineEl = qs('#timeline');

    const decBtns = makeButtonGroup('#decades', DECADES.map(d => d + 's'), i => showDecade(i));
    function showDecade(i) {
      setPressed(decBtns, decBtns[i]);
      if (champsTable) {
        const decade = DECADES[i];
        champsTable.innerHTML =
          `<caption class="sr-only">Formula 1 World Champions in the ${decade}s</caption>` +
          `<thead><tr><th scope="col">Year</th><th scope="col">Champion</th><th scope="col">Team</th></tr></thead>` +
          `<tbody>${CHAMPIONS
            .filter(c => c[0] >= decade && c[0] < decade + 10)
            .map(c => `<tr><td>${c[0]}</td><td>${c[1]}</td><td>${c[2]}</td></tr>`)
            .join('')}</tbody>`;
      }
      onLayoutChange();
    }
    showDecade(7);

    if (timelineEl) {
      timelineEl.innerHTML = TIMELINE.map(t => `<li><b>${t[0]}</b><span>${t[1]}</span></li>`).join('');
    }

    return {
      selectPart,
      setAero,
      showUnit,
      showTyre,
      setTeam,
      onPitProgress,
      onPitComplete
    };
  }

  Apex.initSections = initSections;
})();
