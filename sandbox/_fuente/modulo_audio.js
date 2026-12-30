/* ==================== AUDIO: 2 FBT X-PRO 112A + 1 X-SUB 115SA, cableado y acústica de la sala ====================
   Fichas FBT: X-PRO 112A 369x640x370 mm, 17,6 kg, 124/129 dB, 80x50 grados, 500 W, cable 5 m.
               X-SUB 115SA 455x586x570 mm, 30 kg, 42-120 Hz, 600 W, salidas XLR con filtro pasa altos.
   Absorción:  tabla de sengpielaudio.com, octavas 125 a 4000 Hz. Lo demás marcado SUPUESTO. */
const BANDAS = [125, 250, 500, 1000, 2000, 4000];
const ABS = {
  panel:    [0.28, 0.22, 0.17, 0.09, 0.10, 0.11],   // terciado 10 mm con aire detrás
  pegado:   [0.04, 0.04, 0.07, 0.06, 0.06, 0.07],   // madera pegada a muro macizo (parquet sobre hormigón)
  yeso:     [0.29, 0.10, 0.05, 0.04, 0.07, 0.09],   // yeso-cartón (vulcanita) de 12 mm sobre estructura
  cemento:  [0.01, 0.01, 0.015, 0.02, 0.02, 0.02],
  madera:   [0.15, 0.11, 0.10, 0.07, 0.06, 0.07],
  alfombra: [0.02, 0.06, 0.14, 0.37, 0.60, 0.65],
  vidrio:   [0.35, 0.25, 0.18, 0.12, 0.07, 0.04],
  telaFina: [0.03, 0.04, 0.11, 0.17, 0.24, 0.35],
  telaGruesa: [0.14, 0.35, 0.55, 0.72, 0.70, 0.65],
  persona:  [0.25, 0.35, 0.42, 0.46, 0.50, 0.50],   // m2 por adulto
  cojin:    [0.05, 0.10, 0.20, 0.30, 0.35, 0.35],   // m2 por cojín vacío: SUPUESTO
  aire4m:   [0.0004, 0.001, 0.0018, 0.0043, 0.0091, 0.0274]   // 4m, 20 grados y 50 % de humedad
};
const DI = [2, 4, 6, 8, 10, 10.6];                  // directividad de la caja por banda: SUPUESTO desde 80x50
const OIDO = 0.95;                                  // altura del oído sentado en cojín
const COLCAB = { senal: 0x35c8ff, filtro: 0x5aff8c, corriente: 0xff9a3a, hdmi: 0xd08cff };
const NOMAUD = { cajaI: 'Caja izquierda · X-PRO 112A', cajaD: 'Caja derecha · X-PRO 112A', sub: 'Subwoofer · X-SUB 115SA', mix: 'Mesa: mixer y reproductor', zap: 'Alargador múltiple del audio', enA: 'Enchufe para el audio', enP: 'Enchufe para proyector y mixer' };
let AG = null, AGIT = [], MAPA = null, CABLES = [];
const audIt = k => P.aud.it.find(q => q.k === k);

