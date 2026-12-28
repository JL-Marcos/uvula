/* =====================================================================
   REALCE v2 (28-dic-2026): piel de las membranas por capas, interior de los cuerpos de luz, haz del proyector en el aire,
   sombras de contacto, bioluminiscencia que responde al paso y público con modelos humanos (Microsoft Rocketbox, licencia MIT).
   ===================================================================== */
const PIEL = { pela: 0.25, mezcla: 0.5, cel: 0.4, hoyo: 0.1, hum: 0.5, bio: 0.6 };
const completaP = () => P.mem.forEach(c => { for (const k in PIEL) if (c[k] === undefined) c[k] = PIEL[k]; });

/* ---------- piel: color+transparencia en un mapa; relieve (R), aspereza (G) y puntos de luz (B) en otro ---------- */
function campo(S, n, r) { const L = new Float32Array((n + 1) * (n + 1)); for (let i = 0; i < L.length; i++) L[i] = r(); const F = new Float32Array(S * S); for (let y = 0; y < S; y++) { const v = y / S * n, j = v | 0, b = v - j, sb = b * b * (3 - 2 * b); for (let x = 0; x < S; x++) { const u = x / S * n, i = u | 0, a = u - i, sa = a * a * (3 - 2 * a), q = j * (n + 1) + i; F[y * S + x] = (L[q] * (1 - sa) + L[q + 1] * sa) * (1 - sb) + (L[q + n + 1] * (1 - sa) + L[q + n + 2] * sa) * sb; } } return F; }
const sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const PIELES = new Map();
function texOrganica(c, semilla) {
  const clave = JSON.stringify([c.color, c.color2, c.opac, c.mancha, c.vena, c.tela, c.pela, c.mezcla, c.cel, c.hoyo, c.hum, c.bio, semilla]); let q = PIELES.get(clave); if (q) { PIELES.delete(clave); PIELES.set(clave, q); return q; }
  const S = MOVIL ? 384 : 768, N = S * S, r = rnd01(semilla * 97 + 11), def = TELAS[c.tela] || TELAS.lino, cv = document.createElement('canvas'), cr = document.createElement('canvas'); cv.width = cv.height = cr.width = cr.height = S; const g = cv.getContext('2d', { willReadFrequently: true }), gr = cr.getContext('2d');
  let foto = null; if (def.img) { g.drawImage(def.img, 0, 0, S, S); foto = g.getImageData(0, 0, S, S).data; } const im = g.createImageData(S, S), ir = gr.createImageData(S, S), D = im.data, R = ir.data;
  const A = campo(S, 5, r), B = campo(S, 13, r), C = campo(S, 34, r), E = campo(S, 110, r), W1 = campo(S, 7, r), W2 = campo(S, 7, r), V1 = campo(S, 9, r), V2 = campo(S, 23, r), K1 = campo(S, 8, r);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }, c1 = rgb(c.color), c2 = rgb(c.color2), osc = c2.map(v => v * 0.42), crudo = c1.map((v, i) => v * 0.45 + [236, 190, 168][i] * 0.55);
  const red = n => { const px = new Float32Array(n * n), py = new Float32Array(n * n), pv = new Float32Array(n * n); for (let i = 0; i < n * n; i++) { px[i] = r(); py[i] = r(); pv[i] = r(); } return { n, px, py, pv }; }, cel = red(30), hoy = red(9), pun = red(46); let f1 = 0, f2 = 0, fv = 0;
  const worley = (G, u, v) => { const n = G.n, x = u * n, y = v * n, i0 = Math.floor(x), j0 = Math.floor(y); f1 = f2 = 9; for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) { const k = ((j + n) % n) * n + (i + n) % n, dx = i + G.px[k] - x, dy = j + G.py[k] - y, d = dx * dx + dy * dy; if (d < f1) { f2 = f1; f1 = d; fv = G.pv[k]; } else if (d < f2) f2 = d; } f1 = Math.sqrt(f1); f2 = Math.sqrt(f2); };
  const gasa = def.tipo === 'gasa', rb = def.rough, op = clamp(c.opac, 0.05, 1), tp = 1 - 0.55 * c.pela, hay = { cel: c.cel > 0.01, hoyo: c.hoyo > 0.01, bio: c.bio > 0.01 };
  for (let y = 0, k = 0; y < S; y++) for (let x = 0; x < S; x++, k++) {
    const wx = Math.min(S - 1, Math.max(0, x + (W1[k] - 0.5) * 150)) | 0, wy = Math.min(S - 1, Math.max(0, y + (W2[k] - 0.5) * 150)) | 0, w = wy * S + wx, fino = E[k];
    const base = A[w] * 0.5 + B[w] * 0.32 + C[k] * 0.18; let R0 = c1[0], G0 = c1[1], B0 = c1[2], al = op, h = 0.45 + 0.16 * (C[k] - 0.5) + 0.10 * (fino - 0.5), ro = rb;
    if (foto) { R0 = R0 * 0.35 + foto[k * 4] * 0.65; G0 = G0 * 0.35 + foto[k * 4 + 1] * 0.65; B0 = B0 * 0.35 + foto[k * 4 + 2] * 0.65; }
    const mix = (q2, t) => { R0 += (q2[0] - R0) * t; G0 += (q2[1] - G0) * t; B0 += (q2[2] - B0) * t; };
    mix(osc, 0.55 * c.mancha * (1 - base)); 
    // mezcla de materiales: látex liso <-> fibra (guata / gasa) según una máscara de ruido
    const mz = c.mezcla * sst(0.44, 0.60, B[k] * 0.6 + A[k] * 0.4); if (mz > 0) { const fib = Math.abs(Math.sin((x * 0.5 + W1[k] * 190) * 0.55 + y * 0.09) * 0.6 + (fino - 0.5) * 1.3); mix(crudo, mz * 0.42 * (0.5 + fib)); ro += (0.97 - ro) * mz; h += mz * 0.22 * (fib - 0.4); al *= 1 - mz * 0.30 * (1 - fib); }
    const m1 = c.mancha * sst(0.54, 0.62, base), m2 = c.mancha * sst(0.10, 0.0, Math.abs(base - 0.55)) * 0.7; if (m1 > 0) mix(c2, 0.62 * m1); if (m2 > 0) mix(osc, m2); al += (1 - al) * 0.35 * m1;
    if (hay.cel) { worley(cel, wx / S, wy / S); const bo = sst(0.16, 0.02, f2 - f1) * c.cel, nu = sst(0.24, 0.14, f1) * c.cel; mix(osc, bo * 0.45); mix(c2, nu * 0.55); h += bo * 0.16 + nu * 0.10; al += (1 - al) * bo * 0.35; }
    const v1 = 1 - Math.abs(2 * V1[w] - 1), v2 = 1 - Math.abs(2 * V2[w] - 1), ve = Math.max(sst(0.90, 0.985, v1), 0.6 * sst(0.92, 0.99, v2)) * c.vena; if (ve > 0) { mix(osc, ve * 0.72); h += ve * 0.30; al += (1 - al) * ve * 0.6; }
    // capa que se desprende: borde levantado y, debajo, tejido crudo
    if (c.pela > 0.01) { const p = K1[k] * 0.60 + B[k] * 0.25 + C[k] * 0.11 + fino * 0.04, de = sst(tp - 0.003, tp + 0.004, p); if (p > tp - 0.05) { const lab = sst(tp - 0.05, tp - 0.002, p) * (1 - de), som = de * sst(tp + 0.055, tp, p), mus = 0.5 + 0.5 * Math.sin(x * 0.05 + W1[k] * 26 + y * 0.31 + W2[k] * 34); mix(crudo, de * (0.34 + 0.08 * mus + 0.16 * B[w])); mix(c2, de * 0.34 * (1 - B[w])); mix(osc, som * 0.75); mix(crudo, lab * 0.40); h += lab * 0.36 - de * (0.24 - 0.05 * mus); ro += (0.45 - ro) * de; al *= 1 - 0.14 * de; al += (1 - al) * 0.5 * lab; } }
    ro *= 1 - 0.62 * c.hum * (1 - mz * 0.7);
    if (gasa) al *= (x % 3 === 0 || y % 3 === 0) ? 1 : 0.66; if (def.poros) { const a = x % 12 - 6, b = y % 12 - 6; if (a * a + b * b < 13) al *= 0.12; }
    if (hay.hoyo) { worley(hoy, wx / S, wy / S); const rad = fv < c.hoyo * 0.9 + 0.08 ? (0.16 + 0.30 * c.hoyo) * (0.6 + fv * 6 % 1 * 0.6) : 0; if (rad > 0) { if (f1 < rad * 0.93) al = 0; else if (f1 < rad * 1.45) { const e = 1 - Math.max(0, f1 - rad) / (rad * 0.45); al *= sst(rad * 0.93, rad * 1.05, f1); mix(osc, 0.6 * e); h += 0.30 * e; if (f1 > rad * 1.05) al += (1 - al) * 0.8 * e * sst(rad * 1.05, rad * 1.12, f1); } } }
    let bi = 0; if (hay.bio && al > 0 && A[k] > 0.38) { worley(pun, x / S, y / S); if (fv > 0.45) { const rr = 0.07 + 0.13 * (fv - 0.45); bi = sst(rr, rr * 0.25, f1) + 0.22 * sst(rr * 3.2, rr, f1); bi *= sst(0.38, 0.66, A[k]) * c.bio; } }
    const i4 = k * 4; D[i4] = R0; D[i4 + 1] = G0; D[i4 + 2] = B0; D[i4 + 3] = al * 255; R[i4] = clamp(h, 0, 1) * 255; R[i4 + 1] = clamp(ro, 0.06, 1) * 255; R[i4 + 2] = clamp(bi, 0, 1) * 255; R[i4 + 3] = 255;
  }
  g.putImageData(im, 0, 0); gr.putImageData(ir, 0, 0); const t = o => { const x = new T.CanvasTexture(o); x.wrapS = x.wrapT = T.MirroredRepeatWrapping; x.anisotropy = 4; return x; }; q = { map: t(cv), rel: t(cr) }; q.map.colorSpace = T.SRGBColorSpace; PIELES.set(clave, q);
  if (PIELES.size > 14) { const [k0, v0] = PIELES.entries().next().value; if (!MEMB.some(m => m.mat.map === v0.map)) { v0.map.dispose(); v0.rel.dispose(); PIELES.delete(k0); } } return q;
}
function matMembrana(c, tx, solido) {
  const o = { map: tx.map, bumpMap: tx.rel, bumpScale: 1, roughnessMap: tx.rel, roughness: 1, side: T.DoubleSide, transparent: !solido, emissive: 0xffffff, emissiveMap: tx.map, emissiveIntensity: 0 };
  const m = c.hum > 0.05 && !MOVIL ? new T.MeshPhysicalMaterial(Object.assign(o, { clearcoat: 0.9 * c.hum, clearcoatRoughness: 0.42 - 0.25 * c.hum })) : new T.MeshStandardMaterial(o); recibe(m, 'memb'); if (!solido || c.hoyo > 0.01) { m.alphaTest = 0.02; } if (!solido) m.depthWrite = false; return m;
}

