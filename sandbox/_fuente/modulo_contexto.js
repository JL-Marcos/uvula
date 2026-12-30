/* =====================================================================
   CONTEXTO v3 (28-dic-2026): Galería Réplica por fuera, taller de pintura contiguo, caminata con choque y control táctil.
   Planta: plano entregado por José (ajuste a la sala con error < 0,4 m). Fachadas: 2 fotos. Alturas y ventanas del taller: SUPUESTO.
   Se dibuja con luz ya calculada en los colores (no usa las luces de la sala): liviano y no altera la penumbra interior.
   ===================================================================== */
let CTX = null, ctxClave = '';
const HORAS = {
  dia:       { ext: [1, 1, 1], alto: 0x5f9bd6, bajo: 0xe4eef4, vent: [0.55, 0.62, 0.68], int: [0.95, 0.95, 0.93] },
  atardecer: { ext: [0.46, 0.43, 0.50], alto: 0x2f4470, bajo: 0xf0b48c, vent: [1.0, 0.60, 0.32], int: [1.0, 0.84, 0.66] },
  noche:     { ext: [0.07, 0.08, 0.13], alto: 0x03050b, bajo: 0x141a2a, vent: [0.95, 0.52, 0.26], int: [1.0, 0.80, 0.60] }
};
const TAL = { C: [4.22, 8.94], P5: [-4.28, 20.12], P4: [0.56, 25.18], P3: [8.45, 19.10], P2: [13.98, 14.77], S: [9.65, 8.94] };
const TALH = { C: 4.5, P5: 3.7, P4: 3.7, P3: 3.9, P2: 4.2, S: 4.5 };

function creaLista() { return { p: [], c: [] }; }
const SOLF = new THREE.Vector3(-0.55, 0.72, 0.42).normalize();
const somb = (x, y, z) => 0.62 + 0.38 * (x * SOLF.x + y * SOLF.y + z * SOLF.z);
function cuad(L, a, b, c, d, col, k = 1, kb = 1) { const C = new T.Color(col), P3 = [a, b, c, a, c, d], K = [kb, kb, 1, kb, 1, 1]; P3.forEach((q, i) => { L.p.push(q[0], q[1], q[2]); const s = k * K[i]; L.c.push(C.r * s, C.g * s, C.b * s); }); }
function prisma(L, pts, yb, yt, col) { const n = pts.length; const cx = pts.reduce((s, p) => s + p[0], 0) / n, cz = pts.reduce((s, p) => s + p[1], 0) / n, B = i => Array.isArray(yb) ? yb[i] : yb, A = i => Array.isArray(yt) ? yt[i] : yt;
  T.ShapeUtils.triangulateShape(pts.map(p => new T.Vector2(p[0], p[1])), []).forEach(([i, j, k]) => { const f = (Y, s) => { const C = new T.Color(col); [i, j, k].forEach(q => { L.p.push(pts[q][0], Y(q), pts[q][1]); L.c.push(C.r * s, C.g * s, C.b * s); }); }; f(A, somb(0, 1, 0)); f(B, somb(0, -1, 0)); });
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = pts[i], b = pts[j]; let nx = -(b[1] - a[1]), nz = b[0] - a[0]; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; if (nx * ((a[0] + b[0]) / 2 - cx) + nz * ((a[1] + b[1]) / 2 - cz) < 0) { nx = -nx; nz = -nz; } cuad(L, [a[0], B(i), a[1]], [b[0], B(j), b[1]], [b[0], A(j), b[1]], [a[0], A(i), a[1]], col, somb(nx, 0, nz)); } }
function caja(L, x, y, z, w, h, d, ang, col) { const c = Math.cos(ang), s = Math.sin(ang), q = (u, v) => [x + u * c + v * s, z - u * s + v * c]; prisma(L, [q(-w / 2, -d / 2), q(w / 2, -d / 2), q(w / 2, d / 2), q(-w / 2, d / 2)], y, y + h, col); }
/* tramo de muro entre a y b (coordenada u en metros). norm: hacia dónde mira. paso>0: plancha acanalada */
function tramo(a, b, fuera, off) { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L; let nx = -uz, nz = ux; if (nx * (fuera[0] - (a[0] + b[0]) / 2) + nz * (fuera[1] - (a[1] + b[1]) / 2) < 0) { nx = -nx; nz = -nz; } return { a, L, ux, uz, nx, nz, off, pt: (u, w) => [a[0] + ux * u + nx * (off + w), a[1] + uz * u + nz * (off + w)], ang: Math.atan2(-uz, ux) }; }
function plancha(L, t, u0, u1, y0, y1, col, paso = 0.2, prof = 0.035) {
  const Y = (f, u) => typeof f === 'function' ? f(u) : f, C = u => typeof col === 'function' ? col(u) : col, per = paso ? [[0, 0], [0.32, 0], [0.5, prof], [0.82, prof], [1, 0]] : null, m = [];
  if (!per) m.push([u0, 0], [u1, 0]); else for (let k = Math.floor(u0 / paso); k * paso < u1; k++) for (let i = 0; i < 4; i++) { const u = (k + per[i][0]) * paso; if (u >= u0 && u <= u1) m.push([u, per[i][1]]); }
  if (per) { if (!m.length || m[0][0] > u0) m.unshift([u0, 0]); if (m[m.length - 1][0] < u1) m.push([u1, 0]); }
  for (let i = 0; i < m.length - 1; i++) { const [ua, wa] = m[i], [ub, wb] = m[i + 1]; if (ub - ua < 1e-5) continue; const A = t.pt(ua, wa), B = t.pt(ub, wb), l = Math.hypot(ub - ua, wb - wa), du = (ub - ua) / l, dw = (wb - wa) / l, nx = t.nx * du - t.ux * dw, nz = t.nz * du - t.uz * dw; cuad(L, [A[0], Y(y0, ua), A[1]], [B[0], Y(y0, ub), B[1]], [B[0], Y(y1, ub), B[1]], [A[0], Y(y1, ua), A[1]], C((ua + ub) / 2), somb(nx, 0, nz) * (wa + wb > prof * 1.5 ? 1.04 : 0.94), Y(y0, ua) < 0.3 ? 0.8 : 1); }
}
const ROJ = 0xc0202a, CRE = 0xc9bd8c, BLA = 0xd3dad9, AMA = 0xd79a16, GRI = 0x3f4855, HOR = 0xb9b6ad, ALB = 0xeeeeec;
const FRANJAS = [ROJ, BLA, ROJ, CRE, ROJ, CRE, BLA, ROJ, CRE, ROJ, CRE, ROJ, ROJ, ROJ, ROJ, ROJ];
const franja = u => FRANJAS[clamp(Math.floor(u / 0.9), 0, 15)];