/* ---------- acústica ---------- */
function contornoSala() { const p = GAL.pts; return ['NW', 'TE', 'NE', 'SE', 'BR', 'Bp', 'LB', 'LT'].map(k => [p[k].x, p[k].z, k]); }
function enSala(x, z) { const c = contornoSala(); let d = false; for (let i = 0, j = c.length - 1; i < c.length; j = i++) if ((c[i][1] > z) !== (c[j][1] > z) && x < (c[j][0] - c[i][0]) * (z - c[i][1]) / (c[j][1] - c[i][1]) + c[i][0]) d = !d; return d; }
function geoSala() {
  const c = contornoSala(); let a = 0, cx = 0, cz = 0, muros = 0, vid = 0;
  c.forEach((p, i) => { const q = c[(i + 1) % c.length], k = p[0] * q[1] - q[0] * p[1]; a += k; cx += (p[0] + q[0]) * k; cz += (p[1] + q[1]) * k;
    const s = Math.hypot(q[0] - p[0], q[1] - p[1]) * (ceilY(p[0], p[1]) + ceilY(q[0], q[1])) / 2; if ((p[2] === 'TE' && q[2] === 'NE') || (p[2] === 'LT' && q[2] === 'NW')) vid += s; else muros += s; });
  a /= 2; cx /= 6 * a; cz /= 6 * a; a = Math.abs(a); return { piso: a, muros, vid, V: a * ceilY(cx, cz) };
}
function acustica(o = {}) {
  const q = Object.assign({}, P.aud, o), g = geoSala(), gruesa = t => t === 'terciopelo' || t === 'guata'; let fina = 0, gorda = +q.trat || 0;
  P.mem.forEach(m => fina += m.ancho * m.alto); P.telas.forEach(t => gruesa(t.tela) ? gorda += t.ancho * t.alto : fina += t.ancho * t.alto);
  if (P.bio.on) gruesa(P.bio.tela) ? gorda += P.bio.largo * P.bio.alto : fina += P.bio.largo * P.bio.alto; if (P.pas.on) { const s = Math.abs(P.pas.Z1 - P.pas.Z2) * P.pas.alto; gruesa(P.pas.tela) ? gorda += s : fina += s; }
  const nC = P.coj.length, nP = Math.min(+q.pub || 0, 80), vac = Math.max(0, nC - nP), S = 2 * g.piso + g.muros + g.vid;
  const T60 = [], R = [], A = []; BANDAS.forEach((f, b) => {
    const sup = g.muros * ABS[q.muros][b] + g.piso * (ABS[q.techo][b] + ABS[q.piso][b]) + g.vid * (P.blackout ? ABS.telaFina[b] : ABS.vidrio[b]) + fina * ABS.telaFina[b] + gorda * ABS.telaGruesa[b] + nP * ABS.persona[b] + vac * ABS.cojin[b];
    const am = Math.min(0.9, sup / S); T60.push(0.161 * g.V / (-S * Math.log(1 - am) + ABS.aire4m[b] * g.V)); R.push(sup / (1 - am)); A.push(sup); });
  return { g, T60, R, A, medio: (T60[2] + T60[3]) / 2 };
}
function cajasAud() { return ['cajaI', 'cajaD'].map(audIt).filter(Boolean).map(c => ({ c, x: c.X, z: c.Z, y: c.h + 0.45 })); }
function ambienteEn(x, z, ac, y = OIDO) {          // energía en 1 kHz: directo, reverberado y claridad C50
  let D = 0, V = 0; const det = [];
  cajasAud().forEach(k => { const dx = x - k.x, dz = z - k.z, r = Math.max(0.5, Math.hypot(dx, dz, y - k.y)), a = Math.atan2(dx, dz) - k.c.ang * D2R, th = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) / D2R, ph = Math.abs(Math.atan2(y - k.y, Math.hypot(dx, dz))) / D2R;
    const at = Math.min(18, 6 * (th / 40) ** 2 + 6 * (ph / 25) ** 2), d = 10 ** ((P.aud.niv - 20 * Math.log10(r) - at) / 10); D += d; det.push({ d, r, a }); V += 10 ** ((P.aud.niv + 11 - DI[3] + 10 * Math.log10(4 / ac.R[3])) / 10); });
  const t = Math.exp(-13.8 * 0.05 / ac.T60[3]); return { D, V, det, L: 10 * Math.log10(D + V + 1e-9), C50: 10 * Math.log10((D + V * (1 - t) + 1e-9) / (V * t + 1e-9)) };
}
function resumenAudio() {
  const ac = acustica(), alto = acustica({ muros: 'pegado' }), bajo = acustica({ muros: 'panel' }), p = P.coj.map(c => ambienteEn(c.X, c.Z, ac)), L = p.map(q => q.L), m = L.reduce((a, b) => a + b, 0) / (L.length || 1), C = p.reduce((a, b) => a + b.C50, 0) / (p.length || 1);
  return { ac, rango: [bajo.medio, alto.medio].sort((a, b) => a - b), Lm: m, Lmin: Math.min(...L), Lmax: Math.max(...L), C50: C };
}