/* Cambiar solo el aspecto no recalcula la física. */
let pielSucia = false; const APARIENCIA = /^mc\.(color|color2|opac|mancha|vena|pela|mezcla|cel|hoyo|hum|bio|sem|tela)$/;
function actualizaPiel(i) {
  pielSucia = false; const m = MEMB[i], c = P.mem[i]; if (!m || !c) return; const def = TELAS[c.tela] || TELAS.lino, solido = c.opac > 0.93 && def.tipo !== 'gasa' && !def.poros, mat = matMembrana(c, texOrganica(c, i + 1 + c.sem), solido);
  m.cls.forEach(cl => { cl.mesh.material = mat; cl.mesh.castShadow = cl.mesh.userData.occ = solido; cl.mesh.layers.set(solido ? 0 : 1); }); m.mat.dispose(); m.mat = mat; m.luz.color.set(mezclaHex(c.color, c.color2, 0.3)); aplicaEST();
}

/* ---------- cuerpos de luz: superficie que respira y células a distinta profundidad en su interior ---------- */
const RVS = GLSL_RUIDO + 'varying vec3 vN; varying vec3 vV; varying vec3 vL; varying vec3 vDir; uniform float uT; uniform float uDes; uniform float uSem; uniform float uH; void main(){ float d = n3(position*9./uH*.8+uSem)*.6+n3(position*21./uH*.8+uSem)*.4-.5; vec3 p = position+normalize(position*vec3(1.,.6,1.)+vec3(0.,1e-4,0.))*uH*uDes*(.09*d+.012*sin(uT*.9+uSem)); vL = p; vDir = p-(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz; vec4 mv = modelViewMatrix*vec4(p,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }';
const RFS = GLSL_RUIDO + `varying vec3 vN; varying vec3 vV; varying vec3 vL; varying vec3 vDir; uniform vec3 uC; uniform vec3 uC2; uniform vec3 uTC; uniform float uI; uniform float uAmb; uniform float uFill; uniform float uH; uniform float uMan; uniform float uSem; uniform float uBase; uniform float uT; uniform float uInt; uniform float uDes;
 void main(){ vec3 N = normalize(vN); if (uDes > .01) { vec3 q = vL*16./uH; float a = n3(q+uSem); N = normalize(N+uDes*.35*(vec3(n3(q+uSem+vec3(.35,0,0)), n3(q+uSem+vec3(0,.35,0)), n3(q+uSem+vec3(0,0,.35)))-a)); }
  float nv = abs(dot(N, normalize(vV))); vec3 q = vec3(vL.x*7., vL.y*4., vL.z*7.)+uSem; float n = n3(q)*.6+n3(q*2.7)*.4, vena = smoothstep(.055, 0., abs(n3(q*.8+7.)-.5));
  float hN = clamp((vL.y-uBase)/uH, 0., 1.), lleno = smoothstep(uFill+.10, uFill-.10, hN), man = mix(1., smoothstep(.25,.72,n), uMan)*(1.-.55*vena*uMan);
  vec3 c = mix(uC2, uC, clamp(nv*1.15-.1+.25*(n-.5), 0., 1.)); vec3 e = c*uI*(.16+.84*lleno)*(.18+1.25*pow(nv,1.7))*man;
  if (uInt > .01) { vec3 dir = normalize(vDir), acc = vec3(0.), l = normalize(vec3(.4,.8,.3)); float tr = 1.;
    for (int i=1;i<=6;i++){ float fi = float(i); vec3 pi = (vL+dir*uH*.06*fi)*(6.2+.7*fi)/uH+uSem*1.7+fi*13.1+vec3(0.,-uT*.045*(.5+.12*fi),0.), id = floor(pi), f = fract(pi)-.5; vec3 o = vec3(h31(id+3.1),h31(id+17.7),h31(id+41.3))-.5; float v = h31(id+71.9), d = length(f-o*.42), ra = .13+.15*h31(id+5.5);
      float cu = smoothstep(ra,ra*.75,d)*step(.42,v), bo = cu*smoothstep(ra*.55,ra*.95,d), nu = cu*smoothstep(ra*.45,ra*.10,d), pu = .75+.25*sin(uT*(.8+v)+v*40.);
      acc += tr*pu*(mix(uC2,uC,v)*(cu*.30+bo*.85)+mix(uC,vec3(1.,.92,.84),.55)*nu*1.5); tr *= .80*(1.-.35*cu); }
    float vel = .55+.45*n; e = mix(e, e*.42+acc*uI*(.35+.65*lleno)*(.25+.75*nv)*1.15+mix(uC2,uC,nv)*uI*vel*.20*(.4+.6*lleno)+uC*uI*.30*pow(1.-nv,2.5), uInt); }
  float hilo = .94+.06*sin(vL.y*900.)*sin((vL.x+vL.z)*900.); vec3 base = uTC*uAmb*(.35+.65*nv)*mix(1.,.55+.45*n,uMan); gl_FragColor = vec4((e+base)*hilo, 1.);
  #include <colorspace_fragment>
 }`;

