/* =====================================================================
   MONTAJE v1 (28-dic-2026) — añadido sobre el sandbox v2: membranas atravesables, cojines, cuerpos de luz,
   luz de borde, superficie de proyección, sesiones, recorrido, mover con el ratón y escenas guardables.
   Colores, telas, posiciones e intensidades son PROPUESTAS editables. La luz es visual, no fotométrica.
   ===================================================================== */
const EST = { mem: 0, bor: 0, cue: 0, vid: 0, amb: 0.05 };
let MG = null, CG = null, UG = null, BG = null, PANT = null, REB = null, memSucio = true, monSucio = true, tMon = 0, SELM = null;
const CUERPOS = [], MEMB = [], BORDES = [];
const rnd01 = s => { let v = (Math.floor(s) * 16807 + 12345) % 2147483647; if (v <= 0) v += 2147483646; return () => (v = (v * 16807) % 2147483647) / 2147483647; };
const ondul = (x, y, z) => (Math.sin(x * 1.7 + y * 0.9) + Math.sin(y * 2.1 + z * 1.3 + 1.7) + Math.sin(z * 1.9 + x * 1.1 + 4.1)) / 3;
const mezclaHex = (a, b, k) => '#' + new T.Color(a).lerp(new T.Color(b), k).getHexString();
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; };

/* ---------- membranas: dos paños con traslape, sujetos a un arco irregular, con el paso libre al centro ---------- */
function perfilMemb(c, i) {
  const H = Math.min(c.alto, ceilY(c.X, c.Z) - 0.05), W = c.ancho / 2, fs = i * 1.9 + 0.7;
  const lado = (s, y) => s * (W - 0.03 - c.org * 0.34 * Math.abs(Math.sin(Math.PI * 3 * clamp(y / H, 0, 1))) * (0.75 + 0.25 * Math.sin(fs + s)));
  const techo = u => H - c.org * 0.30 * Math.abs(Math.sin(Math.PI * 3 * (u / c.ancho + 0.5)));
  const fondo = (u, y) => c.org * ((i % 2 ? -1 : 1) * 0.26 * Math.sin(Math.PI * clamp(y / H, 0, 1)) * Math.cos(Math.PI * u / c.ancho) + 0.07 * Math.sin(3.1 * y + fs) * Math.cos(2.3 * u));
  const labio = (s, y) => { const ap = c.abert * Math.pow(Math.sin(Math.PI * clamp(y / (H * 0.92), 0, 1)), 1.4); return c.corte + c.org * 0.07 * Math.sin(3.6 * y + fs) - s * (c.trasl / 2 - ap); };
  return { H, W, lado, techo, fondo, labio };
}
function crearMembrana(c, idx) {
  const def = TELAS[c.tela] || TELAS.lino, fb = FIS[c.tela] || FIS.lino, fis = Object.assign({}, fb), a = c.ang * D2R, ux = Math.cos(a), uz = Math.sin(a), wx = -Math.sin(a), wz = Math.cos(a), pf = perfilMemb(c, idx);
  const g = new T.Group(); g.userData.sel = { t: 'mem', i: idx }; MG.add(g);
  const tx = texOrganica(c, idx + 1 + c.sem), solido = c.opac > 0.93 && def.tipo !== 'gasa' && !def.poros;
  const mat = matMembrana(c, tx, solido);
  const cls = [];
  [-1, 1].forEach(s => {
    const cell = clamp(c.res * (MOVIL ? 1.7 : 1), 5, 20) / 100, nx = clamp(Math.round((c.ancho / 2 + c.trasl) / cell) + 1, 6, 34), ny = clamp(Math.round(pf.H / cell) + 1, 10, 48), n = nx * ny, ID = (i, j) => j * nx + i;
    const pos = new Float32Array(n * 3), prev = new Float32Array(n * 3), anc = new Float32Array(n * 3), pin = new Uint8Array(n), uv = new Float32Array(n * 2);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const p = i / (nx - 1), q = j / (ny - 1), k = ID(i, j), u0 = s * pf.W * (1 - p) + c.corte * p, y = 0.03 + (1 - q) * (pf.techo(u0) - 0.03);
      const u = pf.lado(s, y) * (1 - p) + pf.labio(s, y) * p, w = pf.fondo(u, y) + s * 0.025 * p;
      pos[k*3] = c.X + ux * u + wx * w; pos[k*3+1] = y; pos[k*3+2] = c.Z + uz * u + wz * w; uv[k*2] = (u + 1.7) / 3.4; uv[k*2+1] = y / 3.4; if (i === 0 || j === 0) pin[k] = 1;
    }
    prev.set(pos); anc.set(pos);
    const kI = k => 1 - Math.pow(1 - clamp(k, 0, 0.999), 1 / ITER), CA = [], CB = [], CR = [], CK = [], nEst = [], hol = 1 + c.holg / 100;
    const add = (A, B, k) => { CA.push(A); CB.push(B); CR.push(hol * Math.hypot(pos[A*3] - pos[B*3], pos[A*3+1] - pos[B*3+1], pos[A*3+2] - pos[B*3+2])); CK.push(kI(k)); };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      if (i < nx - 1) { nEst.push(CA.length); add(ID(i, j), ID(i + 1, j), Math.max(0.6, fis.rig)); } if (j < ny - 1) { nEst.push(CA.length); add(ID(i, j), ID(i, j + 1), Math.max(0.6, fis.rig)); }
      if (i < nx - 1 && j < ny - 1) { add(ID(i, j), ID(i + 1, j + 1), fis.cor); add(ID(i + 1, j), ID(i, j + 1), fis.cor); }
      if (i < nx - 2) add(ID(i, j), ID(i + 2, j), fis.flex); if (j < ny - 2) add(ID(i, j), ID(i, j + 2), fis.flex);
    }
    const idxs = []; for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const A = ID(i, j), B = ID(i + 1, j), C = ID(i, j + 1), D = ID(i + 1, j + 1); idxs.push(A, C, B, B, C, D); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.setIndex(idxs);
    const m = new T.Mesh(geo, mat); m.frustumCulled = false; m.castShadow = solido; m.receiveShadow = true; m.userData.tag = 'membrana'; m.userData.occ = solido; m.userData.cloth = true; if (!solido) m.layers.set(1); g.add(m);
    const cl = { c, mem: idx, def, fis, nx, ny, n, pos, prev, anc, pin, CA: Int32Array.from(CA), CB: Int32Array.from(CB), CR: Float32Array.from(CR), CK: Float32Array.from(CK), nEst, geo, mesh: m, sx: cell, sy: cell, ux, uz, wx, wz, quiet: 0, dormida: false, rot: ROT[c.tela] || .08,
      lim: fis.rig < 0.9 ? 0.22 : 0.03, pen: 0, penPk: 0, gEff: 9.81 * 0.55, amort: 1 - clamp(0.006 + 0.008 * fis.arr * Math.sqrt(150 / fis.gsm), 0.002, 0.2), masa: fis.gsm * c.ancho * pf.H / 2000, vmax: 0, solo: 99 };
    PERS.length = 0; for (let k = 0; k < 90; k++) pasoTela(cl, HSUB); geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); cl.rest = pos.slice(); TL.push(cl); cls.push(cl);
  });
  // arco (tubo curvado) que sostiene los paños: pasa por los puntos de amarre
  const pts = [], P3 = (u, y) => { const w = pf.fondo(u, y); return new T.Vector3(c.X + ux * u + wx * w, y, c.Z + uz * u + wz * w); };
  for (let k = 0; k <= 6; k++) pts.push(P3(-pf.W, 0.01 + (pf.H - 0.30) * k / 6)); [-0.72, -0.3, 0.3, 0.72].forEach(q => pts.push(P3(pf.W * q, pf.H + 0.01))); for (let k = 6; k >= 0; k--) pts.push(P3(pf.W, 0.01 + (pf.H - 0.30) * k / 6));
  if (!M.arco) M.arco = std(0x1b1418, { roughness: 0.6 });
  if (c.arco) g.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.4), 90, 0.016, 8), M.arco, 'soporte'));
  const luz = new T.PointLight(new T.Color(mezclaHex(c.color, c.color2, 0.3)), 0, 3.2, 1.6); luz.position.set(c.X - wx * 0.45, 1.5, c.Z - wz * 0.45); g.add(luz);
  MEMB.push({ c, g, mat, luz, cls, pf });
}
function construirMembranas() { P.mem.forEach((c, i) => crearMembrana(c, i)); }
function limpiaMembranas() { if (MG) { G.remove(MG); MG.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } MEMB.forEach(m => m.mat.dispose()); MEMB.length = 0; MG = new T.Group(); G.add(MG); }

