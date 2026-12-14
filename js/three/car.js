/* Procedural 2026-style Formula 1 single-seater. Units are metres: x forward, y up, z right. */
(() => {
  'use strict';

  const Apex = (window.Apex = window.Apex || {});

  function buildCar(THREE) {
    const car = new THREE.Group();
    const groups = {};
    const paintMeshes = [];
    const geometries = new Set();
    const materials = new Set();
    const textures = new Set();

    const trackGeo = geo => { geometries.add(geo); return geo; };
    const mat = (opts, physical) => {
      const m = new (physical ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)(opts);
      materials.add(m);
      return m;
    };

    const paint = mat({ vertexColors: true, metalness: 0.35, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12 }, true);
    const solid = mat({ color: 0xd8121f, metalness: 0.35, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12 }, true);
    const accent = mat({ color: 0xf4f5f7, metalness: 0.2, roughness: 0.35, clearcoat: 1 }, true);
    const carbon = mat({ color: 0x14161b, metalness: 0.55, roughness: 0.46 });
    const carbonGloss = mat({ color: 0x0c0d11, metalness: 0.6, roughness: 0.25 });
    const rubber = mat({ color: 0x101013, metalness: 0, roughness: 0.82 });
    const rim = mat({ color: 0x23262d, metalness: 0.9, roughness: 0.28 });
    const metal = mat({ color: 0xaab0bb, metalness: 1, roughness: 0.3 });
    const black = mat({ color: 0x030304, metalness: 0, roughness: 1 });
    const compound = mat({ color: 0xff2d20, metalness: 0, roughness: 0.5, emissive: 0xff2d20, emissiveIntensity: 0.25 });
    const tCamMat = mat({ color: 0xffd400, roughness: 0.4 });
    const dashMat = mat({ color: 0x0a2a44, emissive: 0x2aa9ff, emissiveIntensity: 1 });
    const rainMat = mat({ color: 0x550000, emissive: 0xff1010, emissiveIntensity: 1.6 });

    const shellMats = [paint, solid, accent, carbon, carbonGloss];
    const tmpA = new THREE.Vector3();
    const tmpB = new THREE.Vector3();
    const tmpDir = new THREE.Vector3();
    const upAxis = new THREE.Vector3(0, 1, 0);
    const tmpMat = new THREE.Matrix4();
    const tmpPos = new THREE.Vector3();
    const tmpQuat = new THREE.Quaternion();
    const tmpEuler = new THREE.Euler();
    const unitScale = new THREE.Vector3(1, 1, 1);

    function mergeGeometries(items) {
      const baked = [];
      let totalVerts = 0;
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const g = it.geo.index ? it.geo.toNonIndexed() : it.geo.clone();
        if (it.quat) tmpQuat.copy(it.quat);
        else if (it.rot) {
          tmpEuler.set(it.rot[0] || 0, it.rot[1] || 0, it.rot[2] || 0);
          tmpQuat.setFromEuler(tmpEuler);
        } else {
          tmpQuat.identity();
        }
        tmpPos.set(it.pos ? it.pos[0] : 0, it.pos ? it.pos[1] : 0, it.pos ? it.pos[2] : 0);
        tmpMat.compose(tmpPos, tmpQuat, unitScale);
        g.applyMatrix4(tmpMat);
        if (!g.attributes.normal) g.computeVertexNormals();
        totalVerts += g.attributes.position.count;
        baked.push(g);
      }
      const posArr = new Float32Array(totalVerts * 3);
      const normArr = new Float32Array(totalVerts * 3);
      let offset = 0;
      for (let i = 0; i < baked.length; i++) {
        const g = baked[i];
        posArr.set(g.attributes.position.array, offset);
        normArr.set(g.attributes.normal.array, offset);
        offset += g.attributes.position.array.length;
        g.dispose();
      }
      const out = new THREE.BufferGeometry();
      out.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
      out.setAttribute('normal', new THREE.BufferAttribute(normArr, 3));
      return out;
    }

    function makeRodItem(a, b, radius) {
      tmpA.set(a[0], a[1], a[2]);
      tmpB.set(b[0], b[1], b[2]);
      tmpDir.subVectors(tmpB, tmpA);
      const len = tmpDir.length();
      const geo = new THREE.CylinderGeometry(radius, radius, len, 8);
      const pos = tmpA.clone().addScaledVector(tmpDir, 0.5).toArray();
      const quat = new THREE.Quaternion().setFromUnitVectors(upAxis, tmpDir.normalize());
      return { geo, pos, quat, ownGeo: true };
    }

    function addMerged(name, material, items) {
      const merged = mergeGeometries(items);
      for (let i = 0; i < items.length; i++) {
        if (items[i].ownGeo) items[i].geo.dispose();
      }
      return add(name, merged, material);
    }

    function part(name) {
      if (!groups[name]) {
        groups[name] = new THREE.Group();
        groups[name].name = name;
        car.add(groups[name]);
      }
      return groups[name];
    }

    function add(name, geo, material, x, y, z) {
      trackGeo(geo);
      const mesh = new THREE.Mesh(geo, material);
      mesh.position.set(x || 0, y || 0, z || 0);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      part(name).add(mesh);
      return mesh;
    }

    /* Smooth loft through super-elliptic cross-sections.
       station: [x, centreY, halfWidth, halfHeight, squareness, centreZ] */
    function loft(name, stations, opt = {}) {
      const N = 48;
      const STEPS = opt.steps || 72;
      const curve = idx => new THREE.CatmullRomCurve3(
        stations.map(s => new THREE.Vector3(s[idx[0]], s[idx[1]] || 0, s[idx[2]] || 0)),
        false,
        'centripetal'
      );
      const c1 = curve([0, 1, 5]);
      const c2 = curve([2, 3, 4]);
      const pos = [];
      const idx = [];
      const meta = [];

      for (let i = 0; i <= STEPS; i++) {
        const t = i / STEPS;
        const a = c1.getPoint(t);
        const b = c2.getPoint(t);
        const hw = Math.max(b.x, 0.004);
        const hh = Math.max(b.y, 0.004);
        const e = 2 / Math.max(b.z, 2);
        for (let j = 0; j <= N; j++) {
          const th = (j / N) * Math.PI * 2;
          const cs = Math.cos(th);
          const sn = Math.sin(th);
          pos.push(
            a.x,
            a.y + hh * Math.sign(sn) * Math.pow(Math.abs(sn), e),
            a.z + hw * Math.sign(cs) * Math.pow(Math.abs(cs), e)
          );
          meta.push(sn, cs, a.x);
        }
      }

      for (let i = 0; i < STEPS; i++) {
        for (let j = 0; j < N; j++) {
          const p = i * (N + 1) + j;
          const q = p + N + 1;
          idx.push(p, q, p + 1, q, q + 1, p + 1);
        }
      }

      [0, STEPS].forEach((ring, k) => {
        const base = ring * (N + 1);
        const c = pos.length / 3;
        let sx = 0;
        let sy = 0;
        let sz = 0;
        for (let j = 0; j < N; j++) {
          sx += pos[(base + j) * 3];
          sy += pos[(base + j) * 3 + 1];
          sz += pos[(base + j) * 3 + 2];
        }
        pos.push(sx / N, sy / N, sz / N);
        meta.push(0, 0, sx / N);
        for (let j = 0; j < N; j++) {
          if (k) idx.push(c, base + j + 1, base + j);
          else idx.push(c, base + j, base + j + 1);
        }
      });

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();

      if (stations[stations.length - 1][0] < stations[0][0]) {
        const ix = geo.index.array;
        for (let i = 0; i < ix.length; i += 3) {
          const tmp = ix[i + 1];
          ix[i + 1] = ix[i + 2];
          ix[i + 2] = tmp;
        }
        geo.computeVertexNormals();
      }

      const mesh = add(name, geo, paint);
      mesh.userData.meta = meta;
      mesh.userData.role = opt.role || (() => 0);
      paintMeshes.push(mesh);
      return mesh;
    }

    const liveryCols = [new THREE.Color(), new THREE.Color(), new THREE.Color(0x111318)];
    function setLivery(primary, secondary) {
      liveryCols[0].set(primary);
      liveryCols[1].set(secondary);
      paintMeshes.forEach(mesh => {
        const meta = mesh.userData.meta;
        const col = mesh.geometry.attributes.color;
        const roleFn = mesh.userData.role;
        for (let v = 0; v < col.count; v++) {
          const c = liveryCols[roleFn(meta[v * 3], meta[v * 3 + 1], meta[v * 3 + 2])];
          col.setXYZ(v, c.r, c.g, c.b);
        }
        col.needsUpdate = true;
      });
      solid.color.set(primary);
      accent.color.set(secondary);
    }

    /* ---------- chassis, nose, engine cover ---------- */
    loft('chassis', [
      [2.72, 0.235, 0.075, 0.035, 2.4], [2.45, 0.265, 0.11, 0.06, 2.6], [2.0, 0.36, 0.15, 0.105, 3],
      [1.45, 0.43, 0.23, 0.165, 3.4], [0.85, 0.45, 0.32, 0.2, 3.6], [0.35, 0.43, 0.37, 0.19, 3.6],
      [-0.35, 0.40, 0.36, 0.19, 3.4], [-1.1, 0.38, 0.27, 0.17, 3]
    ], { role: (sn, cs, x) => (sn < -0.55 ? 2 : (x > 2.42 ? 1 : (sn > 0.93 && x > 0.75 ? 1 : 0))) });

    loft('engine', [
      [-0.17, 0.86, 0.13, 0.15, 2.4], [-0.36, 0.84, 0.15, 0.19, 2.4], [-0.62, 0.73, 0.19, 0.22, 2.6],
      [-1.05, 0.60, 0.22, 0.2, 2.8], [-1.55, 0.49, 0.17, 0.15, 2.8], [-2.02, 0.41, 0.08, 0.09, 2.6], [-2.2, 0.39, 0.05, 0.06, 2.4]
    ], { role: (sn, cs, x) => (sn < -0.5 ? 2 : (Math.abs(sn - 0.32) < 0.13 && x < -0.45 ? 1 : 0)) });

    const intake = add('engine', new THREE.CircleGeometry(0.1, 24), black, -0.163, 0.875, 0);
    intake.rotation.y = Math.PI / 2;
    intake.scale.y = 1.15;
    add('engine', new THREE.BoxGeometry(0.07, 0.1, 0.05), carbonGloss, -0.36, 1.07, 0);
    add('engine', new THREE.BoxGeometry(0.1, 0.045, 0.34), tCamMat, -0.36, 1.13, 0);

    const finShape = new THREE.Shape();
    finShape.moveTo(-0.62, 0.88);
    finShape.quadraticCurveTo(-1.15, 0.95, -1.72, 0.9);
    finShape.lineTo(-1.88, 0.5);
    finShape.quadraticCurveTo(-1.2, 0.68, -0.62, 0.88);
    add('engine', new THREE.ExtrudeGeometry(finShape, { depth: 0.016, bevelEnabled: false, curveSegments: 20 }), solid, 0, 0, -0.008);

    /* ---------- sidepods & mirrors (merged symmetric details) ---------- */
    const mouthGeo = trackGeo(new THREE.PlaneGeometry(0.31, 0.17));
    const louvreGeo = new THREE.BoxGeometry(0.035, 0.012, 0.2);
    const mirrorCaseGeo = trackGeo(new THREE.BoxGeometry(0.09, 0.08, 0.19));
    const mirrorGlassGeo = trackGeo(new THREE.PlaneGeometry(0.17, 0.06));
    const louvreItems = [];
    const stalkItems = [];

    [1, -1].forEach(s => {
      loft('sidepods', [
        [0.62, 0.43, 0.19, 0.135, 4, s * 0.54], [0.35, 0.42, 0.235, 0.165, 3.6, s * 0.56], [-0.2, 0.38, 0.25, 0.17, 3.2, s * 0.55],
        [-0.8, 0.32, 0.2, 0.14, 3, s * 0.46], [-1.35, 0.27, 0.11, 0.1, 2.8, s * 0.34], [-1.75, 0.26, 0.05, 0.07, 2.6, s * 0.26]
      ], { role: (sn, cs, x) => (sn < -0.45 ? 2 : (sn > 0.55 && x > -0.7 && Math.abs(cs) < 0.5 ? 1 : 0)) });

      const mouth = add('sidepods', mouthGeo, black, 0.627, 0.44, s * 0.54);
      mouth.rotation.y = Math.PI / 2;
      for (let i = 0; i < 5; i++) {
        louvreItems.push({ geo: louvreGeo, pos: [-0.3 - i * 0.085, 0.55 - i * 0.022, s * 0.5] });
      }
      stalkItems.push(makeRodItem([0.7, 0.58, s * 0.33], [0.66, 0.68, s * 0.55], 0.012));
      add('chassis', mirrorCaseGeo, solid, 0.66, 0.69, s * 0.58);
      add('chassis', mirrorGlassGeo, metal, 0.613, 0.69, s * 0.58).rotation.y = -Math.PI / 2;
    });
    addMerged('sidepods', black, louvreItems);
    louvreGeo.dispose();
    addMerged('chassis', carbonGloss, stalkItems);

    /* ---------- cockpit, driver, halo ---------- */
    const well = add('chassis', new THREE.CylinderGeometry(1, 1, 0.02, 40), black, 0.27, 0.628, 0);
    well.scale.set(0.44, 1, 0.215);
    const rimRing = add('chassis', new THREE.TorusGeometry(1, 0.07, 8, 48), carbonGloss, 0.27, 0.635, 0);
    rimRing.rotation.x = Math.PI / 2;
    rimRing.scale.set(0.44, 0.215, 0.25);

    add('driver', new THREE.SphereGeometry(0.135, 32, 24), accent, 0.1, 0.72, 0);
    const visor = add('driver', new THREE.SphereGeometry(0.138, 32, 12, -0.95, 1.9, 1.25, 0.42), carbonGloss, 0.1, 0.72, 0);
    visor.rotation.y = Math.PI;
    add('driver', new THREE.TorusGeometry(0.136, 0.012, 8, 40, Math.PI), compound, 0.1, 0.72, 0);

    const wheelS = add('driver', new THREE.BoxGeometry(0.05, 0.12, 0.27), carbonGloss, 0.53, 0.65, 0);
    wheelS.rotation.z = -0.25;
    add('driver', new THREE.BoxGeometry(0.008, 0.05, 0.1), dashMat, 0.503, 0.66, 0);

    const tube = (name, pts, r, material) => add(
      name,
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal'), 64, r, 12, false),
      material
    );
    tube('halo', [[-0.28, 0.66, 0.29], [0, 0.83, 0.31], [0.34, 0.88, 0.25], [0.62, 0.87, 0.12], [0.73, 0.86, 0], [0.62, 0.87, -0.12], [0.34, 0.88, -0.25], [0, 0.83, -0.31], [-0.28, 0.66, -0.29]], 0.034, carbonGloss);
    tube('halo', [[0.72, 0.86, 0], [0.83, 0.77, 0], [0.92, 0.62, 0]], 0.036, carbonGloss);
    tube('halo', [[-0.05, 0.835, 0.318], [0.34, 0.912, 0.252], [0.73, 0.888, 0], [0.34, 0.912, -0.252], [-0.05, 0.835, -0.318]], 0.012, solid);

    /* ---------- floor and diffuser ---------- */
    function plate(name, pts, depth, material, y) {
      const s = new THREE.Shape();
      pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])));
      const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.008, bevelSegments: 1 });
      g.rotateX(Math.PI / 2);
      return add(name, g, material, 0, y, 0);
    }
    const half = [[1.12, 0.26], [0.9, 0.62], [0.6, 0.74], [-0.9, 0.76], [-1.2, 0.62], [-1.34, 0.5], [-2.02, 0.46]];
    plate('floor', half.concat(half.slice().reverse().map(p => [p[0], -p[1]])), 0.035, carbon, 0.17);

    const vaneGeos = [0, 1, 2].map(i => new THREE.BoxGeometry(0.32 - i * 0.04, 0.17 - i * 0.02, 0.012));
    const strakeGeo = new THREE.BoxGeometry(0.5, 0.16, 0.012);
    const diffGeo = new THREE.BoxGeometry(0.56, 0.025, 0.94);
    const floorCarbonItems = [{ geo: diffGeo, pos: [-2.2, 0.24, 0], rot: [0, 0, -0.3], ownGeo: true }];
    [1, -1].forEach(s => {
      tube('floor', [[0.95, 0.2, s * 0.6], [0.55, 0.215, s * 0.755], [-0.3, 0.185, s * 0.775], [-1.15, 0.2, s * 0.66]], 0.014, solid);
      for (let i = 0; i < 3; i++) {
        floorCarbonItems.push({ geo: vaneGeos[i], pos: [1.02 - i * 0.1, 0.24, s * (0.36 + i * 0.11)], rot: [0, -s * 0.28, 0] });
      }
    });
    for (let i = -3; i <= 3; i++) {
      floorCarbonItems.push({ geo: strakeGeo, pos: [-2.18, 0.2, i * 0.15], rot: [0, 0, -0.3] });
    }
    addMerged('floor', carbonGloss, floorCarbonItems);
    vaneGeos.forEach(g => g.dispose());
    strakeGeo.dispose();
    add('floor', new THREE.BoxGeometry(0.05, 0.07, 0.09), rainMat, -2.47, 0.38, 0);

    /* ---------- wings ---------- */
    function aerofoil(chord, thick, span) {
      const s = new THREE.Shape();
      s.moveTo(0, 0);
      s.bezierCurveTo(-chord * 0.05, thick, -chord * 0.5, thick * 0.9, -chord, thick * 0.15);
      s.bezierCurveTo(-chord * 0.6, -thick * 0.1, -chord * 0.2, -thick * 0.55, 0, 0);
      const g = new THREE.ExtrudeGeometry(s, { depth: span, bevelEnabled: false, curveSegments: 14 });
      g.translate(0, 0, -span / 2);
      return trackGeo(g);
    }

    const flaps = [];
    function element(name, geo, x, y, angle, material, z, flapAngle) {
      const mesh = add(name, geo, material, x, y, z || 0);
      mesh.rotation.z = -angle;
      if (flapAngle !== undefined) flaps.push({ m: mesh, corner: -angle, straight: -flapAngle });
      return mesh;
    }

    // Front wing (shared geometries across left/right flaps & endplates)
    element('frontwing', aerofoil(0.34, 0.035, 1.86), 2.9, 0.14, 0.08, carbonGloss);
    const fwFlap1Geo = aerofoil(0.25, 0.03, 0.76);
    const fwFlap2Geo = aerofoil(0.2, 0.024, 0.72);
    const fwEndShape = new THREE.Shape();
    fwEndShape.moveTo(2.95, 0.09);
    fwEndShape.lineTo(2.9, 0.2);
    fwEndShape.quadraticCurveTo(2.6, 0.42, 2.3, 0.4);
    fwEndShape.lineTo(2.26, 0.09);
    fwEndShape.closePath();
    const fwEndGeo = new THREE.ExtrudeGeometry(fwEndShape, { depth: 0.022, bevelEnabled: false });
    const fwEndItems = [];
    const fwStayItems = [];

    [1, -1].forEach(s => {
      element('frontwing', fwFlap1Geo, 2.66, 0.19, 0.3, solid, s * 0.55, 0.05);
      element('frontwing', fwFlap2Geo, 2.49, 0.27, 0.52, accent, s * 0.57, 0.1);
      fwEndItems.push({ geo: fwEndGeo, pos: [0, 0, s * 0.945 - 0.011] });
      fwStayItems.push(makeRodItem([2.62, 0.24, s * 0.08], [2.82, 0.15, s * 0.12], 0.018));
    });
    addMerged('frontwing', solid, fwEndItems);
    fwEndGeo.dispose();
    addMerged('frontwing', carbonGloss, fwStayItems);

    // Rear wing (shared endplate geometry)
    element('rearwing', aerofoil(0.36, 0.05, 1.02), -2.14, 0.88, 0.2, solid);
    element('rearwing', aerofoil(0.22, 0.028, 1.02), -2.44, 0.98, 0.66, accent, 0, 0.08);
    element('rearwing', aerofoil(0.24, 0.03, 0.86), -2.22, 0.5, 0.24, carbonGloss);

    const rwEndShape = new THREE.Shape();
    rwEndShape.moveTo(-2.05, 0.88);
    rwEndShape.quadraticCurveTo(-2.1, 1.08, -2.3, 1.11);
    rwEndShape.lineTo(-2.68, 1.1);
    rwEndShape.lineTo(-2.66, 0.86);
    rwEndShape.quadraticCurveTo(-2.45, 0.6, -2.4, 0.34);
    rwEndShape.lineTo(-2.2, 0.34);
    rwEndShape.quadraticCurveTo(-2.24, 0.68, -2.05, 0.88);
    const rwEndGeo = new THREE.ExtrudeGeometry(rwEndShape, { depth: 0.022, bevelEnabled: false, curveSegments: 16 });
    const rwEndItems = [];
    const rwPylonItems = [];

    [1, -1].forEach(s => {
      rwEndItems.push({ geo: rwEndGeo, pos: [0, 0, s * 0.522 - 0.011] });
      rwPylonItems.push(makeRodItem([-1.93, 0.4, s * 0.05], [-2.27, 0.88, s * 0.05], 0.022));
    });
    addMerged('rearwing', solid, rwEndItems);
    rwEndGeo.dispose();
    addMerged('rearwing', carbonGloss, rwPylonItems);

    /* ---------- wheels and suspension (merged static geometries per wheel/axle) ---------- */
    const wheels = [];
    const spokeRawGeo = new THREE.BoxGeometry(0.19, 0.026, 0.02);
    const spokeStarGeo = trackGeo(mergeGeometries(
      Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return { geo: spokeRawGeo, pos: [Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0], rot: [0, 0, a] };
      })
    ));
    spokeRawGeo.dispose();

    const bandRawGeo = new THREE.TorusGeometry(0.29, 0.011, 8, 36, Math.PI * 0.72);
    const bandPairGeo = trackGeo(mergeGeometries([
      { geo: bandRawGeo, rot: [0, 0, 0] },
      { geo: bandRawGeo, rot: [0, 0, Math.PI] }
    ]));
    bandRawGeo.dispose();

    const discGeo = trackGeo(new THREE.CircleGeometry(0.237, 36));
    const rimRingGeo = trackGeo(new THREE.TorusGeometry(0.232, 0.012, 8, 40));
    const nutGeo = trackGeo(new THREE.CylinderGeometry(0.045, 0.055, 0.07, 6).rotateX(Math.PI / 2));

    function makeAxleGeos(width) {
      const R = 0.36;
      const w = width / 2;
      const prof = [
        [0.235, -w * 0.9], [0.3, -w], [0.338, -w * 0.94], [0.356, -w * 0.72], [R, -w * 0.4],
        [R, w * 0.4], [0.356, w * 0.72], [0.338, w * 0.94], [0.3, w], [0.235, w * 0.9]
      ];
      const tireGeo = trackGeo(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), 48));
      tireGeo.rotateX(Math.PI / 2);
      const barrelGeo = trackGeo(new THREE.CylinderGeometry(0.237, 0.237, width * 0.86, 36, 1, true));
      barrelGeo.rotateX(Math.PI / 2);
      return { tireGeo, barrelGeo, halfWidth: w };
    }

    const frontAxle = makeAxleGeos(0.3);
    const rearAxle = makeAxleGeos(0.39);

    function wheel(x, s, axle, z) {
      const g = new THREE.Group();
      g.position.set(x, 0.36, s * z);
      const spin = new THREE.Group();
      g.add(spin);
      const w = axle.halfWidth;
      const mk = (geo, m, pz) => {
        const o = new THREE.Mesh(geo, m);
        o.position.z = pz || 0;
        o.castShadow = true;
        spin.add(o);
        return o;
      };
      mk(axle.tireGeo, rubber);
      mk(axle.barrelGeo, rim);
      const out = s * (w * 0.9);
      const face = o => {
        if (s < 0) o.rotation.y = Math.PI;
        return o;
      };
      face(mk(discGeo, carbonGloss, out * 0.72));
      face(mk(discGeo, black, -out * 0.8)).rotation.y += Math.PI;
      mk(rimRingGeo, metal, out * 0.98);
      mk(spokeStarGeo, rim, out * 0.84);
      mk(nutGeo, s > 0 ? compound : metal, out * 0.95);
      mk(bandPairGeo, compound, s * (w + 0.002));
      part('wheels').add(g);
      wheels.push({ g, spin, x, s, baseZ: z });
    }

    const frontDuctGeo = new THREE.BoxGeometry(0.26, 0.26, 0.08);
    const rearDuctGeo = new THREE.BoxGeometry(0.26, 0.28, 0.08);
    const suspCarbonItems = [];
    const suspMetalItems = [];

    [1, -1].forEach(s => {
      wheel(1.7, s, frontAxle, 0.8);
      wheel(-1.7, s, rearAxle, 0.755);
      // Front double wishbone + pushrod
      suspCarbonItems.push(
        makeRodItem([1.95, 0.32, s * 0.13], [1.72, 0.27, s * 0.66], 0.016),
        makeRodItem([1.42, 0.32, s * 0.2], [1.68, 0.27, s * 0.66], 0.016),
        makeRodItem([1.9, 0.49, s * 0.13], [1.71, 0.48, s * 0.65], 0.016),
        makeRodItem([1.42, 0.53, s * 0.2], [1.68, 0.48, s * 0.65], 0.016),
        makeRodItem([1.6, 0.55, s * 0.19], [1.72, 0.3, s * 0.64], 0.02),
        makeRodItem([1.8, 0.38, s * 0.16], [1.82, 0.37, s * 0.66], 0.013),
        // Rear suspension
        makeRodItem([-1.35, 0.3, s * 0.2], [-1.68, 0.28, s * 0.57], 0.018),
        makeRodItem([-2.0, 0.3, s * 0.08], [-1.74, 0.28, s * 0.57], 0.018),
        makeRodItem([-1.4, 0.5, s * 0.17], [-1.69, 0.49, s * 0.57], 0.016),
        makeRodItem([-1.98, 0.45, s * 0.08], [-1.73, 0.49, s * 0.57], 0.016),
        // Brake ducts
        { geo: frontDuctGeo, pos: [1.7, 0.36, s * 0.6] },
        { geo: rearDuctGeo, pos: [-1.7, 0.36, s * 0.52] }
      );
      suspMetalItems.push(makeRodItem([-1.7, 0.36, s * 0.1], [-1.7, 0.36, s * 0.6], 0.026));
    });
    addMerged('suspension', carbonGloss, suspCarbonItems);
    addMerged('suspension', metal, suspMetalItems);
    frontDuctGeo.dispose();
    rearDuctGeo.dispose();

    /* ---------- race number ---------- */
    const nc = document.createElement('canvas');
    nc.width = nc.height = 128;
    const n2 = nc.getContext('2d');
    if (n2) {
      n2.fillStyle = '#101216';
      n2.strokeStyle = '#fff';
      n2.lineWidth = 9;
      n2.font = 'italic 800 96px Saira, Arial Black, sans-serif';
      n2.textAlign = 'center';
      n2.textBaseline = 'middle';
      n2.strokeText('26', 60, 68);
      n2.fillText('26', 60, 68);
    }
    const nt = new THREE.CanvasTexture(nc);
    nt.encoding = THREE.sRGBEncoding;
    nt.anisotropy = 8;
    textures.add(nt);
    const numMat = mat({
      map: nt,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4
    });
    // Use MeshBasicMaterial for crisp decal
    materials.delete(numMat);
    numMat.dispose();
    const decalMat = new THREE.MeshBasicMaterial({
      map: nt,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4
    });
    materials.add(decalMat);
    const num = add('chassis', new THREE.PlaneGeometry(0.26, 0.26), decalMat, 1.62, 0.578, 0);
    num.rotation.order = 'YXZ';
    num.rotation.y = -Math.PI / 2;
    num.rotation.x = -Math.PI / 2 + 0.1;
    num.castShadow = false;

    /* ---------- hidden power unit, shown in x-ray ---------- */
    const inner = new THREE.Group();
    inner.visible = false;
    car.add(inner);
    const glow = c => mat({ color: c, emissive: c, emissiveIntensity: 0.55, metalness: 0.6, roughness: 0.35 });
    const units = {};
    function unit(key, color) {
      const g = new THREE.Group();
      const m = glow(color);
      inner.add(g);
      units[key] = { g, m };
      return (geo, x, y, z) => {
        trackGeo(geo);
        const o = new THREE.Mesh(geo, m);
        o.position.set(x, y, z || 0);
        g.add(o);
        return o;
      };
    }

    const ice = unit('ice', 0xff5a1f);
    ice(new THREE.BoxGeometry(0.52, 0.2, 0.22), -0.85, 0.34);
    const bankGeo = trackGeo(new THREE.BoxGeometry(0.5, 0.2, 0.13));
    const cylGeo = trackGeo(new THREE.CylinderGeometry(0.052, 0.052, 0.1, 16));
    [1, -1].forEach(s => {
      const bank = ice(bankGeo, -0.85, 0.5, s * 0.11);
      bank.rotation.x = s * 0.78;
      for (let i = 0; i < 3; i++) {
        const c = ice(cylGeo, -1.0 + i * 0.16, 0.6, s * 0.2);
        c.rotation.x = s * 0.78;
      }
    });

    const turbo = unit('turbo', 0xffd400);
    turbo(new THREE.TorusGeometry(0.085, 0.045, 14, 32), -1.3, 0.5).rotation.y = Math.PI / 2;
    turbo(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 12), -1.22, 0.5).rotation.z = Math.PI / 2;

    const mguk = unit('mguk', 0x22d3ee);
    mguk(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 24), -0.47, 0.29, 0.17).rotation.z = Math.PI / 2;

    const es = unit('battery', 0x22c55e);
    es(new THREE.BoxGeometry(0.4, 0.2, 0.46), -0.17, 0.33);

    const gb = unit('gearbox', 0xa855f7);
    gb(new THREE.BoxGeometry(0.44, 0.2, 0.18), -1.42, 0.33);
    gb(new THREE.CylinderGeometry(0.1, 0.1, 0.22, 20), -1.7, 0.36).rotation.x = Math.PI / 2;

    setLivery('#d8121f', '#f4f5f7');

    function setFlaps(k) {
      for (let i = 0; i < flaps.length; i++) {
        const f = flaps[i];
        f.m.rotation.z = f.corner + (f.straight - f.corner) * k;
      }
    }

    let lastXrayT = false;
    function setXray(k) {
      inner.visible = k > 0.02;
      const t = k > 0.02;
      const opacity = 1 - k * 0.84;
      const depthWrite = k < 0.5;
      const toggled = t !== lastXrayT;
      lastXrayT = t;
      for (let i = 0; i < shellMats.length; i++) {
        const m = shellMats[i];
        if (toggled) {
          m.transparent = t;
          m.needsUpdate = true;
        }
        m.opacity = opacity;
        m.depthWrite = depthWrite;
      }
    }

    function dispose() {
      geometries.forEach(g => g.dispose());
      materials.forEach(m => m.dispose());
      textures.forEach(t => t.dispose());
      geometries.clear();
      materials.clear();
      textures.clear();
    }

    return {
      group: car,
      groups,
      wheels,
      inner,
      units,
      compound,
      setLivery,
      setFlaps,
      setXray,
      dispose
    };
  }

  Apex.buildCar = buildCar;
})();