/* ---------- haz del proyector: dispersión en el aire recorriendo el volumen iluminado, con las sombras de quien pasa ---------- */
let HAZ = null, rtc = null;
function creaHaz() {
  rtc = new T.WebGLRenderTarget(640, 360, { depthBuffer: true }); rtc.depthTexture = new T.DepthTexture(640, 360);
  const u = { uCamD: { value: rtc.depthTexture }, uInv: { value: new T.Matrix4() }, uRes: { value: new T.Vector2(1, 1) }, uBruma: { value: 0 } }; ['uProjVP', 'uProjTex', 'uProjDepth', 'uProjPos', 'uProjK', 'uT'].forEach(k => { u[k] = U[k]; });
  const m = new T.ShaderMaterial({ side: T.BackSide, depthTest: false, depthWrite: false, transparent: true, blending: T.AdditiveBlending, toneMapped: false, uniforms: u, vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: GLSL_RUIDO + `varying vec3 vW; uniform sampler2D uCamD, uProjTex, uProjDepth; uniform mat4 uInv, uProjVP; uniform vec2 uRes; uniform vec3 uProjPos; uniform float uBruma, uProjK, uT;
    #define CORTE(FA,FB) { float A_ = FA, B_ = FB; if (abs(B_) < 1e-6) { if (A_ < 0.) discard; } else { float t_ = -A_/B_; if (B_ > 0.) t0 = max(t0, t_); else t1 = min(t1, t_); } }
    void main(){ vec3 ro = cameraPosition, rd = normalize(vW-ro); vec2 s = gl_FragCoord.xy/uRes; vec4 q = uInv*vec4(vec3(s, texture2D(uCamD, s).x)*2.-1., 1.); float t0 = .05, t1 = min(length(vW-ro), length(q.xyz/q.w-ro)); vec4 a = uProjVP*vec4(ro,1.), b = uProjVP*vec4(rd,0.);
      CORTE(a.w+a.x, b.w+b.x) CORTE(a.w-a.x, b.w-b.x) CORTE(a.w+a.y, b.w+b.y) CORTE(a.w-a.y, b.w-b.y) CORTE(a.w-.30, b.w)
      if (t1 <= t0) discard; float dt = (t1-t0)/12., j = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715)))); vec3 c = vec3(0.);
      for (int i=0;i<12;i++){ float t = t0+dt*(float(i)+j); vec4 k = a+b*t; vec3 nd = k.xyz/k.w; vec2 u = nd.xy*.5+.5; if (nd.z*.5+.5-.0004 > texture2D(uProjDepth, u).x) continue; vec3 p = ro+rd*t; float mu = dot(rd, normalize(uProjPos-p)), fase = .35+.9*pow(max(mu,0.),6.); c += textureLod(uProjTex, u, 3.).rgb*(fase*(.45+1.1*n3(p*1.5+vec3(uT*.10,-uT*.05,uT*.07)))/(.9+.35*k.w*k.w)); }
      gl_FragColor = vec4(c*dt*uBruma*uProjK*.55, 1.);
      #include <colorspace_fragment>
    }` });
  HAZ = new T.Mesh(new T.BoxGeometry(10.8, 4.6, 9.6), m); HAZ.position.set(4.45, 2.0, 4.6); HAZ.layers.set(1); HAZ.renderOrder = 30; HAZ.frustumCulled = false; HAZ.userData.occ = false; HAZ.userData.ayuda = true; G.add(HAZ);
}
function pasadaCamara(r) {
  if (!HAZ || !HAZ.visible) return; const cam = document.getElementById('cam').getObject3D('camera'); cam.updateMatrixWorld(true); const u = HAZ.material.uniforms; r.getDrawingBufferSize(u.uRes.value); u.uInv.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse);
  const L = cam.layers.mask, a = { rt: r.getRenderTarget(), ov: SC.overrideMaterial, bg: SC.background, fog: SC.fog, sh: r.shadowMap.autoUpdate, mw: cam.matrixWorldAutoUpdate }; cam.layers.set(0); SC.overrideMaterial = depthMat; SC.background = null; SC.fog = null; r.shadowMap.autoUpdate = false; r.setRenderTarget(rtc); r.clear(); r.render(SC, cam);
  r.setRenderTarget(a.rt); SC.overrideMaterial = a.ov; SC.background = a.bg; SC.fog = a.fog; r.shadowMap.autoUpdate = a.sh; cam.layers.mask = L;
}