/* Lejos de las personas la membrana solo ondea alrededor de su reposo (barato); cerca, física completa. */
function membranaLejos(cl, dt) {
  const v = P.sim.viento, k = 1 - Math.exp(-dt * 2.2), tt = tMon * 0.9, { pos, prev, rest, pin, n } = cl; if (v <= 0 && cl.quieta) return; let dif = 0;
  for (let q = 0; q < n; q++) { if (pin[q]) continue; const i = q * 3, w = v > 0 ? ondul(rest[i] * 1.3 + tt, rest[i+1] * 1.1 - tt * 0.6, rest[i+2] * 1.3 + tt * 0.8) * v * 0.10 * Math.min(1, ((q % cl.nx) / (cl.nx - 1)) * 1.6) * Math.min(1, Math.floor(q / cl.nx) / cl.ny * 3) : 0;
    for (let a = 0; a < 3; a++) { const ob = rest[i+a] + (a === 0 ? cl.wx * w : a === 2 ? cl.wz * w : 0), d = (ob - pos[i+a]) * k; pos[i+a] += d; prev[i+a] = pos[i+a]; dif = Math.max(dif, Math.abs(d)); } }
  cl.quieta = v <= 0 && dif < 1e-4; cl.geo.attributes.position.needsUpdate = true; cl.geo.computeVertexNormals(); lento = true;
}
let lento = false, lentoT = 0;