/* ---------- cableado: por el borde de los muros, evitando las puertas si hay otro camino ---------- */
function bordeSala(d) {
  const c = contornoSala().filter(p => p[2] !== 'TE'), n = c.length; let a = 0; c.forEach((p, i) => { const q = c[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; }); const s = a > 0 ? 1 : -1;
  return c.map((p, i) => { const o = c[(i + n - 1) % n], q = c[(i + 1) % n], u = (x, y) => { const l = Math.hypot(y[0] - x[0], y[1] - x[1]); return [(y[0] - x[0]) / l, (y[1] - x[1]) / l]; }, e = u(o, p), f = u(p, q), n1 = [-s * e[1], s * e[0]], n2 = [-s * f[1], s * f[0]], k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]); return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k, p[2]]; });
}
function rutaPiso(a, b, carril) {
  if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.5) return { pts: [a, b], puerta: false };
  const c = bordeSala(0.17 + carril * 0.028), n = c.length, pr = p => { let m = null; c.forEach((q, i) => { const r = c[(i + 1) % n], ex = r[0] - q[0], ez = r[1] - q[1], t = clamp(((p[0] - q[0]) * ex + (p[1] - q[1]) * ez) / (ex * ex + ez * ez), 0, 1), x = q[0] + ex * t, z = q[1] + ez * t, d = Math.hypot(p[0] - x, p[1] - z); if (!m || d < m.d) m = { d, i, t, x, z }; }); return m; }, A = pr(a), B = pr(b);
  const corr = (i, t) => c[i][2] === 'SE' && t > 0.28 && t < 0.70, ent = i => c[i][2] === 'BR';
  const camino = dir => { const pts = [[A.x, A.z]]; let puerta = false, i = A.i; const marca = (k, t0, t1) => { if (ent(k)) puerta = true; if (c[k][2] === 'SE' && Math.min(t0, t1) < 0.70 && Math.max(t0, t1) > 0.28) puerta = true; };
    if (A.i === B.i && (dir > 0 ? B.t >= A.t : B.t <= A.t)) marca(i, A.t, B.t); else { marca(i, A.t, dir > 0 ? 1 : 0); for (let k = 0; k < n; k++) { const v = dir > 0 ? (i + 1) % n : i; pts.push([c[v][0], c[v][1]]); i = (i + dir + n) % n; if (i === B.i) { marca(i, dir > 0 ? 0 : 1, B.t); break; } marca(i, 0, 1); } }
    pts.push([B.x, B.z]); const L = pts.reduce((s, q, k) => k ? s + Math.hypot(q[0] - pts[k - 1][0], q[1] - pts[k - 1][1]) : 0, 0); return { pts, puerta, L }; };
  const u = camino(1), v = camino(-1), w = u.L + (u.puerta ? 100 : 0) <= v.L + (v.puerta ? 100 : 0) ? u : v; return { pts: [a, ...w.pts, b], puerta: w.puerta };
}
const LARGOS = [1, 2, 3, 5, 6, 10, 15, 20, 25, 30, 40], comercial = L => LARGOS.find(x => x >= L - 0.2) || Math.ceil(L);
function planCables() {
  const I = audIt('cajaI'), D = audIt('cajaD'), S = audIt('sub'), M = audIt('mix'), Z = audIt('zap'), eA = audIt('enA'), eP = audIt('enP'), atras = (c, d, lado = 0) => [c.X - Math.sin(c.ang * D2R) * d + Math.cos(c.ang * D2R) * lado, c.Z - Math.cos(c.ang * D2R) * d - Math.sin(c.ang * D2R) * lado], p2 = c => [c.X, c.Z];
  const L = [], pon = (n, tipo, cant, a, ya, b, yb, carril, nota, propio) => { const r = rutaPiso(a, b, carril); let l = ya + yb; r.pts.forEach((q, i) => { if (i) l += Math.hypot(q[0] - r.pts[i - 1][0], q[1] - r.pts[i - 1][1]); }); const con = propio ? l * 1.05 : l * 1.1 + 0.3; L.push({ n, tipo, cant, a, ya, b, yb, pts: r.pts, puerta: r.puerta, real: l, con, com: comercial(con), nota, propio }); };
  pon('Mixer L y R → sub (IN)', 'senal', 2, atras(M, 0.2), 0.75, atras(S, 0.29, 0.1), 0.35, 0, 'XLR macho en el sub; del lado del mixer, XLR hembra o plug 6,3 TRS según sus salidas');
  pon('Sub (HP FILT OUT) → caja izquierda', 'filtro', 1, atras(S, 0.29, -0.05), 0.4, atras(I, 0.19), I.h + 0.3, 2, 'XLR hembra a XLR macho');
  pon('Sub (HP FILT OUT) → caja derecha', 'filtro', 1, atras(S, 0.29, 0.05), 0.4, atras(D, 0.19), D.h + 0.3, 2, 'XLR hembra a XLR macho');
  pon('Corriente caja izquierda', 'corriente', 1, atras(I, 0.19, 0.08), I.h + 0.15, p2(Z), 0.03, 4, '', 5); pon('Corriente caja derecha', 'corriente', 1, atras(D, 0.19, 0.08), D.h + 0.15, p2(Z), 0.03, 4, '', 5); pon('Corriente sub', 'corriente', 1, atras(S, 0.29, -0.15), 0.2, p2(Z), 0.03, 4, '', 3);
  pon('Alargador del audio → enchufe', 'corriente', 1, p2(Z), 0.03, p2(eA), 0.3, 5, 'Conductores de 1,5 mm² con tierra, sin otros equipos'); pon('Mixer y reproductor → enchufe', 'corriente', 1, atras(M, 0.2, 0.15), 0.75, p2(eP), 0.3, 5, 'Alargador múltiple con tierra');
  const pr = P.proy; if (pr.andOn) pon('Reproductor → proyector', 'hdmi', 1, atras(M, -0.1, -0.2), 0.75, [pr.X, pr.Z + 0.6], pr.hAnd + 0.1, 6, 'HDMI. Sube amarrado a una pata del andamio');
  return L;
}