function construirContexto() {
  const E = creaLista(), I = creaLista(), V = creaLista(), R = creaLista(), S = creaLista(), p = GAL.pts, q = k => [p[k].x, p[k].z], cS = [4.8, 4.5], cT = [4.6, 16.0], A = GAL.alturas;
  const opuesto = (a, b, c) => [a[0] + b[0] - c[0], a[1] + b[1] - c[1]];           // punto al otro lado del muro respecto del centro c
  const muroG = (a, b, ha, hb, u0 = 0, u1) => { const t = tramo(a, b, opuesto(a, b, cS), 0.105), y = u => ha + (hb - ha) * u / t.L + 0.42; plancha(E, t, u0, u1 ?? t.L, 0.0, y, GRI); const e = [t.pt(-0.02, 0.05), t.pt((u1 ?? t.L) + 0.02, 0.05), t.pt((u1 ?? t.L) + 0.02, -0.16), t.pt(-0.02, -0.16)]; prisma(E, e, -0.22, 0.02, HOR); prisma(E, [t.pt(0, 0.05), t.pt(t.L, 0.05), t.pt(t.L, -0.05), t.pt(0, -0.05)], [y(0), y(t.L), y(t.L), y(0)], [y(0) + 0.05, y(t.L) + 0.05, y(t.L) + 0.05, y(0) + 0.05], 0x2c333d); return t; };
  // --- galería: tres muros grises, alero blanco sobre el vidrio y nicho de entrada ---
  const tN = muroG(q('NW'), q('TE'), A.NW, A.TE), tO = muroG(q('LT'), q('LB'), A.LT, A.LB); muroG(q('NE'), q('SE'), A.NE, A.SE);
  [['LT', 'NW', 1.0], ['TE', 'NE', 0.5]].forEach(([a, b, sal]) => { const t = tramo(q(a), q(b), opuesto(q(a), q(b), cS), 0.06); prisma(E, [t.pt(-0.05, 0), t.pt(t.L + 0.05, 0), t.pt(t.L + 0.05, sal), t.pt(-0.05, sal * 0.8)], 2.92, 3.86, ALB); const n = Math.max(2, Math.round(t.L / 0.42)); for (let i = 0; i <= n; i++) { const c = t.pt(t.L * i / n, 0.02); caja(E, c[0], 0, c[1], 0.055, 2.95, 0.07, t.ang, ALB); } const c = t.pt(t.L / 2, 0.02); caja(E, c[0], -0.22, c[1], t.L + 0.2, 0.26, 0.26, t.ang, HOR); });
  prisma(E, [q('LB'), q('Bp'), q('BR')], 2.55, 3.78, ALB);
  [['LB', 'Bp'], ['Cp', 'BR']].forEach(([a, b]) => plancha(E, tramo(q(a), q(b), opuesto(q(a), q(b), cS), 0.106), 0, Math.hypot(q(a)[0] - q(b)[0], q(a)[1] - q(b)[1]), 0, 2.55, 0xdededa, 0));
  plancha(E, tramo(q('Bp'), q('Cp'), opuesto(q('Bp'), q('Cp'), cS), 0.106), 0, 1.24, 2.3, 2.55, 0xdededa, 0);
  { const ks = ['NW', 'NE', 'SE', 'BR', 'Bp', 'LB', 'LT'], hs = [A.NW, A.NE, A.SE, A.BR, 3.36, A.LB, A.LT]; prisma(R, ks.map(q), hs.map(h => h + 0.355), hs.map(h => h + 0.40), 0x50555c); }
  // --- taller de pintura ---
  const ord = ['C', 'P5', 'P4', 'P3', 'P2', 'S'], pol = ord.map(k => TAL[k]), alt = ord.map(k => TALH[k]);
  prisma(I, pol, -0.21, -0.004, 0x8f877d); prisma(S, pol, alt.map(h => h - 0.40), alt.map(h => h - 0.36), 0xe9e7e2); prisma(R, pol, alt.map(h => h - 0.35), alt.map(h => h - 0.12), 0x5d6166);
  const lado = (a, b) => { const o = opuesto(TAL[a], TAL[b], cT); return { f: tramo(TAL[a], TAL[b], o, 0.10), d: tramo(TAL[a], TAL[b], cT, 0.10), y: (L => u => TALH[a] + (TALH[b] - TALH[a]) * u / L)(Math.hypot(TAL[a][0] - TAL[b][0], TAL[a][1] - TAL[b][1])) }; };
  const banda = (w, tramos, y0, y1) => tramos.forEach(([u0, u1]) => { const v = w.f, m = v.pt((u0 + u1) / 2, 0.05), L = u1 - u0; plancha(V, v, u0, u1, y0, y1, 0xffffff, 0); plancha(I, Object.assign({}, w.d, { pt: (u, k) => w.d.pt(u, k + 0.02) }), u0, u1, y0 - 0.05, y1 + 0.08, 0xfffaf0, 0.16, 0.03);
    [[y0 - 0.07, 0.09], [y1 - 0.02, 0.09]].forEach(([y, h]) => caja(E, m[0], y, m[1], L + 0.14, h, 0.09, v.ang, AMA)); [u0, u1].forEach(u => { const c = v.pt(u, 0.05); caja(E, c[0], y0, c[1], 0.09, y1 - y0, 0.09, v.ang, AMA); }); const n = Math.round(L / 0.62); for (let i = 1; i < n; i++) { const c = v.pt(u0 + L * i / n, 0.03); caja(E, c[0], y0, c[1], 0.05, y1 - y0, 0.05, v.ang, ALB); } const c = v.pt((u0 + u1) / 2, 0.03); caja(E, c[0], y0 + (y1 - y0) * 0.62, c[1], L, 0.045, 0.05, v.ang, ALB); });
  const remate = w => { const v = w.f, a = v.pt(0, 0.06), b = v.pt(v.L, 0.06), a2 = v.pt(0, -0.22), b2 = v.pt(v.L, -0.22); prisma(E, [a, b, b2, a2], [w.y(0), w.y(v.L), w.y(v.L), w.y(0)], [w.y(0) + 0.09, w.y(v.L) + 0.09, w.y(v.L) + 0.09, w.y(0) + 0.09], AMA); };
  const conBanda = (w, B, u0, u1, y0, y1, col) => { plancha(E, w.f, u0, u1, -0.05, y0, col); plancha(E, w.f, u0, u1, y1, w.y, col); let u = u0; B.concat([[u1, u1]]).forEach(([a, b]) => { if (a > u) plancha(E, w.f, u, a, y0, y1, col); u = b; }); banda(w, B, y0, y1); };
  const w1 = lado('C', 'P5'), G0 = 11.4, G1 = 13.85, D0 = 12.35, D1 = 13.35;       // fachada de franjas con ventanas y, al fondo, el acceso vidriado
  conBanda(w1, [[0.5, 4.3], [4.55, 8.6]], 0, G0, 0.95, 1.95, franja); plancha(E, w1.f, G0, w1.f.L, 2.75, w1.y, ROJ); plancha(E, w1.f, G1, w1.f.L, -0.05, 2.75, ROJ);
  [G0, G0 + 0.48, D0, D1, G1].forEach(u => { const c = w1.f.pt(u, -0.08); caja(E, c[0], 0, c[1], 0.07, 2.75, 0.09, w1.f.ang, ALB); }); [[2.68, G0, G1], [2.15, G0, G1], [0, G0, D0], [0, D1, G1]].forEach(([y, a, b]) => { const c = w1.f.pt((a + b) / 2, -0.08); caja(E, c[0], y, c[1], b - a, 0.07, 0.09, w1.f.ang, ALB); });
  const w2 = lado('S', 'P2'); conBanda(w2, [[0.6, 3.3], [3.8, 6.6]], 0, w2.f.L, 0.95, 1.95, franja);
  [['P2', 'P3'], ['P3', 'P4'], ['P4', 'P5']].forEach(([a, b]) => { const w = lado(a, b); plancha(E, w.f, 0, w.f.L, -0.05, w.y, CRE); plancha(I, w.d, 0, w.d.L, 0, u => w.y(u) - 0.38, 0xf1efea, 0); remate(w); }); [w1, w2].forEach(remate);
  plancha(I, w1.d, 0, G0, 0, u => w1.y(u) - 0.38, 0xf1efea, 0); plancha(I, w1.d, G0, w1.d.L, 2.75, u => w1.y(u) - 0.38, 0xf1efea, 0); plancha(I, w1.d, G1, w1.d.L, 0, 2.75, 0xf1efea, 0); plancha(I, w2.d, 0, w2.d.L, 0, u => w2.y(u) - 0.38, 0xf1efea, 0);
  // muro compartido con la galería, visto desde el taller: hueco de la corredera
  const t3 = tramo(TAL.C, TAL.S, cT, 0.106), c0 = 5.875 - 4.22, c1 = 8.09 - 4.22; plancha(I, t3, 0, c0, 0, 4.1, 0xf1efea, 0); plancha(I, t3, c1, t3.L, 0, 4.1, 0xf1efea, 0); plancha(I, t3, c0, c1, 2.3, 4.1, 0xf1efea, 0); plancha(E, tramo(TAL.C, TAL.S, cS, 0), 0, t3.L, 3.5, 4.5, CRE);
  // --- terreno ---
  const f = w1.f, zona = (u0, u1, w0, w1b, y, col) => prisma(E, [f.pt(u0, w0), f.pt(u1, w0), f.pt(u1, w1b), f.pt(u0, w1b)], y - 0.12, y, col);
  zona(0.2, 14.4, 0.05, 0.95, -0.15, 0x8b877f); zona(-1.0, 15.5, 0.95, 2.35, -0.10, 0xb3aea3); prisma(E, [q('LB'), q('Bp'), q('Cp'), q('BR'), f.pt(1.6, 2.35), f.pt(-1.6, 3.6)], -0.2, -0.06, 0xb3aea3); zona(11.6, 13.7, 0.05, 2.3, -0.09, 0xb3aea3);
  const banca = (x, z, ang) => { caja(E, x, 0.16, z, 1.9, 0.13, 0.46, ang, 0xd2cfc6); [-0.75, 0.75].forEach(k => caja(E, x + Math.cos(ang) * k, -0.2, z - Math.sin(ang) * k, 0.16, 0.37, 0.42, ang, 0xc2bfb6)); };
  [[5.2, 3.3], [9.2, 3.3]].forEach(([u, w]) => { const c = f.pt(u, w); banca(c[0], c[1], f.ang); }); { const c = tO.pt(3.6, 2.9); banca(c[0], c[1], tO.ang); }
  const rr = rnd01(77), arbol = (x, z, H, ancho) => { caja(E, x, -0.3, z, 0.35, H * 0.25, 0.35, 0.4, 0x4a3a2c); const N = 9, M2 = 11; for (let k = 0; k < N; k++) { const y0 = H * (0.10 + 0.80 * k / N), y1 = y0 + H * 0.24, R0 = ancho * (1 - k / N) * (0.85 + 0.3 * rr()), g = 0x1f3a24, a0 = rr() * 6; for (let i = 0; i < M2; i++) { const a = a0 + i / M2 * 6.283, b = a0 + (i + 1) / M2 * 6.283, r1 = R0 * (0.72 + 0.5 * rr()), pA = [x + Math.cos(a) * r1, y0 - 0.25 * rr() * H * 0.1, z + Math.sin(a) * r1], pB = [x + Math.cos(b) * R0 * 0.8, y0, z + Math.sin(b) * R0 * 0.8], C = new T.Color(g), s = somb(Math.cos(a) * 0.9, 0.35, Math.sin(a) * 0.9) * (0.75 + 0.4 * rr()); [[pA, 0.55], [pB, 0.55], [[x, y1, z], 1.25]].forEach(([v, m]) => { E.p.push(...v); E.c.push(C.r * s * m, C.g * s * m, C.b * s * m); }); } } };
  [[-13, 26, 13, 2.9], [-17, 21, 11, 2.6], [-8, 33, 14, 3.1], [1, 36, 12, 2.8], [10, 31, 15, 3.2], [19, 27, 12, 2.7], [24, 17, 14, 3.0], [21, 6, 10, 2.4], [17, -9, 13, 2.9], [27, -3, 15, 3.3], [-19, 9, 12, 2.8], [-24, -4, 14, 3.1], [-13, -17, 13, 3.0], [3, -22, 14, 3.2], [15, -24, 12, 2.8], [-27, 14, 15, 3.3]].forEach(a => arbol(...a));
  // --- mallas ---
  const g = new T.Group(), M4 = {}, malla = (L, n, extra) => { const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(L.p, 3)); b.setAttribute('color', new T.Float32BufferAttribute(L.c, 3)); const m = new T.Mesh(b, M4[n] = new T.MeshBasicMaterial(Object.assign({ vertexColors: true, side: T.DoubleSide, fog: false, toneMapped: false }, extra))); g.add(m); return m; };
  malla(E, 'ext'); malla(I, 'int'); malla(V, 'vent'); const techo = [malla(R, 'techo'), malla(S, 'cielo')];
  { const S2 = 256, cv = document.createElement('canvas'); cv.width = cv.height = S2; const x = cv.getContext('2d'), r = rnd01(9); x.fillStyle = '#5a6e35'; x.fillRect(0, 0, S2, S2); for (let i = 0; i < 5200; i++) { const h = r(); x.fillStyle = h < 0.45 ? 'rgba(44,60,26,.5)' : h < 0.85 ? 'rgba(122,140,70,.4)' : 'rgba(150,132,84,.4)'; x.fillRect(r() * S2, r() * S2, 1 + r() * 2, 2 + r() * 5); } const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(90, 90); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const m = new T.Mesh(new T.CircleGeometry(150, 40).rotateX(-Math.PI / 2), M4.pasto = new T.MeshBasicMaterial({ map: t, fog: false, toneMapped: false })); m.position.set(4.8, -0.2, 4.5); g.add(m); }
  const sky = new T.Mesh(new T.SphereGeometry(170, 24, 16), M4.sky = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, toneMapped: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() } }, vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying float h; uniform vec3 a; uniform vec3 b; void main(){ gl_FragColor = vec4(mix(b, a, pow(clamp(h*1.6+.04,0.,1.),.55)), 1.);\n #include <colorspace_fragment>\n }' })); sky.renderOrder = -5; g.add(sky);
  { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const x = cv.getContext('2d'); x.fillStyle = '#e6e8ea'; x.textAlign = 'center'; x.font = 'italic 250px "Segoe Script","Brush Script MT","Snell Roundhand",cursive'; x.fillText('réplica', 480, 270, 940); x.font = '600 130px "Segoe UI",Roboto,Helvetica,sans-serif'; x.fillText('galería', 660, 440); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; M4.letra = new T.MeshBasicMaterial({ map: t, transparent: true, fog: false, toneMapped: false });
    [[tN, 1.75, 2.72], [tO, 1.7, 2.62]].forEach(([w, u, y]) => { const m = new T.Mesh(new T.PlaneGeometry(2.5, 1.25), M4.letra), c = w.pt(u, 0.075); m.position.set(c[0], y, c[1]); m.rotation.y = Math.atan2(w.nx, w.nz); g.add(m); }); }
  M4.vid = new T.MeshBasicMaterial({ color: 0x9fb4c4, transparent: true, opacity: 0.14, depthWrite: false, side: T.DoubleSide, fog: false }); [[G0, D0], [D1, G1]].forEach(([a, b]) => { const m = new T.Mesh(new T.PlaneGeometry(b - a, 2.6), M4.vid), c = w1.f.pt((a + b) / 2, -0.08); m.position.set(c[0], 1.35, c[1]); m.rotation.y = w1.f.ang; g.add(m); });
  (GAL.hojas || []).forEach(h => { const m = new T.Mesh(new T.PlaneGeometry(1.1, 2.18), M4.hoja = M4.hoja || new T.MeshBasicMaterial({ color: 0xe4e2dc, fog: false })); m.position.set(0.553, 1.15, 0.038); m.layers.set(1); m.userData = { occ: false, ayuda: true }; h.add(m); });
  g.traverse(o => { if (o.isMesh) { o.layers.set(1); o.userData.occ = false; o.userData.ayuda = true; o.castShadow = o.receiveShadow = false; } }); SC.add(g);
  // --- choque: muros del taller, con el acceso vidriado abierto ---
  const seg = (a, b) => GAL.fijos.push([a[0], a[1], b[0], b[1]]), e = u => [TAL.C[0] + f.ux * u, TAL.C[1] + f.uz * u]; seg(TAL.C, e(D0)); seg(e(D1), TAL.P5); seg(TAL.P5, TAL.P4); seg(TAL.P4, TAL.P3); seg(TAL.P3, TAL.P2); seg(TAL.P2, TAL.S);
  let suelo = null; SC.traverse(o => { if (o.userData && o.userData.tag === 'fuera') suelo = o; }); CTX = { g, M: M4, techo, suelo };
}
function aplicaContexto() {
  if (!CTX) return; const c = P.ctx, k = [c.on, c.hora, c.taller, techoMesh.visible].join(); if (k === ctxClave) return; ctxClave = k; const h = HORAS[c.hora] || HORAS.atardecer, M4 = CTX.M; CTX.g.visible = !!c.on; if (CTX.suelo) CTX.suelo.visible = !c.on; CTX.techo.forEach(m => { m.visible = techoMesh.visible; });
  M4.ext.color.setRGB(...h.ext); M4.pasto.color.setRGB(...h.ext); M4.techo.color.setRGB(...h.ext); M4.letra.color.setRGB(...h.ext.map(v => Math.min(1, v * 1.5))); M4.vent.color.setRGB(...h.vent.map(v => v * (0.35 + 0.65 * c.taller))); [M4.int, M4.cielo].forEach(m => m.color.setRGB(...h.int.map(v => v * c.taller))); if (M4.hoja) { M4.hoja.color.setRGB(...h.int.map(v => v * c.taller * 0.8)); M4.hoja.visible = !!c.on; } M4.sky.uniforms.a.value.set(h.alto); M4.sky.uniforms.b.value.set(h.bajo);
  if (c.on && SC.background && SC.background.isColor) SC.background.set(h.bajo); if (!c.on) aplicaEST(); sucio = true;
}