/* ---------- cojines y personas sentadas ---------- */
function geoBlando(rx, ry, rz, plano, sem, arr = 0.05) {
  const g = new T.SphereGeometry(1, 56, 30), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = 1 + arr * ondul(x * 3 + sem, y * 3, z * 3 - sem) + arr * 0.5 * ondul(x * 8, y * 7 + sem, z * 8);
    if (plano) { const sg = Math.sign(y); y = sg * Math.pow(Math.abs(y), 0.72); if (y > 0) y -= 0.30 * Math.exp(-(x * x + z * z) * 5); if (y < -0.62) y = -0.62; }
    p.setXYZ(i, x * rx * n, y * ry * n, z * rz * n); } g.computeVertexNormals(); return g;
}
function personaSentada(x, z, y, s) {
  const g = new T.Group(), m = M.figura, tor = mesh(new T.CapsuleGeometry(0.17, 0.36, 4, 10), m, 'figura'); tor.position.set(0, 0.34, 0.02); tor.rotation.x = -0.10; const cab = mesh(new T.SphereGeometry(0.105, 14, 10), m, 'figura'); cab.position.set(0, 0.79, -0.02); g.add(tor, cab);
  [-1, 1].forEach(k => { const p = mesh(new T.CapsuleGeometry(0.075, 0.30, 4, 8), m, 'figura'); p.rotation.set(0, k * 0.62, Math.PI / 2); p.position.set(k * 0.15, 0.09, -0.19); g.add(p); }); g.position.set(x, y, z); g.rotation.y = -(4.5 - x) * 0.12 + (s - 0.5) * 0.3; return g;
}
function construirCojines() {
  if (CG) { G.remove(CG); CG.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.userData.mio) o.material.dispose(); }); } CG = new T.Group(); G.add(CG);
  P.coj.forEach((c, i) => { const g = new T.Group(); g.userData.sel = { t: 'coj', i }; g.position.set(c.X, 0, c.Z); g.rotation.y = i * 1.3; const m = mesh(geoBlando(c.d / 2, c.h * 0.62, c.d / 2 * 0.94, true, i * 2.3), std(new T.Color(c.color), { flatShading: false, roughness: 0.95 }), 'cojin'); m.userData.mio = true; m.position.y = c.h * 0.385; m.receiveShadow = true; g.add(m); CG.add(g);
    if (P.gente && i % 7 !== 6) { const r = rnd01(i + 5)(); const q = (PUB && personaReal(c, i)) || personaSentada(c.X, c.Z, c.h * 0.6, r); CG.add(q); } });
}
function repartirCojines() {
  const q = P.cojGen, r = rnd01(Math.round(performance.now()) % 99991 + 3), L = [], pal = q.paleta.split(/[\s,]+/).filter(x => /^#[0-9a-f]{6}$/i.test(x)); let int = 0;
  while (L.length < q.n && int++ < 4000) { const d = q.d * (0.85 + 0.3 * r()), x = q.X + (r() - 0.5) * q.an, z = q.Z + (r() - 0.5) * q.fo; if (L.every(o => Math.hypot(o.X - x, o.Z - z) > (o.d + d) / 2 * (int < 2000 ? 1.12 : 0.98))) L.push({ X: +x.toFixed(2), Z: +z.toFixed(2), d: +d.toFixed(2), h: +(0.20 + 0.10 * r()).toFixed(2), color: pal.length ? pal[Math.floor(r() * pal.length)] : '#6d2145' }); }
  P.coj = L; P.jsel = 0; monSucio = true; if (L.length < q.n) alert('En esa zona caben ' + L.length + ' cojines de ese tamaño.');
}

/* ---------- cuerpos de luz: PAR o tira LED dentro de una forma de tela ---------- */
const SEMI = { capullo: [0.30, 0.55, 0.28], cojin: [0.42, 0.17, 0.38], caja: [0.26, 0.32, 0.26], colgante: [0.20, 0.42, 0.20] };
function geoCuerpo(f0, k, sem) {
  if (f0 === 'cojin') return geoBlando(SEMI.cojin[0] * k, SEMI.cojin[1] * k * 1.5, SEMI.cojin[2] * k, true, sem, 0.09);
  if (f0 === 'caja') { const [x, y, z] = SEMI.caja, g = new T.BoxGeometry(2 * x * k, 2 * y * k, 2 * z * k, 18, 22, 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) / k, b = p.getY(i) / k, c = p.getZ(i) / k, hun = 1 - 0.13 * Math.cos(Math.PI * b / (2 * y)) + 0.03 * ondul(a * 14 + sem, b * 9, c * 14); p.setXYZ(i, a * k * hun, b * k, c * k * hun); } g.computeVertexNormals(); return g; }
  const [x, y, z] = SEMI[f0] || SEMI.capullo, g = geoBlando(x * k, y * k, z * k, false, sem, 0.045), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / (y * k), an = Math.atan2(p.getZ(i), p.getX(i)), pl = 1 + (0.03 + 0.10 * Math.pow(Math.abs(t), 3)) * Math.cos(an * 11 + 1.4 * Math.sin(t * 3 + sem)), e = pl * (f0 === 'colgante' ? (1 - 0.62 * clamp(t, -1, 1) * 0.9) * 0.85 : 1 - 0.18 * t); p.setX(i, p.getX(i) * e); p.setZ(i, p.getZ(i) * e); } g.computeVertexNormals(); return g;
}
function crearCuerpo(c, i) {
  const g = new T.Group(); g.userData.sel = { t: 'cue', i }; g.position.set(c.X, 0, c.Z); UG.add(g); const geo = geoCuerpo(c.forma, c.tam, i * 3.1 + 1); geo.computeBoundingBox(); const bb = geo.boundingBox, H = bb.max.y - bb.min.y, yc = c.forma === 'colgante' ? Math.max(c.y, -bb.min.y + 0.02) : c.y - bb.min.y;
  const op = c.opaca ? 1 : 0.94, mat = new T.ShaderMaterial({ vertexShader: RVS, fragmentShader: RFS, transparent: false, toneMapped: false, uniforms: { uC: { value: new T.Color(c.color) }, uC2: { value: new T.Color(c.color2) }, uTC: { value: new T.Color(c.telaCol) }, uT: { value: 0 }, uInt: { value: 0 }, uDes: { value: 0 }, uI: { value: 0 }, uAmb: { value: 0.05 }, uFill: { value: 2 }, uH: { value: H }, uBase: { value: bb.min.y }, uMan: { value: c.mancha }, uSem: { value: i * 5.7 }, uOp: { value: op } } });
  const m = mesh(geo, mat, 'luz'); m.position.y = yc; g.add(m);
  if (c.forma === 'colgante') { const top = ceilY(c.X, c.Z), L = Math.max(0.05, top - (yc + bb.max.y)), h = mesh(new T.CylinderGeometry(0.005, 0.005, L, 5), M.metal, 'hilo', false); h.position.y = yc + bb.max.y + L / 2; g.add(h); }
  const luz = new T.PointLight(new T.Color(c.color), 0, 4.2, 1.7); luz.position.y = yc + (c.forma === 'cojin' ? 0.35 : 0.1); g.add(luz);
  let aro = null; if (c.reac === 'proximidad') { aro = new T.Mesh(new T.RingGeometry(c.alc - 0.012, c.alc + 0.012, 64).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x30d0ff, transparent: true, opacity: 0.6, depthWrite: false })); aro.position.y = 0.015; aro.layers.set(1); aro.userData.ayuda = true; aro.visible = P.led.conos; g.add(aro); }
  CUERPOS.push({ c, g, m, mat, luz, niv: c.reposo, d: null });
}
function construirCuerpos() { if (UG) { G.remove(UG); UG.traverse(o => { if (o.geometry) o.geometry.dispose(); }); CUERPOS.forEach(q => q.mat.dispose()); } UG = new T.Group(); G.add(UG); CUERPOS.length = 0; P.cue.forEach(crearCuerpo); }

/* ---------- luz de borde de los muros ---------- */
const FSB = 'varying vec2 vUv; uniform vec3 uC; uniform vec3 uC2; uniform float uI; uniform float uK; uniform float uL; uniform float uT; void main(){ float a = 0.5+0.5*sin(vUv.x*uL*1.3+0.6*sin(vUv.x*uL*0.7+uT*0.15)+uT*0.1); vec3 c = mix(uC,uC2,a); float bx = smoothstep(0.0,0.25/uL,vUv.x)*smoothstep(0.0,0.25/uL,1.0-vUv.x); float v = exp(-vUv.y*uK)*(1.0-vUv.y); v *= 0.85+0.15*sin(vUv.x*uL*5.0+2.0*sin(vUv.x*uL*2.1)); gl_FragColor = vec4(c*uI*v*bx,1.0);\n #include <colorspace_fragment>\n }';
function construirBordes() {
  if (BG) { G.remove(BG); BG.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); } BG = new T.Group(); G.add(BG); BORDES.length = 0; const b = P.bor, p = GAL.pts, e = 0.115;
  const o = [p.LT, p.LB], dx = o[1].x - o[0].x, dz = o[1].z - o[0].z, L0 = Math.hypot(dx, dz), nx = dz / L0, nz = -dx / L0;
  const W = { N: [[0.05, 0.115], [8.95, 0.115], [0, 1]], E: [[p.SE.x - e, 0.15], [p.SE.x - e, p.SE.z - e], [-1, 0]], S: [[p.BR.x + 0.1, p.SE.z - e], [p.SE.x - e, p.SE.z - e], [0, -1]], O: [[o[0].x + nx * e, o[0].z + nz * e], [o[1].x + nx * e, o[1].z + nz * e], [nx, nz]] };
  Object.keys(W).forEach(k => { if (!b[k]) return; const [A, B, N] = W[k], L = Math.hypot(B[0] - A[0], B[1] - A[1]), cx = (A[0] + B[0]) / 2, cz = (A[1] + B[1]) / 2, rot = Math.atan2(N[0], N[1]);
    const lava = (alc, K) => new T.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }', fragmentShader: FSB, blending: T.AdditiveBlending, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, uniforms: { uC: { value: new T.Color(b.color) }, uC2: { value: new T.Color(b.color2) }, uI: { value: 0 }, uK: { value: K }, uL: { value: L }, uT: { value: 0 } } });
    const zon = b.alto === 'ambos' ? ['piso', 'cielo'] : [b.alto];
    zon.forEach(z => { const grp = new T.Group(); grp.position.set(cx, 0, cz); grp.rotation.y = rot; BG.add(grp); const y = z === 'piso' ? 0.03 : ceilY(cx, cz) - 0.10, incl = z === 'cielo' ? Math.atan((ceilY(B[0], B[1]) - ceilY(A[0], A[1])) / L) * (Math.cos(rot) * (B[0] - A[0]) - Math.sin(rot) * (B[1] - A[1]) >= 0 ? 1 : -1) : 0;
      const m1 = lava(b.alc, 3.2), w = new T.Mesh(new T.PlaneGeometry(L, b.alc), m1); w.position.set(0, y + (z === 'piso' ? 1 : -1) * b.alc / 2, 0.004); if (z === 'cielo') w.scale.y = -1; const m2 = lava(b.alc * 0.8, 3.6), s = new T.Mesh(new T.PlaneGeometry(L, b.alc * 0.8), m2); if (z === 'piso') { s.rotation.x = Math.PI / 2; s.position.set(0, 0.012, b.alc * 0.4); } else s.visible = false;
      const li = new T.Mesh(new T.BoxGeometry(L, 0.012, 0.02), new T.MeshBasicMaterial({ color: 0, toneMapped: false })); li.position.set(0, y, 0.012); const inc = new T.Group(); if (incl) { inc.position.y = y; inc.rotation.z = incl; w.position.y -= y; li.position.y = 0; } inc.add(w, li); grp.add(inc, s); [w, s, li].forEach(q => { q.layers.set(1); q.userData.occ = false; q.userData.ayudaLuz = true; }); BORDES.push({ m1, m2, li }); }); });
}