/* ---------- objetos ---------- */
const MAUD = { negro: std(0x17181b, { roughness: 0.62, flatShading: false }), rejilla: std(0x0c0d0f, { roughness: 0.42, metalness: 0.55, flatShading: false }), cono: std(0x202226, { roughness: 0.9, flatShading: false }), tubo: std(0x24262a, { roughness: 0.35, metalness: 0.7, flatShading: false }), mesa: std(0x3a3532, { roughness: 0.7 }), perilla: std(0xc9ccd2, { roughness: 0.5, flatShading: false }), enchufe: std(0xe8e6e0, { roughness: 0.6 }) };
const barra3 = (g, a, b, r, mat = MAUD.tubo) => { const u = new T.Vector3(...a), v = new T.Vector3(...b), m = mesh(new T.CylinderGeometry(r, r, u.distanceTo(v), 10), mat, 'audio'); m.position.copy(u).add(v).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().sub(u).normalize()); g.add(m); };
const disco3 = (g, r, x, y, z, mat, h = 0.012) => { const m = mesh(new T.CylinderGeometry(r, r, h, 28).rotateX(Math.PI / 2), mat, 'audio'); m.position.set(x, y, z); g.add(m); };
/* Velo de tela: a 30 cm o más del equipo (manuales FBT), abierto atrás y arriba para que salga el calor */
const RFSV = RFS.replace('*hilo, 1.)', '*hilo, uOp)').replace('uniform float uDes;', 'uniform float uDes; uniform float uOp;');
const VELOS = [], conVelo = q => (/^(todo|cajas)$/.test(P.aud.tela) && /caja/.test(q.k)) || (/^(todo|sub)$/.test(P.aud.tela) && q.k === 'sub');
function ponVelo(q, g, i) {
  const caja = q.k !== 'sub', alto = caja ? q.h + 0.8 : 0.98, nu = 96, nv = 40, ab = 122 * D2R, pos = [], idx = [], sem = i * 3.3 + 1;
  for (let b = 0; b <= nv; b++) for (let a = 0; a <= nu; a++) { const v = b / nv, u = a / nu * 2 - 1, an = u * ab, r0 = caja ? 0.56 + 0.16 * Math.pow(1 - v, 2.2) : 0.68 + 0.06 * Math.pow(1 - v, 2), pl = 1 + (0.02 + 0.035 * (1 - v)) * Math.cos(an * 13 + 1.3 * Math.sin(v * 3 + sem)) + 0.03 * ondul(an * 2 + sem, v * 3, 0.4), y = v * (alto + 0.05 * ondul(an * 1.6 + sem, 0.7, 0.2) - 0.10 * u * u); pos.push(Math.sin(an) * r0 * pl, y + 0.01, Math.cos(an) * r0 * pl); if (a < nu && b < nv) { const k = b * (nu + 1) + a; idx.push(k, k + 1, k + nu + 2, k, k + nu + 2, k + nu + 1); } }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); const c = P.cue[0] || { color: '#ff5a7a', color2: '#7a18c8', mancha: 0.5 };
  const mat = new T.ShaderMaterial({ vertexShader: RVS, fragmentShader: RFSV, side: T.DoubleSide, transparent: true, depthWrite: false, toneMapped: false, uniforms: { uC: { value: new T.Color(c.color) }, uC2: { value: new T.Color(c.color2) }, uTC: { value: new T.Color(P.aud.telaCol) }, uT: { value: 0 }, uInt: { value: 0 }, uDes: { value: 0 }, uI: { value: 0 }, uAmb: { value: 0.05 }, uFill: { value: 2 }, uH: { value: alto }, uBase: { value: 0 }, uMan: { value: c.mancha }, uSem: { value: sem }, uOp: { value: 0.9 } } });
  const m = mesh(geo, mat, 'audio'); m.userData.propio = true; g.add(m); VELOS.push(mat);
}
function avanzaVelos() { const f = P.fx; VELOS.forEach(m => { const u = m.uniforms; u.uT.value = tMon; u.uInt.value = f.on ? f.inter : 0; u.uI.value = P.aud.telaLuz * EST.cue * 0.8; u.uAmb.value = 0.006 + EST.amb * 0.85; }); }
function modeloAudio(q, i) {
  const g = new T.Group(); g.position.set(q.X, 0, q.Z); g.rotation.y = (q.ang || 0) * D2R; g.userData.sel = { t: 'aud', i };
  if (q.k === 'cajaI' || q.k === 'cajaD') {
    const s = new T.Shape(); s.moveTo(-0.1845, 0.185); s.lineTo(0.1845, 0.185); s.lineTo(0.125, -0.185); s.lineTo(-0.125, -0.185); s.closePath();
    const c = mesh(new T.ExtrudeGeometry(s, { depth: 0.61, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 2 }).rotateX(Math.PI / 2).translate(0, 0.625, 0), MAUD.negro, 'audio'); c.position.y = q.h; g.add(c);
    g.add(box(0.335, 0.57, 0.012, MAUD.rejilla, 'audio', 0, q.h + 0.32, 0.2)); disco3(g, 0.145, 0, q.h + 0.2, 0.2, MAUD.cono, 0.018); g.add(box(0.25, 0.15, 0.02, MAUD.cono, 'audio', 0, q.h + 0.48, 0.2));
    barra3(g, [0, 0.12, 0], [0, q.h + 0.02, 0], 0.0175); barra3(g, [0, 0.4, 0], [0, 1.05, 0], 0.022);
    for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3 + Math.PI / 3, x = Math.sin(a), z = Math.cos(a); barra3(g, [x * 0.03, 0.82, z * 0.03], [x * 0.60, 0.02, z * 0.60], 0.0125); barra3(g, [x * 0.03, 0.2, z * 0.03], [x * 0.33, 0.4, z * 0.33], 0.009); }
  } else if (q.k === 'sub') { g.add(box(0.455, 0.56, 0.57, MAUD.negro, 'audio', 0, 0.306, 0)); g.add(box(0.41, 0.5, 0.012, MAUD.rejilla, 'audio', 0, 0.31, 0.288)); disco3(g, 0.185, 0, 0.31, 0.29, MAUD.cono, 0.014); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, z]) => barra3(g, [x * 0.18, 0, z * 0.23], [x * 0.18, 0.03, z * 0.23], 0.02)); }
  else if (q.k === 'mix') {
    g.add(box(0.8, 0.025, 0.45, MAUD.mesa, 'audio', 0, 0.735, 0)); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, z]) => barra3(g, [x * 0.37, 0, z * 0.19], [x * 0.37, 0.72, z * 0.19], 0.013));
    const m = box(0.26, 0.05, 0.22, MAUD.negro, 'audio', 0.18, 0.785, 0); m.rotation.x = 0.1; g.add(m); for (let a = 0; a < 5; a++) for (let b = 0; b < 4; b++) { const p = mesh(new T.CylinderGeometry(0.007, 0.008, 0.016, 8), MAUD.perilla, 'audio'); p.position.set(0.08 + a * 0.048, 0.818 - (b * 0.045 - 0.07) * 0.1, b * 0.045 - 0.07); g.add(p); }
    g.add(box(0.22, 0.04, 0.17, MAUD.negro, 'audio', -0.2, 0.768, 0));
  } else if (q.k === 'zap') g.add(box(0.3, 0.045, 0.06, MAUD.enchufe, 'audio', 0, 0.024, 0)); else g.add(box(0.12, 0.08, 0.03, MAUD.enchufe, 'audio', 0, 0.3, 0));
  AG.add(g); AGIT[i] = g;
}
const suaviza = p => { let q = p; for (let k = 0; k < 2; k++) { const r = [q[0]]; for (let i = 0; i < q.length - 1; i++) { const a = q[i], b = q[i + 1], l = a.distanceTo(b), t = Math.min(0.25, 0.06 / Math.max(l, 0.01)); r.push(a.clone().lerp(b, t), a.clone().lerp(b, 1 - t)); } r.push(q[q.length - 1]); q = r; } return q; };
function letrero(t, col) { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 256; c.height = 64; x.font = 'bold 34px system-ui'; const w = Math.min(250, x.measureText(t).width + 24); x.fillStyle = 'rgba(8,8,12,.85)'; x.fillRect(128 - w / 2, 6, w, 52); x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 128, 33); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: tx, depthTest: false, transparent: true })); const e = P.vista === 'planta' ? 1.7 : 0.8; s.scale.set(e, e / 4, 1); s.renderOrder = 12; s.userData.ayuda = true; s.layers.set(1); return s; }
function construirAudio() {
  if (AG) { G.remove(AG); AG.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.userData.propio) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } }); }
  AG = new T.Group(); G.add(AG); AGIT = []; VELOS.length = 0; CABLES = []; MAPA = null; if (!P.aud.on) { pintaAudio(); return; }
  P.aud.it.forEach((q, i) => { modeloAudio(q, i); if (conVelo(q)) ponVelo(q, AGIT[i], i); }); CABLES = planCables();
  CABLES.forEach((c, i) => { const y = 0.012, v = [new T.Vector3(c.a[0], Math.max(y, c.ya), c.a[1]), new T.Vector3(c.a[0], y, c.a[1]), ...c.pts.slice(1, -1).map(p => new T.Vector3(p[0], y, p[1])), new T.Vector3(c.b[0], y, c.b[1]), new T.Vector3(c.b[0], Math.max(y, c.yb), c.b[1])].filter((p, k, L) => !k || p.distanceTo(L[k - 1]) > 0.02); if (v.length < 2) return;
    const q = suaviza(v), cur = new T.CurvePath(); for (let k = 1; k < q.length; k++) cur.add(new T.LineCurve3(q[k - 1], q[k])); const vis = P.aud.cab, m = mesh(new T.TubeGeometry(cur, Math.min(400, Math.ceil(c.real / 0.06) + 24), vis ? 0.011 : 0.0045, 6), vis ? new T.MeshBasicMaterial({ color: COLCAB[c.tipo] }) : MAUD.negro, 'cable', false); if (vis) { m.userData.propio = true; } m.userData.ayuda = true; AG.add(m);
    if (vis && c.com >= 3 && !c.propio) { const k = letrero((c.cant > 1 ? c.cant + '× ' : '') + c.com + ' m', '#' + COLCAB[c.tipo].toString(16).padStart(6, '0')), p = cur.getPointAt(0.5); k.position.set(p.x, 0.25 + (i % 3) * 0.16, p.z); AG.add(k); } });
  construirMapa(); SC.updateMatrixWorld(true); pintaAudio(); sucio = true;
}
const colorNivel = d => { const c = new T.Color(), t = clamp((d + 9) / 15, 0, 1); return c.setHSL(0.66 * (1 - t), 0.95, 0.5); };
function construirMapa() {
  if (!P.aud.mapa) return; const ac = acustica(), dir = (x, z) => 10 * Math.log10(ambienteEn(x, z, ac).D + 1e-9), ref = P.coj.reduce((a, c) => a + dir(c.X, c.Z), 0) / (P.coj.length || 1), pas = 0.25, pos = [], col = []; const v = {}; const L = (i, j) => { const k = i + ',' + j; return v[k] || (v[k] = colorNivel(dir(i * pas - 1, j * pas) - ref)); };
  for (let i = 0; i < 44; i++) for (let j = 0; j < 37; j++) { const x = i * pas - 1, z = j * pas; if (!enSala(x + pas / 2, z + pas / 2)) continue; [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]].forEach(([a, b]) => { pos.push(x + a * pas, 0.02, z + b * pas); const c = L(i + a, j + b); col.push(c.r, c.g, c.b); }); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); MAPA = mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false, side: T.DoubleSide }), 'mapa', false); MAPA.userData.propio = MAPA.userData.ayuda = true; AG.add(MAPA);
}