/* ---------- caminata: velocidad de persona, pasos cortos y choque con lo sólido ---------- */
const TECLAS = new Set(), AND = { vx: 0, vz: 0, jx: 0, jz: 0 }, RCUERPO = 0.28;
function solidos() {
  const S = GAL.fijos.concat(...GAL.doors.map(d => d.segs())), C = []; if (P.bio.on) { const a = P.bio.ang * D2R; S.push([P.bio.X, P.bio.Z, P.bio.X + Math.cos(a) * P.bio.largo, P.bio.Z + Math.sin(a) * P.bio.largo]); } if (P.pas.on) S.push([P.pas.X, P.pas.Z1, P.pas.X, P.pas.Z2]);
  if (P.proy.andOn) { const th = -P.proy.rumbo * D2R, c = Math.cos(th), s = Math.sin(th), hx = P.proy.andAncho / 2, hz = P.proy.andProf / 2, z0 = hz - 0.2, q = [[-hx, z0 - hz], [hx, z0 - hz], [hx, z0 + hz], [-hx, z0 + hz]].map(([x, z]) => [P.proy.X + x * c + z * s, P.proy.Z - x * s + z * c]); q.forEach((a, i) => { const b = q[(i + 1) % 4]; S.push([a[0], a[1], b[0], b[1]]); }); }
  P.cue.forEach(c => { if (c.forma !== 'colgante' && c.y < 1.2) C.push([c.X, c.Z, SEMI[c.forma][0] * c.tam * 0.9]); }); if (P.aud.on) P.aud.it.forEach(c => { const R = conVelo(c) ? 0.68 : { cajaI: 0.42, cajaD: 0.42, sub: 0.3, mix: 0.38 }[c.k]; if (R) C.push([c.X, c.Z, R]); }); if (P.gente) P.coj.forEach((c, i) => { if (i % 7 !== 6) C.push([c.X, c.Z, 0.16]); }); return { S, C };
}
const cruza = (ax, az, bx, bz, s) => { const o = (px, pz, qx, qz, rx, rz) => (qx - px) * (rz - pz) - (qz - pz) * (rx - px); return o(ax, az, bx, bz, s[0], s[1]) * o(ax, az, bx, bz, s[2], s[3]) < 0 && o(s[0], s[1], s[2], s[3], ax, az) * o(s[0], s[1], s[2], s[3], bx, bz) < 0; };
function mueveConChoque(o, dx, dz) {
  const { S, C } = solidos(), n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.06));
  for (let i = 0; i < n; i++) { const x0 = o.x, z0 = o.z; let x = x0 + dx / n, z = z0 + dz / n;
    for (let it = 0; it < 4; it++) { let toca = false; for (const s of S) { const ex = s[2] - s[0], ez = s[3] - s[1], t = clamp(((x - s[0]) * ex + (z - s[1]) * ez) / (ex * ex + ez * ez || 1), 0, 1), vx = x - s[0] - ex * t, vz = z - s[1] - ez * t, d = Math.hypot(vx, vz); if (d < RCUERPO && d > 1e-6) { x += vx / d * (RCUERPO - d); z += vz / d * (RCUERPO - d); toca = true; } } for (const c of C) { const vx = x - c[0], vz = z - c[1], d = Math.hypot(vx, vz), R = c[2] + 0.2; if (d < R && d > 1e-6) { x += vx / d * (R - d); z += vz / d * (R - d); toca = true; } } if (!toca) break; }
    if (S.some(s => cruza(x0, z0, x, z, s))) return; o.x = x; o.z = z; }
}
function caminar(dt) {
  const cam = document.getElementById('cam'), o = cam.object3D.position, lc = cam.components['look-controls']; if (REC.on || !lc) { AND.vx = AND.vz = 0; return; } const k = (...c) => c.some(x => TECLAS.has(x)) ? 1 : 0; let fx = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft') + AND.jx, fz = k('KeyS', 'ArrowDown') - k('KeyW', 'ArrowUp') + AND.jz; const l = Math.hypot(fx, fz); if (l > 1) { fx /= l; fz /= l; }
  const aire = o.y > 2.3, v = aire ? 5 : k('ShiftLeft', 'ShiftRight') ? 3.2 : P.andVel, y = lc.yawObject.rotation.y, c = Math.cos(y), s = Math.sin(y), g = 1 - Math.exp(-dt / 0.09); AND.vx += ((fx * c + fz * s) * v - AND.vx) * g; AND.vz += ((-fx * s + fz * c) * v - AND.vz) * g; const dx = AND.vx * dt, dz = AND.vz * dt; if (Math.hypot(dx, dz) < 1e-5) return;
  if (aire) { o.x += dx; o.z += dz; } else { if (l > 0.1 && o.y < 1.5) o.y += (1.6 - o.y) * Math.min(1, dt * 4); mueveConChoque(o, dx, dz); }
}
function iniciaCaminar() {
  const escribe = () => /INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName) && document.activeElement.type !== 'range'; window.addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || escribe()) return; TECLAS.add(e.code); if (/^Arrow/.test(e.code)) e.preventDefault(); if (REC.on && /^(Key[WASD]|Arrow)/.test(e.code)) { REC.on = false; barra(); } }); window.addEventListener('keyup', e => TECLAS.delete(e.code)); window.addEventListener('blur', () => TECLAS.clear());
  if (!TACTIL) return; document.body.classList.add('tactil'); const j = document.createElement('div'); j.id = 'joy'; j.innerHTML = '<i></i>'; document.body.appendChild(j); const b = j.firstChild; let id = null;
  const mv = e => { const r = j.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } AND.jx = Math.abs(x) < 0.12 ? 0 : x; AND.jz = Math.abs(y) < 0.12 ? 0 : y; b.style.transform = 'translate(' + x * R * 0.6 + 'px,' + y * R * 0.6 + 'px)'; }, fin = e => { if (e.pointerId !== id) return; id = null; AND.jx = AND.jz = 0; b.style.transform = ''; };
  j.addEventListener('pointerdown', e => { id = e.pointerId; j.setPointerCapture(id); if (REC.on) { REC.on = false; barra(); } mv(e); e.preventDefault(); }); j.addEventListener('pointermove', e => { if (e.pointerId === id) mv(e); }); j.addEventListener('pointerup', fin); j.addEventListener('pointercancel', fin);
  let m = null; window.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && e.target.classList && e.target.classList.contains('a-canvas') && !m) m = { id: e.pointerId, x: e.clientX, y: e.clientY }; }); window.addEventListener('pointermove', e => { if (!m || e.pointerId !== m.id || ARR) return; const lc = document.getElementById('cam').components['look-controls']; if (!REC.on) { lc.yawObject.rotation.y += (e.clientX - m.x) * 0.0052; lc.pitchObject.rotation.x = clamp(lc.pitchObject.rotation.x + (e.clientY - m.y) * 0.0045, -1.5, 1.5); } m.x = e.clientX; m.y = e.clientY; }); ['pointerup', 'pointercancel'].forEach(n => window.addEventListener(n, e => { if (m && e.pointerId === m.id) m = null; }));
}

