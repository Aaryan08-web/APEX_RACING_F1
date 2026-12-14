/* Three.js stage: renderer, lighting, environment, airflow, camera choreography, studio orbit, and snapshots. */
(() => {
  'use strict';

  const Apex = (window.Apex = window.Apex || {});

  function createStage(options) {
    const THREE = window.THREE;
    if (!THREE) throw new Error('3D library missing');

    const { qs, clamp, wrapAngle, prefersReducedMotion, audio } = Apex.utils;
    const { PARTS, TEAMS, VIEWS } = Apex.data;
    const {
      canvas,
      veil,
      sections,
      getState,
      onPartExit,
      onPitSwap,
      onPitProgress,
      onPitComplete,
      onContextRestored
    } = options;

    if (!canvas) throw new Error('WebGL canvas missing');

    THREE.ColorManagement.legacyMode = false;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });

    const isLowCore = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
    let ratio = Math.min(window.devicePixelRatio || 1, isLowCore ? 1.25 : 1.5);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const BG = 0x07080b;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(BG);
    scene.fog = new THREE.Fog(BG, 16, 38);

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 120);
    const disposables = [];
    let envTarget = null;

    function buildEnvironment() {
      if (envTarget) {
        envTarget.dispose();
        envTarget = null;
      }
      const env = new THREE.Scene();
      env.background = new THREE.Color(0x0b0d12);
      const envGeos = [];
      const envMats = [];
      const panel = (w, h, color, k, x, y, z) => {
        const g = new THREE.PlaneGeometry(w, h);
        const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide });
        envGeos.push(g);
        envMats.push(m);
        const mesh = new THREE.Mesh(g, m);
        mesh.position.set(x, y, z);
        mesh.lookAt(0, 0, 0);
        env.add(mesh);
      };
      panel(12, 2.2, 0xffffff, 3.2, 0, 8, 1);
      panel(10, 1.2, 0xffffff, 2.4, 0, 3, 9);
      panel(10, 1.2, 0xcfe0ff, 1.8, 0, 3, -9);
      panel(3, 6, 0xff4a3a, 1.6, -10, 2, 2);
      panel(3, 6, 0x4aa8ff, 1.6, 10, 2, -2);

      const pm = new THREE.PMREMGenerator(renderer);
      envTarget = pm.fromScene(env, 0.03);
      scene.environment = envTarget.texture;
      pm.dispose();
      envGeos.forEach(g => g.dispose());
      envMats.forEach(m => m.dispose());
    }
    buildEnvironment();

    scene.add(new THREE.HemisphereLight(0xdde6ff, 0x14141a, 0.45));
    const key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(3, 7, 4);
    key.castShadow = true;
    const shadowSize = (window.innerWidth < 821 || isLowCore) ? 1024 : 2048;
    key.shadow.mapSize.set(shadowSize, shadowSize);
    Object.assign(key.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 1, far: 18 });
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.02;
    scene.add(key);

    const rimL = new THREE.DirectionalLight(0xff3b30, 0.6);
    rimL.position.set(-6, 2, -3);
    scene.add(rimL);
    const rimR = new THREE.DirectionalLight(0x4f9dff, 0.45);
    rimR.position.set(5, 2, -6);
    scene.add(rimR);

    const floorGeo = new THREE.CircleGeometry(40, 72);
    const floorMat = new THREE.MeshLambertMaterial({ color: 0x1b1e27 });
    disposables.push(floorGeo, floorMat);
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const mark = (geo, color, opacity, x, z) => {
      const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity });
      disposables.push(geo, m);
      const mesh = new THREE.Mesh(geo, m);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(x || 0, 0.004, z || 0);
      scene.add(mesh);
      return mesh;
    };
    mark(new THREE.RingGeometry(3.7, 3.715, 128), 0xffffff, 0.16);
    mark(new THREE.RingGeometry(4.3, 4.34, 128, 1, 0, Math.PI * 0.6), 0xff2d20, 0.8);
    mark(new THREE.RingGeometry(4.3, 4.34, 128, 1, Math.PI, Math.PI * 0.6), 0xff2d20, 0.8);
    const pitMarkGeo = new THREE.PlaneGeometry(0.7, 0.04);
    const pitMarkMat = new THREE.MeshBasicMaterial({ color: 0xffd21f, transparent: true, opacity: 0.5 });
    disposables.push(pitMarkGeo, pitMarkMat);
    [-1.7, 1.7].forEach(x => [-1.3, 1.3].forEach(z => {
      const mesh = new THREE.Mesh(pitMarkGeo, pitMarkMat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(x, 0.004, z);
      scene.add(mesh);
    }));

    const car = Apex.buildCar(THREE);
    scene.add(car.group);

    /* Airflow streaks */
    const FLOW = 190;
    const flowPos = new Float32Array(FLOW * 6);
    const flowCol = new Float32Array(FLOW * 6);
    const seeds = [];
    for (let i = 0; i < FLOW; i++) {
      seeds.push({
        x: Math.random() * 9 - 4.5,
        z: (Math.random() - 0.5) * 2.1,
        lane: Math.pow(Math.random(), 1.4),
        v: 0.8 + Math.random() * 0.45
      });
    }
    const flowGeo = new THREE.BufferGeometry();
    flowGeo.setAttribute('position', new THREE.BufferAttribute(flowPos, 3));
    flowGeo.setAttribute('color', new THREE.BufferAttribute(flowCol, 3));
    const flowMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    disposables.push(flowGeo, flowMat);
    const flow = new THREE.LineSegments(flowGeo, flowMat);
    flow.frustumCulled = false;
    scene.add(flow);

    const bump = (x, c, w) => Math.exp(-Math.pow((x - c) / w, 2));
    function flowY(x, z, lane, open) {
      const centre = Math.max(0, 1 - Math.abs(z) / 1.1);
      const body = 0.12 + centre * (0.3 * bump(x, 1.1, 1.3) + 0.72 * bump(x, -0.2, 0.75) + 0.4 * bump(x, -1.2, 0.7)) + 0.12 * bump(x, 2.7, 0.35);
      const wing = (1 - open) * 0.65 * (x < -2.2 ? Math.min(1, (-2.2 - x) / 1.3) : 0) + bump(x, -2.35, 0.4) * (1.05 - open * 0.1);
      return Math.max(body, wing * (Math.abs(z) < 0.6 ? 1 : 0.15)) + lane * 0.75 + 0.08;
    }

    function updateFlow(dt, open) {
      const speed = 4.2 + open * 2.8;
      for (let i = 0; i < FLOW; i++) {
        const s = seeds[i];
        s.x -= dt * speed * s.v;
        if (s.x < -4.5) s.x += 9;
        const x2 = s.x + 0.24 + open * 0.14;
        const o = i * 6;
        const fade = Math.max(0, 1 - Math.pow(Math.abs(s.x) / 4.5, 3));
        flowPos[o] = s.x;
        flowPos[o + 1] = flowY(s.x, s.z, s.lane, open);
        flowPos[o + 2] = s.z;
        flowPos[o + 3] = x2;
        flowPos[o + 4] = flowY(x2, s.z, s.lane, open);
        flowPos[o + 5] = s.z;
        for (let k = 0; k < 2; k++) {
          const c = o + k * 3;
          const f = fade * (k ? 1 : 0.2);
          flowCol[c] = 0.25 * f;
          flowCol[c + 1] = 0.6 * f;
          flowCol[c + 2] = f;
        }
      }
      flowGeo.attributes.position.needsUpdate = true;
      flowGeo.attributes.color.needsUpdate = true;
    }

    /* Part highlighting with cached cloned materials */
    const tinted = new Map();
    let lit = null;
    const tint = m => {
      if (!tinted.has(m)) {
        const c = m.clone();
        if (c.emissive) {
          c.emissive.set(0x2aa9ff);
          c.emissiveIntensity = 0.55;
          c.emissiveMap = null;
        }
        tinted.set(m, c);
      }
      return tinted.get(m);
    };

    function highlight(name) {
      if (lit === name) return;
      if (lit && car.groups[lit]) {
        car.groups[lit].traverse(o => {
          if (o.isMesh && o.userData.base) {
            o.material = o.userData.base;
            delete o.userData.base;
          }
        });
      }
      lit = name;
      if (lit && car.groups[lit]) {
        car.groups[lit].traverse(o => {
          if (o.isMesh && o.material.emissive) {
            o.userData.base = o.material;
            o.material = tint(o.material);
          }
        });
      }
    }

    /* Camera setup */
    const shotsList = sections.map(s => VIEWS[s.id] || VIEWS.grid);
    const now = shotsList[0].slice();
    const reduceInit = prefersReducedMotion();
    if (!reduceInit) {
      now[0] -= 55;
      now[2] += 5;
    }
    const target = new Array(8);
    const rad = Math.PI / 180;
    let width = 0;
    let height = 0;
    let portrait = false;
    let needsResize = true;

    function resize() {
      needsResize = false;
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      if (!width || !height) return;
      portrait = width < 821;
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }

    const markResize = () => { needsResize = true; };
    const canvasRo = 'ResizeObserver' in window ? new ResizeObserver(markResize) : null;
    if (canvasRo) canvasRo.observe(canvas);
    window.addEventListener('resize', markResize);
    window.addEventListener('orientationchange', markResize);

    function place(s, shiftX, shiftY) {
      const mid = !portrait && width < 1200;
      const sx = mid ? shiftX * 1.08 : shiftX;
      const az = s[0] * rad;
      const elv = s[1] * rad;
      const fit = Math.min(2.3, Math.max(1, 1.45 / camera.aspect)) * (mid ? 1.14 : 1);
      const r = s[2] * (s[2] < 7 ? Math.min(fit, 1.6) : fit);
      camera.position.set(
        s[3] + r * Math.cos(elv) * Math.cos(az),
        s[4] + r * Math.sin(elv),
        s[5] + r * Math.cos(elv) * Math.sin(az)
      );
      camera.lookAt(s[3], s[4], s[5]);
      scene.fog.near = r + 1.5;
      scene.fog.far = r + 16;
      camera.setViewOffset(width, height, -sx * width, shiftY * height, width, height);
    }

    /* Cached DOM references used inside animation loop */
    const lightEl = qs('#light');
    let lastVeilOpacity = '';

    /* Reusable offscreen canvas for gallery snapshots */
    const snapCanvas = document.createElement('canvas');
    snapCanvas.width = 960;
    snapCanvas.height = 600;
    const snapCtx = snapCanvas.getContext('2d');

    let last = performance.now();
    let flapK = 0;
    let xrayK = 0;
    let flowK = 0;
    let rev = 0;
    let lastY = window.scrollY;
    let slowFrames = 0;
    let sampledFrames = 0;
    let pit = null;
    let introSpin = 0;
    let running = true;
    let lastShiftY = 0;

    function computeShiftY(st, sectionId) {
      if (st.studio) return 0;
      if (sectionId === 'play') return portrait ? -0.31 : -0.34;
      return portrait ? 0.2 : 0;
    }

    function frame(t) {
      const raw = (t - last) / 1000;
      const dt = Math.min(0.05, Math.max(0, raw));
      last = t;

      if ((lightEl && !lightEl.hidden) || document.hidden) return;

      /* Adaptive DPR & shadow downgrade once if sustained low FPS */
      if (sampledFrames < 60) {
        sampledFrames++;
        if (raw > 0.022) slowFrames++;
        if (sampledFrames === 60 && slowFrames > 24 && ratio > 1) {
          ratio = 1;
          if (key.shadow.mapSize.width > 1024) {
            key.shadow.mapSize.set(1024, 1024);
            if (key.shadow.map) {
              key.shadow.map.dispose();
              key.shadow.map = null;
            }
          }
          resize();
        }
      }

      if (needsResize) resize();

      const st = getState();
      const reduce = prefersReducedMotion();
      const progressI = st.progressI;
      const i = Math.floor(progressI);
      const j = Math.min(shotsList.length - 1, i + 1);
      let f = progressI - i;
      f = f * f * (3 - 2 * f);

      const A = shotsList[i] || shotsList[0];
      const B = shotsList[j] || A;
      for (let k = 0; k < 8; k++) {
        target[k] = k === 0 ? A[0] + wrapAngle(B[0] - A[0]) * f : A[k] + (B[k] - A[k]) * f;
      }
      const roundedIdx = clamp(Math.round(progressI), 0, sections.length - 1);
      const id = sections[roundedIdx] ? sections[roundedIdx].id : 'grid';

      if (st.part >= 0 && id !== 'car') onPartExit();
      if (st.part >= 0 && PARTS[st.part]) {
        const p = PARTS[st.part][3];
        for (let k = 0; k < 6; k++) target[k] = p[k];
      }
      if (id === 'grid' && !reduce) {
        introSpin += dt;
        target[0] += Math.sin(introSpin * 0.25) * 9;
      }
      if (st.studio) {
        if (st.orbit.spin && !st.orbit.pts.size && !reduce) st.orbit.az += dt * 9;
        target[0] = st.orbit.az;
        target[1] = st.orbit.el;
        target[2] = st.orbit.r;
        target[3] = 0;
        target[4] = 0.4;
        target[5] = 0;
        target[6] = 0;
        target[7] = 0;
      }

      const ease = reduce ? 1 : st.booting ? 0 : 1 - Math.exp(-dt * (st.studio ? 12 : 2.8));
      now[0] += wrapAngle(target[0] - now[0]) * ease;
      for (let k = 1; k < 8; k++) now[k] += (target[k] - now[k]) * ease;

      lastShiftY = computeShiftY(st, id);
      place(now, portrait ? 0 : now[6], lastShiftY);

      if (veil) {
        const nextOpacity = (portrait && now[7] > 0.5 ? Math.min(0.9, now[7] + 0.05) : now[7]).toFixed(3);
        if (nextOpacity !== lastVeilOpacity) {
          lastVeilOpacity = nextOpacity;
          veil.style.opacity = nextOpacity;
        }
      }

      const soft = reduce ? 1 : 1 - Math.exp(-dt * 6);
      const targetFlap = (id === 'aero' || st.studio) ? st.aero : 0;
      flapK += (targetFlap - flapK) * soft;
      car.setFlaps(flapK);

      const xr = st.studio ? (st.studioXray ? 1 : 0) : (id === 'power' && st.xrayOn ? 1 : 0);
      xrayK += (xr - xrayK) * soft;
      if (Math.abs(xr - xrayK) < 0.005) xrayK = xr;
      car.setXray(xrayK);

      const targetFlow = (id === 'aero' && !st.studio) ? 1 : 0;
      flowK += (targetFlow - flowK) * soft;
      flow.visible = flowK > 0.02;
      flowMat.opacity = flowK * 0.85;
      if (flow.visible) updateFlow(reduce ? 0 : dt, flapK);

      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      const speed = Math.min(1, Math.abs(dy) / Math.max(dt, 0.016) / 2600);
      const idleRev = id === 'aero' ? 0.25 + st.aero * 0.45 : (id === 'play' && st.gameArming ? 0.75 : 0);
      rev += (Math.max(speed, idleRev) - rev) * (1 - Math.exp(-dt * 4));

      const spin = reduce ? 0 : (id === 'aero' ? 7 + st.aero * 7 : 0) + (dy > 0 ? 1 : -1) * speed * 16;
      for (let w = 0; w < car.wheels.length; w++) {
        car.wheels[w].spin.rotation.z -= spin * dt;
      }
      audio.setEngineRev(rev);

      if (pit) {
        pit.t += dt;
        const duration = 2.0;
        const k = Math.min(1, pit.t / duration);
        const off = k < 0.3 ? k / 0.3 : (k < 0.7 ? 1 : Math.max(0, 1 - (k - 0.7) / 0.3));
        for (let w = 0; w < car.wheels.length; w++) {
          const wh = car.wheels[w];
          wh.g.position.z = wh.s * (wh.baseZ + off * 0.7);
          wh.g.position.y = 0.36 - off * 0.09;
        }
        car.group.position.y = off * 0.09;
        if (k >= 0.5 && !pit.swapped) {
          pit.swapped = true;
          onPitSwap();
        }
        onPitProgress(k * duration);
        if (k >= 1) {
          pit = null;
          onPitComplete();
        }
      }

      renderer.render(scene, camera);
    }

    function snapshot(s) {
      const w = 960;
      const h = 600;
      const saveAspect = camera.aspect;
      const lastLit = lit;
      highlight(null);
      const flowWas = flow.visible;
      flow.visible = false;

      car.setFlaps(s[7]);
      car.setXray(s[8]);
      renderer.setPixelRatio(1);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.clearViewOffset();
      camera.updateProjectionMatrix();

      const az = s[1] * rad;
      const elv = s[2] * rad;
      const r = s[3];
      camera.position.set(
        s[4] + r * Math.cos(elv) * Math.cos(az),
        s[5] + r * Math.sin(elv),
        s[6] + r * Math.cos(elv) * Math.sin(az)
      );
      camera.lookAt(s[4], s[5], s[6]);
      scene.fog.near = 20;
      scene.fog.far = 50;
      renderer.render(scene, camera);

      if (snapCtx) snapCtx.drawImage(canvas, 0, 0, w, h);

      camera.aspect = saveAspect;
      flow.visible = flowWas;
      car.setFlaps(flapK);
      car.setXray(xrayK);
      highlight(lastLit);
      resize();
      place(now, portrait ? 0 : now[6], lastShiftY);

      return snapCanvas.toDataURL('image/jpeg', 0.88);
    }

    /* Studio pointer & wheel interaction */
    function onPointerDown(e) {
      const st = getState();
      if (!st.studio) return;
      canvas.setPointerCapture(e.pointerId);
      st.orbit.pts.set(e.pointerId, [e.clientX, e.clientY]);
      st.orbit.pinch = 0;
      canvas.style.cursor = 'grabbing';
    }

    function onPointerMove(e) {
      const st = getState();
      const prev = st.orbit.pts.get(e.pointerId);
      if (!prev) return;
      if (st.orbit.pts.size === 1) {
        st.orbit.az += (e.clientX - prev[0]) * 0.35;
        st.orbit.el = clamp(st.orbit.el + (e.clientY - prev[1]) * 0.25, 2, 85);
      }
      st.orbit.pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (st.orbit.pts.size === 2) {
        const [a, b] = Array.from(st.orbit.pts.values());
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (st.orbit.pinch) {
          st.orbit.r = clamp(st.orbit.r * st.orbit.pinch / Math.max(1, d), 4.5, 16);
        }
        st.orbit.pinch = d;
      }
    }

    function onPointerUp(e) {
      const st = getState();
      st.orbit.pts.delete(e.pointerId);
      st.orbit.pinch = 0;
      if (!st.orbit.pts.size) canvas.style.cursor = '';
    }

    function onWheel(e) {
      const st = getState();
      if (!st.studio) return;
      e.preventDefault();
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : (e.deltaMode === 2 ? e.deltaY * 100 : e.deltaY);
      st.orbit.r = clamp(st.orbit.r * (1 + dy * 0.001), 4.5, 16);
    }

    function onVisibilityChange() {
      if (!running) return;
      if (document.hidden) {
        renderer.setAnimationLoop(null);
      } else {
        last = performance.now();
        lastY = window.scrollY;
        renderer.setAnimationLoop(frame);
      }
    }

    function onContextLost(e) {
      e.preventDefault();
      running = false;
      renderer.setAnimationLoop(null);
    }

    function onContextRestoredEvent() {
      buildEnvironment();
      running = true;
      last = performance.now();
      renderer.setAnimationLoop(frame);
      if (onContextRestored) onContextRestored();
    }

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestoredEvent);
    document.addEventListener('visibilitychange', onVisibilityChange);

    resize();
    const initialTeam = TEAMS[getState().team] || TEAMS[1];
    car.setLivery(initialTeam[1], initialTeam[2]);
    // Pre-compile X-ray and opaque shader variants at startup to avoid mid-scroll compile stutters
    car.setXray(1);
    renderer.compile(scene, camera);
    car.setXray(0);
    renderer.compile(scene, camera);
    renderer.setAnimationLoop(frame);

    return {
      highlight,
      livery: (a, b) => car.setLivery(a, b),
      compound: c => {
        car.compound.color.set(c);
        car.compound.emissive.set(c);
      },
      unit: keyName => {
        for (const k in car.units) {
          if (Object.prototype.hasOwnProperty.call(car.units, k)) {
            car.units[k].m.emissiveIntensity = k === keyName ? 1.25 : 0.18;
          }
        }
      },
      pit: () => {
        if (!pit) {
          pit = { t: 0, swapped: false };
          return true;
        }
        return false;
      },
      snapshot,
      resize,
      dispose() {
        running = false;
        renderer.setAnimationLoop(null);
        if (canvasRo) canvasRo.disconnect();
        window.removeEventListener('resize', markResize);
        window.removeEventListener('orientationchange', markResize);
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerup', onPointerUp);
        canvas.removeEventListener('pointercancel', onPointerUp);
        canvas.removeEventListener('wheel', onWheel);
        canvas.removeEventListener('webglcontextlost', onContextLost);
        canvas.removeEventListener('webglcontextrestored', onContextRestoredEvent);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        tinted.forEach(m => m.dispose());
        tinted.clear();
        if (envTarget) envTarget.dispose();
        disposables.forEach(d => d.dispose());
        car.dispose();
        renderer.dispose();
      }
    };
  }

  Apex.createStage = createStage;
})();