/* ---------- informe ---------- */
const coma = (v, d = 1) => v.toFixed(d).replace('.', ',');
function pintaAudio() {
  let e = document.getElementById('hudAudio'); if (!e) { e = document.createElement('div'); e.id = 'hudAudio'; document.body.appendChild(e); } e.style.display = P.aud.on && P.aud.inf ? 'block' : 'none'; if (!P.aud.on || !P.aud.inf) return;
  const r = resumenAudio(), t = r.ac.T60, g = r.ac.g, W = 1600, WP = 1050, m = r.ac.medio, jui = m < 0.8 ? 'seca: clara' : m < 1.3 ? 'viva: la música respira, la voz se entiende' : m < 1.9 ? 'reverberante: envuelve, pero la voz pierde claridad' : 'muy reverberante: la voz cuesta entenderla';
  const cl = r.C50 > 3 ? 'buena' : r.C50 > 0 ? 'aceptable' : 'baja';
  e.innerHTML = '<b>Audio de la sala</b> <span class="gr">estimación, no medición</span><button data-x>✕</button>' +
    '<h4>Eco (reverberación)</h4><div class="gde">' + coma(m) + ' s</div><div>Sala ' + jui + '.</div><div class="gr">' + ({ panel: 'Terciado con aire detrás', pegado: 'Terciado pegado al muro', yeso: 'Muros de vulcanita' })[P.aud.muros] + '. ' + Math.round(g.V) + ' m³, ' + P.aud.pub + ' personas.</div>' +
    '<table><tr>' + BANDAS.map(f => '<th>' + (f < 1000 ? f : f / 1000 + 'k') + '</th>').join('') + '</tr><tr>' + t.map(v => '<td>' + coma(v) + '</td>').join('') + '</tr></table>' +
    '<h4>Nivel en los cojines</h4><div class="gde">' + Math.round(r.Lm) + ' dB</div><div>' + (r.Lmax - r.Lmin < 1.5 ? 'Casi igual en todos los cojines.' : 'De ' + Math.round(r.Lmin) + ' a ' + Math.round(r.Lmax) + ' dB entre un cojín y otro.') + ' Claridad ' + cl + '.</div>' + (r.Lm > 85 ? '<div class="av">Sobre 85 dB: alto para una función con público sentado.</div>' : '') +
    (P.aud.mapa ? '<div class="esc"><i></i><span>−9 dB</span><span>mapa: sonido directo de las cajas</span><span>+6 dB</span></div>' : '') +
    '<h4>Cables</h4><table class="cb">' + CABLES.map(c => '<tr><td><i style="background:#' + COLCAB[c.tipo].toString(16).padStart(6, '0') + '"></i></td><td>' + c.n + (c.puerta ? ' <span class="av">cruza una puerta</span>' : '') + '</td><td>' + (c.propio ? (c.con <= c.propio ? 'alcanza el propio (' + c.propio + ' m)' : '<span class="av">' + coma(c.con) + ' m: no alcanza el propio (' + c.propio + ' m)</span>') : (c.cant > 1 ? c.cant + ' × ' : '') + '<b>' + c.com + ' m</b>') + '</td></tr>').join('') + '</table>' +
    '<h4>Electricidad</h4><div>Audio hasta ' + W + ' W + proyector ' + WP + ' W = ' + (W + WP) + ' W (' + coma((W + WP) / 220) + ' A a 220 V).</div><div class="av">Supera un circuito de 10 A: audio y proyector en circuitos distintos.</div>';
  e.querySelector('[data-x]').onclick = () => { P.aud.inf = false; pintaAudio(); barra(); cambio(true); };
}
function modoAudio() { const v = !(P.aud.inf && P.aud.cab); P.aud.inf = P.aud.cab = v; if (v) P.aud.on = true; monSucio = true; recalcular(); }
function apuntaCajas() { const n = P.coj.length || 1, x = P.coj.reduce((a, c) => a + c.X, 0) / n, z = P.coj.reduce((a, c) => a + c.Z, 0) / n; cajasAud().forEach(k => { k.c.ang = Math.round(Math.atan2(x - k.x, z - k.z) / D2R); }); monSucio = true; }