/* ---------- teléfono: baja la resolución sola hasta que se mueva bien ---------- */
const CAL = { t: 0, n: 0, pr: 1, fps: 0 };
function adaptaCalidad(dt) { const jy = document.getElementById('joy'), ba = document.getElementById('barra'); if (jy && ba) { const b = ba.offsetHeight + 14 + 'px'; if (jy.style.bottom !== b) jy.style.bottom = b; } if (document.hidden || dt > 0.5) return; CAL.t += dt; CAL.n++; if (CAL.t < 2.5) return; CAL.fps = CAL.n / CAL.t; CAL.t = CAL.n = 0; if (!MOVIL) return; const r = document.querySelector('a-scene').renderer; if (CAL.fps < 24 && CAL.pr > 0.5) { CAL.pr = Math.max(0.5, CAL.pr - 0.15); r.setPixelRatio(CAL.pr); encAnt = ''; } else if (CAL.fps < 20 && P.fx.on && !CAL.bajo) { CAL.bajo = true; P.fx.on = false; barra(); } }
function preparaMovil() { if (!MOVIL) return; const r = document.querySelector('a-scene').renderer; CAL.pr = Math.min(1, window.devicePixelRatio || 1); r.setPixelRatio(CAL.pr); r.shadowMap.autoUpdate = false; document.getElementById('luzSol').setAttribute('light', 'castShadow', false); P.mover = false; }