/* ---------- superficie de proyección ---------- */
function construirPantalla() {
  if (PANT) { G.remove(PANT.g); PANT.geo.dispose(); PANT = null; } const s = P.sup; if (s.tipo === 'pared') return;
  const nx = 60, ny = 40, geo = new T.PlaneGeometry(1, 1, nx, ny); if (!M.pantalla) M.pantalla = std(0xf4f2ee, { flatShading: false, roughness: 0.9 }); const m = mesh(geo, M.pantalla, 'pantalla'); m.frustumCulled = false; m.userData.cloth = true; m.receiveShadow = true; const g = new T.Group(); g.userData.sel = { t: 'sup', i: 0 }; g.add(m); G.add(g); PANT = { g, geo, m, base: geo.attributes.uv.array.slice() }; mueveTelaPantalla(0);
}
function mueveTelaPantalla(t) {
  const s = P.sup, q = PANT.geo.attributes.position, uv = PANT.base, W = s.ancho, H = s.alto, top = s.y0 + H, tens = s.tipo === 'tensada', v = t * s.vel;
  for (let i = 0; i < q.count; i++) { const a = uv[i*2], b = uv[i*2+1]; let x = (a - 0.5) * W, y = b * H, z = 0;
    if (tens) { x -= Math.sign(a - 0.5) * s.org * 0.32 * Math.abs(Math.sin(Math.PI * 3 * b)) * Math.abs(a - 0.5) * 2; y += (b < 0.5 ? 1 : -1) * s.org * 0.26 * Math.abs(Math.sin(Math.PI * 4 * a)) * Math.abs(b - 0.5) * 2; const k = Math.sin(Math.PI * a) * Math.sin(Math.PI * b); z = k * (s.org * 0.30 * ondul(a * 5 + 1, b * 4, 0.3) + s.onda * 0.22 * ondul(a * 4 + v, b * 3 - v * 0.7, v * 0.5)); }
    else { const c = 1 - b; z = s.org * 0.055 * Math.sin(a * W * 9 + Math.sin(a * 7)) * (0.35 + 0.65 * c) + s.onda * 0.30 * c * ondul(a * 5 + v, b * 2.4 + v * 0.8, v * 0.6); x *= 1 - 0.03 * s.org * Math.sin(Math.PI * b); }
    q.setXYZ(i, s.X + x, s.y0 + y, Math.max(MURO_N + 0.03, MURO_N + s.sep + z)); }
  q.needsUpdate = true; PANT.geo.computeVertexNormals();
}

/* ---------- telón lateral del pasaje ---------- */
let LATG = null;
function construirLateral() {
  if (LATG) { G.remove(LATG); LATG.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } LATG = new T.Group(); G.add(LATG); const q = P.pas; if (!q.on) return; const L = Math.abs(q.Z1 - q.Z2); if (L < 0.1) return; const n = 60, H = Math.min(q.alto, ceilY(q.X, q.Z1) - 0.05), geo = new T.PlaneGeometry(L, H, n, 6), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.05 * Math.sin(p.getX(i) * 17 + 0.5 * Math.sin(p.getX(i) * 5)) * (0.7 + 0.3 * (0.5 - p.getY(i) / H))); geo.computeVertexNormals();
  const m = mesh(geo, matPanel(q.tela, L, H), 'biombo'); m.position.set(q.X, H / 2, (q.Z1 + q.Z2) / 2); m.rotation.y = Math.PI / 2; LATG.add(m); LATG.userData.sel = { t: 'pas', i: 0 };
}
function construirMontaje() { monSucio = false; construirCojines(); construirCuerpos(); construirBordes(); construirPantalla(); construirLateral(); construirAudio(); SC.updateMatrixWorld(true); aplicaEST(); marcaSel(); sucio = true; }