/* ---------- escuchar la sala: cada caja con su distancia y el eco calculado ---------- */
const SALA = { cab: [], conv: null, hum: null, clave: '', t: 0, seco: null, nodo: null };
function conectaSala() { if (!AUD.an) return; try { AUD.an.disconnect(); } catch (e) {} SALA.cab = []; if (!P.aud.on || !P.aud.oir) { AUD.an.connect(AUD.ctx.destination); return; }
  const c = AUD.ctx; cajasAud().forEach(() => { const g = c.createGain(), d = c.createDelay(0.2), p = c.createStereoPanner(); g.gain.value = 0; AUD.an.connect(d); d.connect(p); p.connect(g); g.connect(c.destination); SALA.cab.push({ g, d, p }); }); SALA.hum = c.createGain(); SALA.hum.gain.value = 0; SALA.conv = c.createConvolver(); SALA.conv.normalize = false; AUD.an.connect(SALA.conv); SALA.conv.connect(SALA.hum); SALA.hum.connect(c.destination); SALA.clave = ''; SALA.t = 1; }
async function respuestaSala(T60) {
  const sr = AUD.ctx.sampleRate, dur = Math.min(4, Math.max(...T60) * 1.1), n = Math.ceil(sr * dur), oc = new OfflineAudioContext(2, n, sr), ru = oc.createBuffer(2, n, sr); for (let k = 0; k < 2; k++) { const d = ru.getChannelData(k); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
  BANDAS.forEach((f, b) => { const s = oc.createBufferSource(), q = oc.createBiquadFilter(), g = oc.createGain(); s.buffer = ru; q.type = b === 0 ? 'lowpass' : b === 5 ? 'highpass' : 'bandpass'; q.frequency.value = b === 0 ? 177 : b === 5 ? 2828 : f; q.Q.value = b === 0 || b === 5 ? 0.7 : 1.41; g.gain.setValueAtTime(1 / Math.sqrt(f / 125), 0); g.gain.setTargetAtTime(0, 0.004, T60[b] / 6.91); s.connect(q); q.connect(g); g.connect(oc.destination); s.start(); });
  const r = await oc.startRendering(); for (let k = 0; k < 2; k++) { const d = r.getChannelData(k); let e = 0; for (let i = 0; i < n; i++) e += d[i] * d[i]; const m = 1 / Math.sqrt(e || 1); for (let i = 0; i < n; i++) d[i] *= m; } return r;
}
function avanzaSala(dt) {
  avanzaVelos();
  if (!SALA.cab.length || !AUD.ctx) return; SALA.t += dt; if (SALA.t < 0.12) return; SALA.t = 0; const ac = acustica(), cl = ac.T60.map(v => v.toFixed(2)).join();
  if (cl !== SALA.clave) { SALA.clave = cl; const cv = SALA.conv; respuestaSala(ac.T60).then(r => { if (cv === SALA.conv) cv.buffer = r; }).catch(e => console.warn('eco', e)); }
  const cam = document.getElementById('cam'), o = cam.object3D.position, y = cam.components['look-controls'] ? cam.components['look-controls'].yawObject.rotation.y : 0, q = ambienteEn(o.x, o.z, ac, clamp(o.y, 0.6, 2)), ref = 10 ** (resumenAudio().Lm / 10), dentro = enSala(o.x, o.z) ? 1 : 0.12, n = AUD.ctx.currentTime;
  SALA.cab.forEach((k, i) => { const d = q.det[i]; if (!d) return; const c = cajasAud()[i], dx = c.x - o.x, dz = c.z - o.z, l = Math.hypot(dx, dz) || 1; k.g.gain.setTargetAtTime(Math.min(1, 0.6 * dentro * Math.sqrt(d.d / ref)), n, 0.08); k.d.delayTime.setTargetAtTime(Math.min(0.19, d.r / 343), n, 0.15); k.p.pan.setTargetAtTime(clamp((dx * Math.cos(y) - dz * Math.sin(y)) / l * 0.8, -1, 1), n, 0.08); });
  SALA.hum.gain.setTargetAtTime(Math.min(1, 0.6 * dentro * Math.sqrt(q.V / ref)), n, 0.08);
}