/* ---------- imagen de muestra: se proyecta cuando la página no trae el video de la obra ---------- */
let MUESTRA = null;
function dibujaMuestra() {
  if (!MUESTRA) { const c = document.createElement('canvas'); c.width = 320; c.height = 180; const r = rnd01(31); MUESTRA = { c, x: c.getContext('2d'), b: Array.from({ length: 22 }, () => [r(), r(), 0.05 + r() * 0.16, r() * 6.28, 0.25 + r() * 0.8, ['#ff2f7a', '#7a2cff', '#ff7a4a', '#2f7aff', '#c0185a'][Math.floor(r() * 5)]]) }; }
  const { c, x, b } = MUESTRA, t = tMon; x.globalCompositeOperation = 'source-over'; x.fillStyle = '#12040f'; x.fillRect(0, 0, 320, 180); x.globalCompositeOperation = 'lighter';
  b.forEach(([u, v, s, f, k, col], i) => { const X = 320 * (u + 0.09 * Math.sin(t * 0.13 * k + f)), Y = 180 * (v + 0.13 * Math.cos(t * 0.11 * k + f * 2)), R = 320 * s * (1 + 0.16 * Math.sin(t * 0.5 * k + f)), g = x.createRadialGradient(X, Y, R * 0.08, X, Y, R); g.addColorStop(0, rgba(col, 0.55)); g.addColorStop(0.18, rgba(col, 0.18)); g.addColorStop(0.80, rgba(col, 0.16)); g.addColorStop(0.93, rgba(col, 0.55)); g.addColorStop(1, rgba(col, 0)); x.fillStyle = g; x.beginPath(); x.ellipse(X, Y, R, R * (0.75 + 0.2 * Math.sin(f + t * 0.2)), f, 0, 7); x.fill(); }); dibujaContain(c, 320, 180); colReb.setRGB(0.055, 0.016, 0.045);
}