/* ---------- público ---------- */
let PUB = null; const GENTE = ['F07', 'M09', 'F05', 'M13', 'F13'];
function cargaPublico() {
  new T.GLTFLoader().load('media/publico.glb', g => { const mc = {}, H = {}; g.scene.updateMatrixWorld(true); g.scene.children.slice().forEach(o => { o.traverse(m => { if (!m.isMesh) return; const v = m.material, pelo = /opacity/.test(v.name); m.material = mc[v.name] || (mc[v.name] = recibe(new T.MeshStandardMaterial({ map: v.map, roughness: pelo ? 1 : 0.88, metalness: 0, color: pelo ? 0x8a8078 : 0xffffff, alphaTest: pelo ? 0.3 : 0, side: pelo ? T.DoubleSide : T.FrontSide }), 'gente')); m.userData = { tag: 'figura', occ: !pelo }; m.castShadow = !pelo; m.receiveShadow = true; if (pelo) m.layers.set(1); }); H[o.name] = o; }); PUB = H; if (FIG && H.M09_D) { FIG.clear(); FIG.add(H.M09_D.clone()); FIG.children[0].rotation.y = Math.PI; } monSucio = true; if (TG) recalcular(); }, undefined, e => console.warn('publico.glb', e));
}
function personaReal(c, i) {
  const libre = !P.coj.some((o, k) => k !== i && Math.abs(o.X - c.X) < 0.6 && c.Z - o.Z > 0.2 && c.Z - o.Z < 1.5), pose = libre && i % 2 === 0 ? 'C' : 'ABABBA'[(i * 5 + 1) % 6], o = PUB[GENTE[(i * 2 + (i / 5 | 0)) % 5] + '_' + pose]; if (!o) return null;
  const g = o.clone(), r = rnd01(i * 13 + 5); g.userData.persona = true; g.position.set(c.X, Math.max(0.13, c.h * 0.62), c.Z + (pose === 'C' ? 0.06 : 0)); g.rotation.y = Math.atan2(P.sup.X - c.X, -c.Z) + (r() - 0.5) * 0.35; g.scale.setScalar(0.94 + r() * 0.09); return g;
}