/* ---------- video, sonido y sesión ---------- */
const AUD = { ctx: null, an: null, buf: null, niv: 0, vol: 0.8 }; let vidT = 0, cuadro = 0;
function preparaSonido() { if (!contVideo || AUD.src === contVideo) { if (AUD.ctx) AUD.ctx.resume(); return; } try { AUD.ctx = AUD.ctx || new (window.AudioContext || window.webkitAudioContext)(); const s = AUD.ctx.createMediaElementSource(contVideo); AUD.an = AUD.ctx.createAnalyser(); AUD.an.fftSize = 1024; AUD.buf = new Float32Array(1024); s.connect(AUD.an); conectaSala(); AUD.src = contVideo; AUD.ctx.resume(); } catch (e) { console.warn('sonido', e); } }
function nivelSonido(dt) { let x = 0; if (AUD.an && contVideo && !contVideo.paused) { AUD.an.getFloatTimeDomainData(AUD.buf); let s = 0; for (let i = 0; i < AUD.buf.length; i++) s += AUD.buf[i] * AUD.buf[i]; const v = Math.max(0.05, contVideo.volume); const db = 10 * Math.log10(s / AUD.buf.length / (v * v) + 1e-9); x = clamp((db + 42) / 32, 0, 1); } AUD.niv += (x - AUD.niv) * (1 - Math.exp(-dt / (x > AUD.niv ? 0.05 : 0.35))); }
function enganchaVideo(v, desde) { contVideo = v; v.loop = false; v.onended = () => { if (P.bucle) { v.currentTime = 0; v.play().catch(() => {}); } else sesion('salida'); }; if (desde) try { v.currentTime = desde; } catch (e) {} dibujaContain(v, v.videoWidth, v.videoHeight); P.proy.cont = 'archivo'; }
let vidRef = null; document.addEventListener('visibilitychange', () => { if (!document.hidden && vidRef && !contVideo) vidRef.load(); });
function cargaMaqueta(desde) { const v = vidRef = document.createElement('video'); v.style.cssText = 'position:fixed;width:2px;height:2px;left:0;top:0;opacity:0;pointer-events:none'; document.body.appendChild(v); const fuentes = MOVIL ? ['media/maqueta_4_web.mp4', 'media/maqueta_4_1024x576.mp4'] : ['media/maqueta_4_1024x576.mp4', 'media/maqueta_4_web.mp4']; let nf = 0; v.src = fuentes[0]; v.muted = true; v.playsInline = true; v.preload = 'auto'; v.onloadeddata = () => { if (contVideo) return; enganchaVideo(v, desde); if (P.ses.modo === 'funcion') v.play().catch(() => {}); sync(); recalcular(); }; v.onerror = () => { if (contVideo) return; if (++nf < fuentes.length) { v.src = fuentes[nf]; v.load(); } else { vidRef = null; dibujaMuestra(); } }; }
function sesion(m, gesto) { P.ses.modo = m; P.trabajo = false; if (contVideo) { if (gesto) { contVideo.muted = false; preparaSonido(); } if (m === 'funcion') { if (contVideo.ended || contVideo.currentTime < 0.2) contVideo.currentTime = 0; const vv = contVideo; vv.play().catch(() => { vv.muted = true; vv.play().catch(() => {}); }); } if (m === 'ingreso') setTimeout(() => { if (P.ses.modo === 'ingreso') { contVideo.pause(); contVideo.currentTime = 0; } }, 1800); if (m === 'salida') setTimeout(() => { if (P.ses.modo === 'salida') contVideo.pause(); }, 3500); } barra(); guarda(); }
const REBC = document.createElement('canvas'); REBC.width = 4; REBC.height = 3; const REBX = REBC.getContext('2d', { willReadFrequently: true }), colReb = new T.Color(0, 0, 0), colTmp = new T.Color();
function aplicaEST() {
  aplicaLuces(); ['luzSol', 'luzP1', 'luzP2', 'luzP3', 'luzP4'].forEach(id => { const l = document.getElementById(id).getObject3D('light'); if (l) l.visible = EST.amb > 0.2; }); U.uProjK.value = P.proy.brillo * EST.vid * (1 - 0.6 * EST.amb); const k = clamp(EST.amb / 0.9, 0, 1), cielo = new T.Color(0x07080c).lerp(new T.Color(0xd6e6f2), k); if (!P.ctx.on && SC.background && SC.background.isColor) SC.background.copy(cielo); if (SC.fog) SC.fog.color.copy(cielo);
  MEMB.forEach(m => { m.mat.emissiveIntensity = m.c.retro * EST.mem * 0.75; m.luz.visible = !MOVIL; m.luz.intensity = 2.6 * m.c.retro * EST.mem; });
  BORDES.forEach(b => { const I = P.bor.int * EST.bor; b.m1.uniforms.uI.value = I * 0.75; b.m2.uniforms.uI.value = I * 0.38; b.li.material.color.set(P.bor.color).lerp(colTmp.set(P.bor.color2), 0.35).multiplyScalar(Math.min(1.4, I * 1.3)); });
}
function avanzaMontaje(dt) {
  if (!MG || !CG) return; tMon += dt; const ob = P.trabajo ? { mem: .25, bor: .25, cue: .4, vid: .75, amb: .9 } : P.niv[P.ses.modo]; let mov = false; for (const k in EST) { const d = ob[k] - EST[k]; if (Math.abs(d) > 0.0008) { EST[k] += d * (1 - Math.exp(-dt / 0.9)); mov = true; } } if (mov) aplicaEST();
  nivelSonido(dt); BORDES.forEach(b => { b.m1.uniforms.uT.value = b.m2.uniforms.uT.value = tMon; });
  CUERPOS.forEach((q, i) => { const c = q.c; let obj = c.reposo, fill = 2; q.d = null; if (c.reac === 'proximidad') { let d = 99; for (const p of PERS) d = Math.min(d, Math.max(0, Math.hypot(p.x - c.X, p.z - c.Z) - p.r)); if (d < c.alc) { q.d = d; obj = Math.max(c.reposo, 1 - d / c.alc); } } else if (c.reac === 'sonido') obj = clamp(c.reposo + AUD.niv * c.sens, 0, 1.4); else if (c.reac === 'respira') obj = c.reposo + (1 - c.reposo) * (0.5 + 0.5 * Math.sin(tMon * 0.9 + i * 1.7)); else obj = 1;
    q.niv += (obj - q.niv) * (1 - Math.exp(-dt / (obj > q.niv ? 0.12 : 0.6))); if (c.reac === 'proximidad') fill = 0.22 + 0.95 * q.niv; const I = c.int * EST.cue; q.mat.uniforms.uI.value = I * (c.reac === 'proximidad' ? 0.7 + 1.0 * q.niv : 0.12 + 1.25 * q.niv); q.mat.uniforms.uFill.value = fill; q.mat.uniforms.uAmb.value = 0.006 + EST.amb * 0.85; q.luz.intensity = 3.6 * I * q.niv; });
  if (PANT && (P.sup.onda > 0)) { mueveTelaPantalla(tMon); lento = true; }
  lentoT += dt; if (lento && lentoT > 0.12) { lento = false; lentoT = 0; sucio = true; }
  if (contVideo && P.proy.cont === 'archivo') { contVideo.volume = clamp(AUD.vol * (P.trabajo ? 0.4 : EST.vid), 0, 1); vidT += dt; if (vidT > 0.25) { vidT = 0; try { REBX.drawImage(contVideo, 0, 0, 4, 3); const d = REBX.getImageData(0, 0, 4, 3).data; let r = 0, g = 0, b = 0; for (let i = 0; i < 48; i += 4) { r += d[i]; g += d[i+1]; b += d[i+2]; } colReb.setRGB(r / 3060, g / 3060, b / 3060, T.SRGBColorSpace); } catch (e) {} const s = document.getElementById('pos'); if (s && !s.dataset.uso) { s.max = contVideo.duration || 1; s.value = contVideo.currentTime; } const tt = document.getElementById('tpo'); if (tt) tt.textContent = mmss(contVideo.currentTime) + ' / ' + mmss(contVideo.duration); } }
  if (REB) { REB.color.lerp(colReb, 1 - Math.exp(-dt / 0.2)); REB.position.z = P.sup.tipo === 'pared' ? 0.2 : 0.45 + P.sup.sep; REB.intensity = 11 * P.rebote * EST.vid * P.proy.brillo; }
  avanzaRealce(dt); caminar(dt); aplicaContexto(); adaptaCalidad(dt); avanzaRecorrido(dt); encuadra(); avisoVideo();
}
const mmss = s => isFinite(s) ? Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '–';