/* ---------- valores por cuadro ---------- */
const ESTELA = []; let estT = 0, figPrev = null;
function sombrasContacto() { let n = 0; const S = U.uSom.value, H = U.uSomH.value, pon = (x, z, r, k, h) => { if (n >= NSOM) return; S[n].set(x, z, r, k); H[n++] = h; }; P.coj.forEach((c, i) => pon(c.X, c.Z, c.d / 2, 0.72, P.gente && i % 7 !== 6 ? 1.05 : c.h)); let d = 0; CUERPOS.forEach(q => { const c = q.c; if (c.forma === 'colgante' || c.y > 0.3) return; const r = SEMI[c.forma][0] * c.tam; pon(c.X, c.Z, r, 0.55, 0.9 * c.tam); if (d < NDEC) U.uDec.value[d++].set(c.X, c.Z, r * 2.1, 1); }); if (P.figura && FIG) pon(FIG.position.x, FIG.position.z, 0.24, 0.6, 1.7); U.uNS.value = n; U.uND.value = d; }
function avanzaRealce(dt) {
  const f0 = P.fx, on = f0.on ? 1 : 0, alta = f0.calidad !== 'liviana' && !MOVIL; U.uT.value = tMon; U.uVar.value = on * f0.vari; U.uSuave.value = on * f0.suave; U.uPiso.value = on * f0.piso; U.uPZ.value = P.sup.tipo === 'pared' ? MURO_N : MURO_N + P.sup.sep; U.uSomK.value = on; U.uDecK.value = on * f0.resto; U.uDecC.value.set(f0.restoCol);
  U.uCau.value = on * f0.cau * (EST.bor * 0.55 + EST.mem * 0.10) * (1 - EST.amb); U.uCauC.value.set(f0.cauCol); U.uBio.value = on * f0.bio * (0.35 + 0.65 * Math.min(1, EST.mem)); U.uBioC.value.set(f0.bioCol); sombrasContacto();
  MEMB.forEach(m => { m.mat.bumpScale = on * f0.relieve * 7; }); CUERPOS.forEach(q => { const u = q.mat.uniforms; u.uT.value = tMon; u.uInt.value = on * f0.inter; u.uDes.value = on * f0.des; });
  estT += dt; ESTELA.forEach(e => { e.w -= dt / 4.5; }); while (ESTELA.length && ESTELA[ESTELA.length - 1].w <= 0) ESTELA.pop();
  PERS.forEach(p => { const u = ESTELA.find(e => e.k === !!p.cam); if (estT > 0.3 && (!u || Math.hypot(u.x - p.x, u.z - p.z) > 0.22)) { ESTELA.unshift({ k: !!p.cam, x: p.x, z: p.z, y: Math.min(1.35, p.h * 0.75), w: 1 }); estT = 0; } }); if (ESTELA.length > 4) ESTELA.length = 4;
  const V = U.uPer.value; V.forEach(v => v.set(0, -99, 0, 0)); PERS.slice(0, 2).forEach((p, i) => V[i].set(p.x, Math.min(1.35, p.h * 0.75), p.z, 0.55)); ESTELA.forEach((e, i) => { if (i + 2 < NPER) V[i + 2].set(e.x, e.y, e.z, Math.max(0, e.w)); });
  if (CG) { const o = document.getElementById('cam').object3D.position; CG.children.forEach(g => { if (!g.userData.persona) return; const v = Math.hypot(g.position.x - o.x, g.position.z - o.z) > 0.75 || o.y > 2.2; if (g.visible !== v) { g.visible = v; sucio = true; } }); }
  if (P.figura && FIG && FIG.children[0]) { if (figPrev) { const dx = FIG.position.x - figPrev[0], dz = FIG.position.z - figPrev[1]; if (Math.hypot(dx, dz) > 1e-4) FIG.rotation.y = Math.atan2(dx, dz) - FIG.children[0].rotation.y; } figPrev = [FIG.position.x, FIG.position.z]; }
  if (HAZ) { const b = on * (alta ? 1 : 0) * f0.bruma * (P.trabajo ? 0 : 1); HAZ.visible = b > 0.005 && U.uProjK.value > 0.02; HAZ.material.uniforms.uBruma.value = b; }
}