/* ---------- recorrido en primera persona ---------- */
const REC = { on: false, pts: [], i: 0, fin: 0 };
function rutaVisita() { const m = P.mem.slice().sort((a, b) => b.Z - a.Z), ini = GAL.inicio, p = GAL.pts, R = [[ini.x, ini.z], [(p.Bp.x + p.Cp.x) / 2, (p.Bp.z + p.Cp.z) / 2], [5.0, 8.3], [7.0, 8.32]]; if (m.length) R.push([m[0].X - 0.15 + m[0].corte * 0.5, 8.3]); m.forEach(c => { const a = c.ang * D2R; R.push([c.X + Math.cos(a) * c.corte, c.Z + Math.sin(a) * c.corte]); }); const u = m[m.length - 1]; if (u) R.push([u.X - 0.2, u.Z - 0.9]); R.push([6.6, 5.0], [P.cojGen.X + 0.3, P.cojGen.Z + 0.35]); return R; }
function recorrer() { if (REC.on) { REC.on = false; barra(); return; } aplicaVista('entrada'); REC.pts = rutaVisita(); REC.i = 1; REC.fin = 0; REC.on = true; GAL.doors[0].objetivo = 1; if (P.ses.modo !== 'ingreso') sesion('ingreso', true); const cam = document.getElementById('cam'); cam.object3D.position.set(REC.pts[0][0], 1.6, REC.pts[0][1]); barra(); }
function avanzaRecorrido(dt) {
  if (!REC.on) return; const cam = document.getElementById('cam'), o = cam.object3D.position, lc = cam.components['look-controls']; const gira = (yo, po, k) => { let d = yo - lc.yawObject.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); lc.yawObject.rotation.y += d * (1 - Math.exp(-dt * k)); lc.pitchObject.rotation.x += (po - lc.pitchObject.rotation.x) * (1 - Math.exp(-dt * k)); };
  if (REC.i < REC.pts.length) { const [x, z] = REC.pts[REC.i], dx = x - o.x, dz = z - o.z, L = Math.hypot(dx, dz), v = P.recVel * dt; if (L < 0.12 || L < v) { REC.i++; return; } o.x += dx / L * v; o.z += dz / L * v; o.y = 1.6; gira(Math.atan2(-dx, -dz), 0, 2.2); }
  else { REC.fin += dt; o.y += (0.98 - o.y) * (1 - Math.exp(-dt * 1.6)); const dx = P.sup.X - o.x, dz = 0.1 - o.z; gira(Math.atan2(-dx, -dz), 0.12, 1.8); if (REC.fin > 2.5) { REC.on = false; GAL.doors[0].objetivo = 0; sesion('funcion', true); } }
}

/* ---------- seleccionar y mover con el ratón ---------- */
let ARR = null; const ROOT = () => ({ mem: [P.mem, 'msel'], coj: [P.coj, 'jsel'], cue: [P.cue, 'csel'], tela: [P.telas, 'tsel'], par: [P.par, 'psel'], tira: [P.tiras, 'tisel'], aud: [P.aud.it, 'asel'] });
function itemSel(s = P.sel) { if (!s) return null; if (s.t === 'proy') return P.proy; if (s.t === 'bio') return P.bio; if (s.t === 'sup') return P.sup; if (s.t === 'pas') return P.pas; const r = ROOT()[s.t]; return r ? r[0][s.i] : null; }
function rayo(ev) { const cv = document.querySelector('canvas.a-canvas'), cam = document.getElementById('cam').getObject3D('camera'), r = cv.getBoundingClientRect(), q = new T.Raycaster(); q.layers.enableAll(); cam.updateMatrixWorld(true); q.setFromCamera(new T.Vector2((ev.clientX - r.left) / r.width * 2 - 1, -((ev.clientY - r.top) / r.height * 2 - 1)), cam); return q; }
function tocado(q) { const L = []; [MG, CG, UG, TG, LG, DIN, LATG, AG, PANT && PANT.g].forEach(g => g && g.traverse(o => { if (o.isMesh && !o.userData.ayuda && visibleDeep(o)) { if (o.userData.cloth) o.geometry.computeBoundingSphere(); L.push(o); } })); const muros = []; for (const h of q.intersectObjects(L, false)) { let o = h.object; while (o && !o.userData.sel) o = o.parent; if (o) return { sel: o.userData.sel, p: h.point }; } return null; }
const enPiso = (q, y) => { const p = new T.Vector3(); return q.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -y), p); };
function selecciona(s) { P.sel = s ? { t: s.t, i: s.i } : null; if (s && ROOT()[s.t]) P[ROOT()[s.t][1]] = s.i; panelSel(); marcaSel(); sync(); }
function marcaSel() { if (!AYUDAS) return; if (!SELM) { SELM = new T.Mesh(new T.RingGeometry(0.94, 1, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.9, depthTest: false })); SELM.layers.set(1); SELM.renderOrder = 11; AYUDAS.add(SELM); } const c = itemSel(); SELM.visible = !!c && P.mover; if (!c) return; const R = P.sel.t === 'mem' ? c.ancho / 2 : P.sel.t === 'coj' ? c.d / 2 + 0.05 : P.sel.t === 'cue' ? 0.42 * c.tam + 0.08 : 0.6; SELM.position.set(c.X ?? 4.5, 0.02, P.sel.t === 'sup' ? MURO_N + c.sep : P.sel.t === 'pas' ? (c.Z1 + c.Z2) / 2 : c.Z); SELM.scale.setScalar(R); }
function iniciaMover() {
  const cv = e => e.target && e.target.classList && e.target.classList.contains('a-canvas'), look = on => document.getElementById('cam').setAttribute('look-controls', 'enabled', on);
  window.addEventListener('pointerdown', e => { if (!cv(e) || e.button !== 0) return; if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); if (!P.mover || P.colocar.what !== 'ninguno' || REC.on) return; const q = rayo(e), h = tocado(q); if (!h) return; const c = itemSel(h.sel); if (!c) return; const y = P.vista === 'planta' ? 0 : clamp(h.p.y, 0, 1.2), p0 = enPiso(q, y); selecciona(h.sel); if (!p0 || c.X === undefined) return; ARR = { s: h.sel, c, y, ox: c.X - p0.x, oz: (c.Z ?? 0) - p0.z, x0: e.clientX, y0: e.clientY, act: false, ux: c.X, uz: c.Z, z1: c.Z1, z2: c.Z2 }; if (h.sel.t === 'aud' && P.vista !== 'planta') { const v = new T.Vector3(c.X, 0, c.Z).project(document.getElementById('cam').getObject3D('camera')), r = document.querySelector('canvas.a-canvas').getBoundingClientRect(); ARR.base = [r.left + (v.x + 1) / 2 * r.width - e.clientX, r.top + (1 - v.y) / 2 * r.height - e.clientY]; ARR.y = 0; ARR.ox = ARR.oz = 0; } look(false); }, true);
  window.addEventListener('pointermove', e => { if (!ARR) return; if (!ARR.act && Math.hypot(e.clientX - ARR.x0, e.clientY - ARR.y0) < 5) return; ARR.act = true; const p = enPiso(rayo(ARR.base ? { clientX: e.clientX + ARR.base[0], clientY: e.clientY + ARR.base[1] } : e), ARR.y); if (!p) return; const nx = clamp(p.x + ARR.ox, -3, 12), nz = clamp(p.z + ARR.oz, 0.15, 11), t = ARR.s.t, c = ARR.c, dx = nx - ARR.ux, dz = nz - ARR.uz;
    if (t === 'sup') { c.X = nx; } else if (t === 'pas') { c.X = nx; } else { c.X = nx; c.Z = nz; }
    if (t === 'mem') { MEMB[ARR.s.i].cls.forEach(cl => { for (let k = 0; k < cl.n * 3; k += 3) { [cl.pos, cl.prev, cl.anc].forEach(A => { A[k] += dx; A[k+2] += dz; }); } for (let k = 0; k < cl.n * 3; k += 3) { cl.rest[k] += dx; cl.rest[k+2] += dz; } cl.geo.attributes.position.needsUpdate = true; }); MEMB[ARR.s.i].g.children.forEach(o => { if (!o.userData.cloth) { o.position.x += dx; o.position.z += dz; } }); } else if (t === 'cue') CUERPOS[ARR.s.i].g.position.set(nx, 0, nz); else if (t === 'aud') AGIT[ARR.s.i].position.set(nx, 0, nz); else if (t === 'coj') CG.children.filter(o => o.userData.sel).forEach(o => { if (o.userData.sel.i === ARR.s.i) o.position.set(nx, 0, nz); });
    ARR.ux = nx; ARR.uz = nz; marcaSel(); sucio = true; }, true);
  window.addEventListener('pointerup', () => { if (!ARR) return; const a = ARR; ARR = null; look(true); if (!a.act) return; const c = a.c; c.X = +(Math.round(c.X * 20) / 20).toFixed(2); if (c.Z !== undefined) c.Z = +(Math.round(c.Z * 20) / 20).toFixed(2); if (a.s.t === 'proy') apuntar(); if (a.s.t === 'mem' || a.s.t === 'tela') telasSucio = true; else if (a.s.t === 'par' || a.s.t === 'tira') ledSucio = true; else monSucio = true; recalcular(); }, true);
  window.addEventListener('keydown', e => { if (/INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName)) return; if (e.key === 'Delete') borraSel(); if (e.key === 'Escape') selecciona(null); if (e.code === 'KeyC' && !e.ctrlKey) duplicaSel(); if (e.key === 'q' || e.key === 'Q' || e.key === 'z' || e.key === 'Z') { const c = itemSel(); if (c && c.ang !== undefined) { c.ang += /q/i.test(e.key) ? -5 : 5; ensucia(); recalcular(); } } });
}
function ensucia() { const t = P.sel && P.sel.t; if (t === 'mem' || t === 'tela') telasSucio = true; else if (t === 'par' || t === 'tira') ledSucio = true; else monSucio = true; }
function duplicaSel() { const r = P.sel && ROOT()[P.sel.t]; if (!r || P.sel.t === 'aud') return; const d = JSON.parse(JSON.stringify(r[0][P.sel.i])); d.X = +(d.X - 0.5).toFixed(2); d.Z = +(d.Z - (P.sel.t === 'mem' ? 0.7 : 0.3)).toFixed(2); if (d.sem !== undefined) d.sem += 3; r[0].push(d); ensucia(); selecciona({ t: P.sel.t, i: r[0].length - 1 }); recalcular(); }
function borraSel() { const r = P.sel && ROOT()[P.sel.t]; if (!r || P.sel.t === 'aud') return; r[0].splice(P.sel.i, 1); ensucia(); P[r[1]] = 0; selecciona(null); recalcular(); }
const NMEM = o => Object.assign({ X: 8.25, Z: 5.4, ang: 0, ancho: 2.5, alto: 3.0, tela: 'lycrat', color: '#b0305f', color2: '#4a0d3a', opac: 0.7, mancha: 0.6, vena: 0.5, org: 0.8, corte: 0, trasl: 0.25, abert: 0.12, holg: 1, retro: 0.6, sem: 0, res: 10, arco: true }, PIEL, o);
const NCUE = o => Object.assign({ X: 7.2, Z: 3.4, y: 0.02, forma: 'capullo', tam: 1, color: '#ff3a78', color2: '#5a1cff', telaCol: '#d8b8b0', mancha: 0.6, int: 1, reac: 'proximidad', reposo: 0.08, alc: 1.6, sens: 1.1, opaca: false }, o);
function agrega(t, o) { const r = ROOT()[t]; r[0].push(o); P.sel = { t, i: r[0].length - 1 }; ensucia(); selecciona(P.sel); }

/* ---------- escenas, archivo y foto ---------- */
const ESC = 'uvula-montaje-escenas'; const leeEsc = () => { try { return JSON.parse(localStorage.getItem(ESC) || '{}'); } catch (e) { return {}; } };
function guarda() { try { localStorage.setItem(GUARDA, JSON.stringify(P)); } catch (e) {} }
function pone(o, ap) { const b = JSON.parse(JSON.stringify(P0)); for (const k in b) { if (o[k] === undefined) continue; b[k] = (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k])) ? Object.assign(b[k] || {}, o[k]) : o[k]; } for (const k in b) P[k] = JSON.parse(JSON.stringify(b[k])); completaP(); P.sel = null; P.colocar.what = 'ninguno'; if (P.bio.X === null) { P.bio.X = +GAL.pts.Bp.x.toFixed(2); P.bio.Z = +GAL.pts.Bp.z.toFixed(2); } telasSucio = ledSucio = monSucio = true; if (ap) apuntar(); panelSel(); recalcular(); barra(); }
function listaEsc() { const s = document.getElementById('escSel'); if (!s) return; s.innerHTML = '<option value="">Escenas…</option><option value="*0">Versión de José (28-dic)</option><option value="*1">Propuesta anterior</option>' + Object.keys(leeEsc()).map(k => '<option></option>').join(''); [...s.options].slice(3).forEach((o, i) => { o.value = o.textContent = Object.keys(leeEsc())[i]; }); }
function guardaEsc() { const n = prompt('Nombre de esta versión:', 'Versión ' + (Object.keys(leeEsc()).length + 1)); if (!n) return; const e = leeEsc(); e[n] = JSON.parse(JSON.stringify(P)); localStorage.setItem(ESC, JSON.stringify(e)); listaEsc(); }
const baja = (url, n) => { const a = document.createElement('a'); a.href = url; a.download = n; document.body.appendChild(a); a.click(); a.remove(); }, sello = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
function exporta() { baja(URL.createObjectURL(new Blob([JSON.stringify({ formato: 'uvula-montaje-1', actual: P, escenas: leeEsc() }, null, 1)], { type: 'application/json' })), 'uvula_montaje_' + sello() + '.json'); }
function importa(f0) { if (!f0) return; f0.text().then(t => { const o = JSON.parse(t); if (o.escenas) localStorage.setItem(ESC, JSON.stringify(Object.assign(leeEsc(), o.escenas))); pone(o.actual || o); listaEsc(); }).catch(() => alert('Ese archivo no es una versión del montaje.')); }
function foto() { const el = document.querySelector('a-scene'), r = el.renderer, v = [AYUDAS.visible, P.led.conos]; AYUDAS.visible = false; CUERPOS.forEach(q => q.g.children.forEach(o => { if (o.userData.ayuda) o.visible = false; })); r.render(el.object3D, el.camera); const u = r.domElement.toDataURL('image/png'); AYUDAS.visible = v[0]; CUERPOS.forEach(q => q.g.children.forEach(o => { if (o.userData.ayuda) o.visible = v[1]; })); baja(u, 'uvula_' + sello() + '.png'); return u.length; }

/* ---------- encuadre: la escena se centra en la zona que dejan libre el panel y la barra ---------- */
let fovBase = 75, encAnt = '';
function encuadra() {
  const cam = document.getElementById('cam').getObject3D('camera'), pn = document.getElementById('panel'), ba = document.getElementById('barra'); if (!cam || !ba) return;
  const W = innerWidth, H = innerHeight, pw = pn.classList.contains('cerrado') ? 0 : Math.min(pn.offsetWidth, W * 0.6), bh = Math.min(ba.offsetHeight, H * 0.5), k = [W, H, pw, bh, fovBase, P.vista].join(); if (k === encAnt) return; encAnt = k;
  let fv = fovBase; if (P.vista !== 'proyector') { const lw = Math.max(120, W - pw), lh = Math.max(120, H - bh), q = Math.tan(fovBase * D2R / 2), hz = P.vista === 'planta' ? 0.62 : 0.80, medio = Math.max(q * lh / H, hz * lh / lw); fv = Math.min(118, 2 * Math.atan(medio * H / lh) / D2R); }
  cam.fov = fv; cam.aspect = W / H; if (P.vista === 'proyector') cam.clearViewOffset(); else cam.setViewOffset(W, H, -pw / 2, bh / 2, W, H); cam.updateProjectionMatrix();
}
function avisoVideo() { const e = document.getElementById('avisoV'); if (!e) return; const t = !contVideo && !MUESTRA ? 'Cargando el video…' : !contVideo ? (P.proy.cont === 'archivo' && EST.vid > 0.3 ? 'Imagen de muestra, no es la obra.' : '') : P.proy.cont !== 'archivo' ? 'El proyector muestra un patrón de prueba.' : !P.trabajo && P.niv[P.ses.modo].vid < 0.05 ? 'En esta etapa el video está apagado: pulsa «2 · Función».' : contVideo.paused ? 'Video en pausa: pulsa ⏯.' : ''; if (e.textContent !== t) e.textContent = t; }

/* ---------- barra inferior ---------- */
function iniciaBarra() {
  const b = document.createElement('div'); b.id = 'barra'; b.innerHTML = '<span class="g"><button data-a="ingreso">1 · Ingreso</button><button data-a="funcion">2 · Función ▶</button><button data-a="salida">3 · Salida</button></span><span class="g"><button data-a="play" title="Pausar o seguir el video">⏯</button><input id="pos" type="range" min="0" max="999" step="0.1" value="0"><span id="tpo">–</span><span title="Volumen">🔊</span><input id="vol" type="range" min="0" max="1" step="0.01" value="0.8"></span><span class="g"><button data-a="recorrer">🚶 Recorrer</button><button data-a="frente">Ver video</button><button data-a="cojines">Desde cojines</button><button data-a="filtro">Filtro</button><button data-a="interior">Sala</button><button data-a="planta">Planta</button></span><span class="g solo"><button data-a="mas">⋯ Más</button></span><span class="g ext"><button data-a="bucle">Repetir</button><button data-a="realce" title="Comparar con y sin efectos">Realce</button><button data-a="trabajo">Luz de trabajo</button><button data-a="mover">Mover</button><button data-a="audio" title="Cableado, nivel y eco de la sala">Audio</button><button data-a="medidas">Medidas</button><button data-a="foto">Foto</button></span><span class="g ext"><select id="escSel"></select><button data-a="guardaEsc">Guardar versión</button><button data-a="exporta">Exportar</button><label class="bt">Importar<input id="imp" type="file" accept=".json" hidden></label></span><span id="avisoV"></span>'; document.body.appendChild(b);
  const A = { ingreso: () => sesion('ingreso', true), funcion: () => sesion('funcion', true), salida: () => sesion('salida', true), play: () => { if (!contVideo) return; contVideo.muted = false; preparaSonido(); contVideo.paused ? contVideo.play() : contVideo.pause(); }, recorrer, mas: () => b.classList.toggle('abierta'), realce: () => { P.fx.on = !P.fx.on; guarda(); }, bucle: () => { P.bucle = !P.bucle; guarda(); }, frente: () => { aplicaVista('frente'); if (P.ses.modo !== 'funcion' || P.trabajo) sesion('funcion', true); }, cojines: () => aplicaVista('cojines'), filtro: () => aplicaVista('filtro'), interior: () => aplicaVista('interior'), planta: () => { P.trabajo = true; aplicaVista('planta'); }, trabajo: () => { P.trabajo = !P.trabajo; }, mover: () => { P.mover = !P.mover; marcaSel(); }, medidas: () => { P.verMedidas = !P.verMedidas; P.contorno = P.regla = P.led.conos = P.verMedidas; monSucio = ledSucio = true; recalcular(); }, foto, guardaEsc, exporta, audio: modoAudio };
  b.addEventListener('click', e => { const a = e.target.dataset && e.target.dataset.a; if (!a) return; if (REC.on && a !== 'recorrer') REC.on = false; A[a](); barra(); e.target.blur(); });
  const s = document.getElementById('pos'); s.oninput = () => { s.dataset.uso = 1; }; s.onchange = () => { if (contVideo) contVideo.currentTime = +s.value; delete s.dataset.uso; }; const v = document.getElementById('vol'); v.oninput = () => { AUD.vol = +v.value; if (contVideo) { contVideo.muted = false; preparaSonido(); } };
  document.getElementById('escSel').onchange = e => { const k = e.target.value; if (k === '*0') pone({}); else if (k === '*1') pone(P_ANT, true); else if (k) pone(leeEsc()[k]); e.target.value = ''; }; document.getElementById('imp').onchange = e => { importa(e.target.files[0]); e.target.value = ''; }; listaEsc(); barra();
}
function barra() { document.querySelectorAll('#barra button[data-a]').forEach(b => { const a = b.dataset.a; b.classList.toggle('on', (!P.trabajo && a === P.ses.modo) || (a === 'trabajo' && P.trabajo) || (a === 'mover' && P.mover) || (a === 'bucle' && P.bucle) || (a === 'realce' && P.fx.on) || (a === 'medidas' && P.verMedidas) || (a === 'audio' && P.aud.inf) || (a === 'recorrer' && REC.on)); }); document.getElementById('huds').style.display = P.verMedidas ? 'flex' : 'none'; }
