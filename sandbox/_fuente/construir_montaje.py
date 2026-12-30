# Genera ../montaje.html a partir de ../index.html (sandbox v2, no se modifica) + modulo_montaje.js
# Uso: python construir_montaje.py
import json
from pathlib import Path
A = Path(__file__).resolve().parent
s = (A.parent / 'index.html').read_text(encoding='utf-8').replace('\r\n', '\n')
mod = (A / 'modulo_montaje.js').read_text(encoding='utf-8').replace('\r\n', '\n') + '\n' + (A / 'modulo_realce.js').read_text(encoding='utf-8').replace('\r\n', '\n') + '\n' + (A / 'modulo_contexto.js').read_text(encoding='utf-8').replace('\r\n', '\n') + '\n' + (A / 'modulo_audio.js').read_text(encoding='utf-8').replace('\r\n', '\n')

def r(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:110])
    s = s.replace(a, b)

r('<title>Úvula · sandbox · sala galeria-modelo + Epson Z8255NL</title>', '<title>Úvula · montaje editable</title>')
r('</style>', '''  #huds{bottom:96px}
  #barra{position:fixed;left:0;right:0;bottom:0;z-index:12;display:flex;flex-wrap:wrap;gap:4px 12px;justify-content:center;align-items:center;padding:7px 8px;background:rgba(12,10,16,.88);border-top:1px solid #3a2a3a}
  #barra .g{display:flex;gap:4px;align-items:center} #barra button,#barra .bt,#barra select{background:#2a2030;color:#eee;border:1px solid #5a4458;border-radius:5px;padding:5px 9px;cursor:pointer;font:12px system-ui} #barra button:hover,#barra .bt:hover{background:#46304a}
  #barra button.on{background:#b0305f;border-color:#ff8ab0;color:#fff} #pos{width:170px} #vol{width:64px} #tpo{font:11px Consolas,monospace;min-width:82px} #avisoV{color:#ffb0a0}
  #panel{padding-bottom:110px} #barra .solo{display:none} #panel{width:min(330px,78vw)}
  @media (max-width:1000px){ #barra{gap:4px 8px;padding:5px} #barra button,#barra .bt,#barra select{padding:4px 7px;font-size:11.5px} #barra .solo{display:flex} #barra .ext{display:none} #barra.abierta .ext{display:flex} #pos{width:120px} #avisoV{flex-basis:100%;text-align:center} #avisoV:empty{display:none} }
#joy{position:fixed;left:18px;bottom:104px;width:104px;height:104px;border-radius:50%;background:#ffffff18;border:1px solid #ffffff55;z-index:11;touch-action:none} #joy i{position:absolute;left:32px;top:32px;width:40px;height:40px;border-radius:50%;background:#ffffff88} .a-canvas{touch-action:none}
    .a-enter-vr,.a-enter-ar,.a-orientation-modal{display:none!important}
  #hudAudio{position:fixed;right:8px;top:8px;width:min(330px,86vw);max-height:calc(100% - 150px);overflow:auto;z-index:11;background:rgba(14,12,18,.93);border:1px solid #4a3a4c;border-radius:8px;padding:10px 12px;font:12.5px/1.4 system-ui;color:#eee;box-sizing:border-box} #hudAudio{scrollbar-width:thin;scrollbar-color:#5a4458 transparent} #hudAudio h4{margin:10px 0 2px;font-size:12px;color:#ffb8cc} #hudAudio .gde{font-size:22px;font-weight:600} #hudAudio .gr{color:#aaa;font-size:11.5px} #hudAudio .av{color:#ffb070} #hudAudio button{position:absolute;right:8px;top:6px;background:none;border:0;color:#ccc;font-size:15px;cursor:pointer} #hudAudio table{width:100%;border-collapse:collapse;font-size:11.5px;margin-top:4px} #hudAudio th,#hudAudio td{padding:2px 3px;text-align:left;vertical-align:top} #hudAudio th{color:#999;font-weight:400} #hudAudio .cb i{display:inline-block;width:10px;height:10px;border-radius:2px} #hudAudio .esc{display:flex;flex-wrap:wrap;justify-content:space-between;font-size:11px;color:#bbb} #hudAudio .esc i{flex-basis:100%;height:8px;border-radius:4px;background:linear-gradient(90deg,#1a2bf0,#10e0e8,#20e030,#f0e010,#f02010)}
  #seleccion{border:1px solid #ffd24a;border-radius:6px;padding:2px 8px;margin:4px 0}
</style>''')
r('<div id="huds">', '<div id="huds" style="display:none">')
r('ajustaPlano(pts) {', 'ajustaPlano(pts) {')

r("const LENTE = {", "const TACTIL = navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches || /[?&]movil=1/.test(location.search), MOVIL = TACTIL && /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || /[?&]movil=1/.test(location.search);\nconst LENTE = {")
r('look-controls="pointerLockEnabled: false" wasd-controls="acceleration: 35; fly: false"', 'look-controls="pointerLockEnabled: false; touchEnabled: false; magicWindowTrackingEnabled: false"')
r("const RT = { w: 2048 };", "const RT = { w: MOVIL ? 1024 : 2048 };")
r("cortinas: { NE: cNE, NO: cNO, P: cP }, pivote", "cortinas: { NE: cNE, NO: cNO, P: cP }, pivote, hojas: [hojaA, hojaB]")
# realce: sombreado común
i, j = s.index('function recibe(m) {'), s.index("m.customProgramCacheKey = () => 'sbx-proj'; return m;\n}") + len("m.customProgramCacheKey = () => 'sbx-proj'; return m;\n}")
s = s[:i] + (A / 'realce_sombreado.js').read_text(encoding='utf-8').replace('\r\n', '\n') + s[j:]
r("forEach(k => recibe(M[k]));", "forEach(k => recibe(M[k], k));")
r("flatShading: true }, o)));", "flatShading: true }, o)), 'tela');")
r("    if (sucio) pasadaProfundidad(r);\n", "    if (sucio) pasadaProfundidad(r); pasadaCamara(r);\n")
# parámetros
r("blackout: false, cortVent: true, cortPuerta: true, luz: 0.9,", "blackout: true, cortVent: true, cortPuerta: true, luz: 0.9, trabajo: false, verMedidas: false, mover: true, sel: null, msel: 0, jsel: 0, csel: 0, gente: true, rebote: 1, bucle: true, recVel: 0.75,")
r("regla: true, contorno: true, figura: false", "regla: false, contorno: false, figura: false")
r("brillo: 1.0, cont: 'cuadricula', fmt: '4:3',", "brillo: 1.0, cont: 'archivo', fmt: '16:9', enc: 'ajustar', yc: 2.15,")
r("tr: 1.8, shV: 0", "tr: 1.65, shV: 0")
r("sim: { activa: true, aire: 1.0, camCuerpo: true }", "sim: { activa: true, aire: 1.0, camCuerpo: true, viento: 0.35 }")
r("led: { conos: true }", "led: { conos: false }")
i, j = s.index("  par: [ { X: 5.2"), s.index("};\nconst P0 =")
s = s[:i] + '''  par: [], tiras: [],
  telas: [ { tela: 'gasaq', modo: 'colgar', X: 9.0, Z: 2.3, ang: 78, yTop: 3.2, ancho: 1.7, alto: 3.0, res: 10, anclN: 5, holgura: 22, tension: 3, soporte: 'varilla', ySop: 1.8, rSop: 0.04, sopW: 0.6, sopD: 0.6 } ],
  ses: { modo: 'funcion' },
  asel: 0, aud: { on: true, inf: false, cab: false, mapa: false, oir: false, v: 2, tela: 'no', telaCol: '#e8d4d0', telaLuz: 0.12, niv: 84, muros: 'pegado', techo: 'yeso', piso: 'cemento', pub: 12, trat: 0, it: [ { k: 'cajaI', X: 1.9, Z: 0.7, ang: 40, h: 1.35 }, { k: 'cajaD', X: 7.1, Z: 0.7, ang: -41, h: 1.35 }, { k: 'sub', X: 4.5, Z: 0.75, ang: 0 }, { k: 'mix', X: 1.75, Z: 6.95, ang: 67 }, { k: 'zap', X: 4.5, Z: 0.2, ang: 0 }, { k: 'enA', X: 1.0, Z: 0.12, ang: 0 }, { k: 'enP', X: 1.32, Z: 6.55, ang: 67 } ] },
  andVel: 1.4,
  ctx: { on: true, hora: 'atardecer', taller: 0.75 },
  fx: { on: true, calidad: 'alta', bruma: 0.35, piso: 0.55, cau: 0.4, cauCol: '#5ac8ff', bio: 0.9, bioCol: '#3affc8', inter: 0.75, des: 0.6, resto: 0.5, restoCol: '#3a0c22', vari: 0.7, suave: 2.0, relieve: 0.8 },
  niv: { ingreso: { mem: 1, bor: 0.9, cue: 1, vid: 0, amb: 0.035 }, funcion: { mem: 0.22, bor: 0.10, cue: 0.55, vid: 1, amb: 0.012 }, salida: { mem: 0.8, bor: 1, cue: 1, vid: 0, amb: 0.16 } },
  sup: { tipo: 'pared', X: 4.5, sep: 0.45, ancho: 4.6, alto: 2.85, y0: 0.45, org: 0.6, onda: 0.5, vel: 0.6 },
  pas: { on: true, X: 6.96, Z1: 7.76, Z2: 5.75, alto: 3.0, tela: 'terciopelo' },
  mem: [
    { X: 8.25, Z: 7.50, ang: 0, ancho: 2.5, alto: 3.1, tela: 'algodon', color: '#6a1c2c', color2: '#2a0c22', opac: 1.0, mancha: 0.8, vena: 0.5, org: 0.75, corte: 0.35, trasl: 0.30, abert: 0.06, holg: 1, retro: 0.70, pela: 0.40, mezcla: 0.35, cel: 0.35, hoyo: 0, hum: 0.55, bio: 0.35, sem: 0, res: 10, arco: true },
    { X: 8.25, Z: 6.80, ang: 4, ancho: 2.5, alto: 3.1, tela: 'lycrat', color: '#c22a5e', color2: '#5a0f3c', opac: 0.72, mancha: 0.6, vena: 0.8, org: 0.9, corte: -0.35, trasl: 0.25, abert: 0.12, holg: 1, retro: 0.75, pela: 0.15, mezcla: 0.30, cel: 0.65, hoyo: 0.06, hum: 0.8, bio: 0.7, sem: 2, res: 10, arco: true },
    { X: 8.25, Z: 6.10, ang: -4, ancho: 2.5, alto: 3.1, tela: 'gasaq', color: '#d9a0b8', color2: '#7a4aa0', opac: 0.45, mancha: 0.45, vena: 0.5, org: 0.9, corte: 0.20, trasl: 0.18, abert: 0.20, holg: 1, retro: 0.55, pela: 0, mezcla: 0.7, cel: 0.25, hoyo: 0.30, hum: 0.2, bio: 0.9, sem: 5, res: 10, arco: true }
  ],
  coj: [ [2.7,4.55,'#5a1f3c'],[3.55,4.75,'#7a3348'],[4.45,4.6,'#3a2350'],[5.35,4.8,'#8a4a3a'],[6.2,4.5,'#5a1f3c'],[3.05,3.75,'#8a4a3a'],[3.95,3.85,'#4b1730'],[4.9,3.75,'#7a3348'],[5.8,3.7,'#3a2350'],[3.5,2.95,'#3a2350'],[4.45,3.0,'#8a4a3a'],[5.35,2.9,'#5a1f3c'] ].map(([X, Z, color], i) => ({ X, Z, d: [0.78, 0.7, 0.84][i % 3], h: [0.24, 0.28, 0.22][i % 3], color })),
  cojGen: { n: 14, X: 4.45, Z: 3.75, an: 4.4, fo: 2.4, d: 0.75, paleta: '#5a1f3c #7a3348 #3a2350 #8a4a3a #4b1730' },
  cue: [
    { X: 8.75, Z: 4.55, y: 0.02, forma: 'capullo', tam: 1.1, color: '#ff4a6e', color2: '#7a18c8', telaCol: '#d8b0a8', mancha: 0.65, int: 1, reac: 'proximidad', reposo: 0.08, alc: 1.6, sens: 1.1, opaca: false },
    { X: 7.55, Z: 3.55, y: 0.02, forma: 'capullo', tam: 0.8, color: '#ff7a3a', color2: '#a01850', telaCol: '#d8b0a8', mancha: 0.65, int: 1, reac: 'proximidad', reposo: 0.08, alc: 1.5, sens: 1.1, opaca: false },
    { X: 0.95, Z: 3.9, y: 0.02, forma: 'capullo', tam: 1.0, color: '#b04aff', color2: '#2a28c0', telaCol: '#c8b0c8', mancha: 0.65, int: 1, reac: 'proximidad', reposo: 0.08, alc: 1.6, sens: 1.1, opaca: false },
    { X: 7.75, Z: 1.35, y: 0.02, forma: 'cojin', tam: 1.1, color: '#3a6aff', color2: '#7a18c8', telaCol: '#b8c0d8', mancha: 0.6, int: 0.8, reac: 'sonido', reposo: 0.10, alc: 1.5, sens: 0.9, opaca: false },
    { X: 0.75, Z: 1.75, y: 0.02, forma: 'caja', tam: 0.9, color: '#ff3a90', color2: '#3a30ff', telaCol: '#d0b8c8', mancha: 0.6, int: 0.8, reac: 'sonido', reposo: 0.10, alc: 1.5, sens: 0.9, opaca: false }
  ],
  bor: { N: false, E: true, S: true, O: true, alto: 'piso', color: '#c02a6a', color2: '#4a28d0', int: 0.9, alc: 1.1 }
''' + s[j:]
r("const P0 = JSON.parse(JSON.stringify(P));", "const P_ANT = JSON.parse(JSON.stringify(P));\nconst BASE = " + json.dumps(json.loads((A / 'version_base.json').read_text(encoding='utf-8')), ensure_ascii=False, separators=(',', ':')) + ";   /* versión de José: ver _fuente/version_base.json */\nfor (const k in BASE) if (k in P) P[k] = (BASE[k] && typeof BASE[k] === 'object' && !Array.isArray(BASE[k])) ? Object.assign(P[k] || {}, BASE[k]) : BASE[k];\nconst P0 = JSON.parse(JSON.stringify(P));")
r("const GUARDA = 'uvula-sandbox-v2'; let hayGuardado = false;", "const GUARDA = 'uvula-montaje-v2'; let hayGuardado = false;\ntry { const a = JSON.parse(localStorage.getItem(GUARDA) || 'null'); if (a && a.aud && !a.aud.v) { a.aud.v = 2; if (a.aud.muros === 'panel') a.aud.muros = 'pegado'; const s = (a.aud.it || []).find(q => q.k === 'sub'); if (s && s.X === 4.5 && s.Z === 0.55) s.Z = 0.75; localStorage.setItem(GUARDA, JSON.stringify(a)); } } catch (e) {}   /* datos de la sala confirmados el 29-dic */\ntry { const v = localStorage.getItem('uvula-montaje-v1'); if (v && !localStorage.getItem(GUARDA)) { const e = JSON.parse(localStorage.getItem('uvula-montaje-escenas') || '{}'); if (!e['Lo que tenía antes']) { e['Lo que tenía antes'] = JSON.parse(v); localStorage.setItem('uvula-montaje-escenas', JSON.stringify(e)); } } } catch (e) {}   /* no se pierde lo que cada navegador tenía a medias */")

# telas nuevas
r("  tulb:      { n: 'Tul blanco (translúcido)',        col: [236,236,240],tipo: 'gasa',    rough: 1.0, occ: false, alpha: 0.5 }\n", "  tulb:      { n: 'Tul blanco (translúcido)',        col: [236,236,240],tipo: 'gasa',    rough: 1.0, occ: false, alpha: 0.5 },\n  lycrat:    { n: 'Lycra fina translúcida (húmeda)', col: [214,150,160],tipo: 'fina',    rough: 0.28, occ: true },\n  gasaq:     { n: 'Gasa porosa (tipo quirúrgica)',   col: [232,220,214],tipo: 'gasa',    rough: 1.0, occ: false, alpha: 0.6 },\n  guata:     { n: 'Guata / algodón hilachento',      col: [228,218,206],tipo: 'pelo',    rough: 1.0, occ: true },\n  malla:     { n: 'Malla elástica con poros',        col: [170,90,110], tipo: 'fina',    rough: 0.7, occ: true, poros: true }\n")
r("saten:  { gsm: 90,  rig: .995, cor: .70, flex: .10, arr: .75 }\n", "saten:  { gsm: 90,  rig: .995, cor: .70, flex: .10, arr: .75 },\n  lycrat:     { gsm: 120, rig: .35, cor: .50, flex: .10, arr: .80 }, gasaq:  { gsm: 35,  rig: .98, cor: .45, flex: .06, arr: 1.0 },\n  guata:      { gsm: 120, rig: .97, cor: .60, flex: .40, arr: .70 }, malla:  { gsm: 160, rig: .40, cor: .45, flex: .10, arr: .60 }\n")
r("lycra: 1.0, saten: .10 };", "lycra: 1.0, saten: .10, lycrat: .8, gasaq: .15, guata: .10, malla: .7 };")

# escena: selección en andamio/biombo
r("DIN.add(and);", "and.userData.sel = { t: 'proy', i: 0 }; DIN.add(and);")
r("const gb = new T.Group(); DIN.add(gb);", "const gb = new T.Group(); gb.userData.sel = { t: 'bio', i: 0 }; DIN.add(gb);")
# proyector: encuadre y negro real
r("k = Math.min(W / sw, H / sh); contCtx.fillStyle = '#000';", "k = P.proy.enc === 'llenar' ? Math.max(W / sw, H / sh) : Math.min(W / sw, H / sh); contCtx.fillStyle = 'rgb(9,9,12)';")
r("U.uProjK.value = P.proy.brillo * (1 - 0.75 * P.luz); sucio = true;", "U.uProjK.value = P.proy.brillo * EST.vid * (1 - 0.6 * EST.amb); sucio = true;")
r("const k = P.luz / 0.9; LUCES", "const k = EST.amb / 0.9; LUCES")
# telas con física: viento y membranas
r("  // aire desplazado por quien pasa\n", "  if (P.sim.viento > 0) { const vk = P.sim.viento * h * h * 2.4 * cl.fis.arr * Math.sqrt(150 / cl.fis.gsm), tt = tMon * 0.9; for (let k = 0; k < n; k++) { if (pin[k]) continue; const i = k * 3, q = ondul(pos[i] * 1.3 + tt, pos[i+1] * 1.1 - tt * 0.6, pos[i+2] * 1.3 + tt * 0.8) * vk; pos[i] += cl.wx * q; pos[i+2] += cl.wz * q; } }\n  // aire desplazado por quien pasa\n")
r("if (cl.dormida && !cerca) return;", "if (cl.mem !== undefined) { const pers = PERS.some(q => Math.abs((q.x - cl.c.X) * cl.wx + (q.z - cl.c.Z) * cl.wz) < 0.95 && Math.abs((q.x - cl.c.X) * cl.ux + (q.z - cl.c.Z) * cl.uz) < cl.c.ancho / 2 + 0.3); cl.solo = pers ? 0 : cl.solo + dt; if (cl.solo > 1.6) { membranaLejos(cl, dt); return; } cl.quieta = false; } else if (cl.dormida && !cerca && !(P.sim.viento > 0)) return;")
r("for (let s = 0; s < nSub; s++) pasoTela(cl, h);", "const nS = Math.min(nSub, cl.mem !== undefined || !cerca ? 2 : 4), hh = Math.min(dt / nS, 1 / 70); for (let s = 0; s < nS; s++) pasoTela(cl, hh);")
r("cl.geo.computeVertexNormals(); alguien = true;", "cl.geo.computeVertexNormals(); if (cerca) alguien = true; else lento = true;")
r("  sucio = true; pintaTelasHUD(true);\n}", "  TL.forEach((cl, k) => { cl.mesh.userData.sel = cl.extras.userData.sel = { t: 'tela', i: k }; }); limpiaMembranas(); construirMembranas(); SC.updateMatrixWorld(true); aplicaEST(); marcaSel();\n  sucio = true; pintaTelasHUD(true);\n}")
r("TG.remove(cl.mesh); cl.mesh.geometry.dispose(); TG.remove(cl.extras); cl.extras.traverse(", "if (cl.mem !== undefined) return; TG.remove(cl.mesh); cl.mesh.geometry.dispose(); TG.remove(cl.extras); cl.extras.traverse(")
r("if (!TL.length) { el.innerHTML = ''; return; }", "if (!P.verMedidas || !TL.length) { el.innerHTML = ''; return; }")
r("TL.forEach((cl, k) => { const e = estadoTela(cl), c = cl.c, marco", "TL.forEach((cl, k) => { if (cl.mem !== undefined) return; const e = estadoTela(cl), c = cl.c, marco")
r("P.vista !== 'proyector' && P.vista !== 'planta') {", "P.vista !== 'proyector' && P.vista !== 'planta' && P.vista !== 'exterior') {")
r("actualizaPersonas(dt); avanzaLED(dt);", "actualizaPersonas(dt); avanzaLED(dt); avanzaMontaje(dt); avanzaSala(dt);")
r("  SC.updateMatrixWorld(true); sucio = true; pintaLedHUD();\n}", "  PARS.forEach((q, i) => { q.g.userData.sel = { t: 'par', i }; }); TIRAS.forEach((q, i) => { q.g.userData.sel = { t: 'tira', i }; });\n  SC.updateMatrixWorld(true); sucio = true; pintaLedHUD();\n}")
r("figura: 'obst', piso: 'piso'", "figura: 'obst', cojin: 'obst', luz: 'obst', audio: 'obst', membrana: 'telas', pantalla: 'N', piso: 'piso'")
r("(1.9 - (p.hAnd + p.hSobre))", "(p.yc - (p.hAnd + p.hSobre))")
r("pos: [4.8, 22, 4.45]", "pos: [4.6, 15, 4.55]")
# vistas
r("    telas:    { pos: [4.6, 1.7, 5.6], mira: [8.0, 1.5, 3.6], n: 'Hacia las telas (este)' },", "    cojines:  { pos: [P.cojGen.X + 0.1, 1.05, P.cojGen.Z + 0.9], mira: [P.sup.X, 1.5, 0], n: 'Sentado en los cojines' },\n    frente:   { pos: [P.sup.X, 1.75, 5.7], mira: [P.sup.X, 1.8, 0], n: 'Frente al video' },\n    filtro:   { pos: [7.1, 1.62, 8.52], mira: [8.6, 1.45, 7.25], n: 'En el pasillo, ante el filtro' },\n    llegada:  { pos: [-3.6, 1.55, 12.6], mira: [2.4, 1.9, 8.2], n: 'Llegada a la galería' },\n    fachada:  { pos: [-3.4, 1.5, -4.4], mira: [-0.4, 2.0, 3.0], n: 'Fachada de la galería' },\n    taller:   { pos: [2.6, 1.6, 18.6], mira: [6.6, 1.5, 9.5], n: 'Taller de pintura, hacia la corredera' },\n    salida:   { pos: [6.2, 1.6, 3.6], mira: [8.4, 1.5, 6.4], n: 'El filtro visto desde la sala' },\n    telas:    { pos: [4.6, 1.7, 5.6], mira: [8.0, 1.5, 3.6], n: 'Hacia las telas (este)' },")
r("interior: { pos: [8.9, 1.6, 8.3], mira: [3.0, 1.6, 1.0], n: 'Interior · desde el sureste' }", "interior: { pos: [7.6, 1.95, 5.5], mira: [4.0, 1.05, 1.0], n: 'Sala · desde el este' }")
r("btn('Muro N', () => aplicaVista('muroN')),", "btn('Muro N', () => aplicaVista('muroN')), btn('Filtro', () => aplicaVista('filtro')), btn('Filtro desde la sala', () => aplicaVista('salida')), btn('Sentado', () => aplicaVista('cojines')),")

# panel
r("r0 === 'tl' ? P.tiras[P.tisel] : P[r0];", "r0 === 'tl' ? P.tiras[P.tisel] : r0 === 'mc' ? P.mem[P.msel] : r0 === 'jc' ? P.coj[P.jsel] : r0 === 'cc' ? P.cue[P.csel] : r0 === 'ac' ? P.aud.it[P.asel] : P[r0];")
r("const marca = path => {", "const marca = path => { if (APARIENCIA.test(path)) { if (path === 'mc.tela') telasSucio = true; else pielSucia = true; } else if (path.startsWith('mc.')) telasSucio = true; if (/^(jc|cc|ac|aud|sup|pas|bor|led)\\./.test(path) || path === 'gente') monSucio = true; if (path === 'aud.oir' || path === 'aud.on') conectaSala(); if (/^(niv|bor)\\./.test(path)) aplicaEST();")
sel = '''const TXT = (path, lbl) => ({ t: 'color', path, lbl });
const SELITEMS = {
  mem: ['Membrana', () => [ btn('Duplicar (C)', duplicaSel), btn('Eliminar (Supr)', borraSel), sel('mc.tela', 'Tela', 'TELAS'), TXT('mc.color', 'Color de la tela'), TXT('mc.color2', 'Color de manchas y venas'),
    num('mc.opac', 'Opacidad (1 = no deja ver)', 0.05, 1, 0.05), num('mc.mancha', 'Manchas', 0, 1, 0.05), num('mc.vena', 'Venas', 0, 1, 0.05), num('mc.pela', 'Capa que se desprende', 0, 1, 0.05), num('mc.mezcla', 'Mezcla látex / fibra', 0, 1, 0.05), num('mc.cel', 'Tejido celular', 0, 1, 0.05), num('mc.hoyo', 'Agujeros', 0, 1, 0.05), num('mc.hum', 'Humedad (brillo)', 0, 1, 0.05), num('mc.bio', 'Puntos bioluminiscentes', 0, 1, 0.05), num('mc.retro', 'Luz por detrás', 0, 1.5, 0.05), num('mc.org', 'Forma orgánica (0 = recta)', 0, 1.5, 0.05),
    num('mc.corte', 'Paso: corrido del centro (m)', -0.9, 0.9, 0.05), num('mc.trasl', 'Paso: traslape de los labios (m)', 0, 0.8, 0.05), num('mc.abert', 'Paso: cuánto se entreabre (m)', 0, 0.5, 0.02), num('mc.holg', 'Holgura (%)', 0, 12, 0.5),
    num('mc.ancho', 'Ancho (m)', 0.8, 4, 0.05), num('mc.alto', 'Alto (m)', 1.5, 3.7, 0.05), num('mc.ang', 'Giro (°) — teclas Q / Z', -180, 180, 1), num('mc.X', 'X', -1, 11, 0.05), num('mc.Z', 'Z', 0.2, 9, 0.05), num('mc.sem', 'Otra variante de manchas', 0, 99, 1), chk('mc.arco', 'Mostrar el arco') ]],
  coj: ['Cojín', () => [ btn('Duplicar (C)', duplicaSel), btn('Eliminar (Supr)', borraSel), TXT('jc.color', 'Color'), num('jc.d', 'Diámetro (m)', 0.3, 2, 0.05), num('jc.h', 'Alto (m)', 0.08, 0.7, 0.02), num('jc.X', 'X', -1, 11, 0.05), num('jc.Z', 'Z', 0.2, 9, 0.05) ]],
  cue: ['Cuerpo de luz', () => [ btn('Duplicar (C)', duplicaSel), btn('Eliminar (Supr)', borraSel), sel('cc.reac', 'Reacción', [['Se enciende al acercarse', 'proximidad'], ['Reacciona al sonido', 'sonido'], ['Respira', 'respira'], ['Fijo', 'fijo']]), sel('cc.forma', 'Forma', [['Capullo', 'capullo'], ['Cojín', 'cojin'], ['Caja de tela', 'caja'], ['Colgante', 'colgante']]),
    TXT('cc.color', 'Color de la luz'), TXT('cc.color2', 'Color hacia los bordes'), TXT('cc.telaCol', 'Color de la tela'), num('cc.tam', 'Tamaño', 0.3, 3, 0.05), num('cc.int', 'Intensidad', 0, 2, 0.05), num('cc.reposo', 'Brillo en reposo', 0, 1, 0.02), num('cc.alc', 'Alcance del sensor (m)', 0.3, 4, 0.1), num('cc.sens', 'Sensibilidad al sonido', 0, 3, 0.1), num('cc.mancha', 'Manchas', 0, 1, 0.05), num('cc.y', 'Altura (m)', 0, 3, 0.05), num('cc.X', 'X', -1, 11, 0.05), num('cc.Z', 'Z', 0.2, 9, 0.05) ]],
  sup: ['Tela de proyección', () => [ nota('Se edita en «Superficie de proyección».') ]], pas: ['Telón lateral del pasaje', () => [ num('pas.X', 'X', -1, 11, 0.05), num('pas.Z1', 'Desde Z', 0.2, 9, 0.05), num('pas.Z2', 'Hasta Z', 0.2, 9, 0.05), num('pas.alto', 'Alto (m)', 1, 3.7, 0.05), sel('pas.tela', 'Tela', 'TELAS'), chk('pas.on', 'Mostrar') ]],
  proy: ['Proyector y andamio', () => [ nota('Al soltarlo se reapunta solo al centro del muro.'), num('proy.X', 'X', -2, 11, 0.05), num('proy.Z', 'Z', 0.5, 9, 0.05), num('proy.hAnd', 'Altura del andamio (m)', 0.5, 4, 0.05), num('proy.tr', 'Zoom (1,63–2,65)', 1.63, 2.65, 0.01) ]],
  aud: ['Equipo de audio', () => { const c = P.aud.it[P.asel], h = /caja/.test(c.k); return [ nota(NOMAUD[c.k]), num('ac.X', 'X', -1, 11, 0.05), num('ac.Z', 'Z', 0.1, 9, 0.05), num('ac.ang', 'Giro (°) — teclas Q / Z', -180, 180, 1) ].concat(h ? [num('ac.h', 'Altura del trípode (m)', 1.2, 2.05, 0.05), btn('Apuntar ambas a los cojines', apuntaCajas)] : []); }],
  bio: ['Biombo', () => [ num('bio.X', 'X inicio', -2, 11, 0.05), num('bio.Z', 'Z inicio', 0.5, 9, 0.05), num('bio.ang', 'Ángulo (°)', -180, 180, 1), num('bio.largo', 'Largo (m)', 0.5, 9, 0.05), num('bio.alto', 'Alto (m)', 0.5, 3.6, 0.05), sel('bio.tela', 'Tela', 'TELAS') ]],
  tela: ['Tela suelta', () => [ btn('Duplicar (C)', duplicaSel), btn('Eliminar (Supr)', borraSel), sel('tc.modo', 'Instalación', [['Colgar', 'colgar'], ['Tensar', 'tensar'], ['Apoyar', 'apoyar']]), sel('tc.tela', 'Tela', 'TELAS'), num('tc.ancho', 'Ancho (m)', 0.3, 4, 0.05), num('tc.alto', 'Alto (m)', 0.3, 4, 0.05), num('tc.yTop', 'Altura superior (m)', 0.3, 3.6, 0.05), num('tc.ang', 'Giro (°)', -180, 180, 1), num('tc.holgura', 'Pliegues (%)', 0, 50, 1) ]],
  par: ['PAR con tela plana', () => [ btn('Eliminar (Supr)', borraSel), nota('Se edita en «PAR LED con tela».') ]], tira: ['Tira LED', () => [ btn('Eliminar (Supr)', borraSel), nota('Se edita en «Tiras LED con sensor».') ]]
};
function panelSel() { const ant = document.getElementById('seleccion'); if (ant) ant.remove(); if (!ponSecc) return; const q = P.sel && SELITEMS[P.sel.t]; if (!q || !itemSel()) return; const d = ponSecc({ t: '▣ ' + q[0] + (ROOT()[P.sel.t] ? ' ' + (P.sel.i + 1) : ''), abierto: true, it: q[1]() }); d.id = 'seleccion'; const root = document.getElementById('panel'); root.insertBefore(d, root.children[2]); root.scrollTop = 0; }
let ponSecc = null;
const nivs = m => [num('niv.' + m + '.mem', 'Membranas', 0, 1.5, 0.05), num('niv.' + m + '.bor', 'Luz de borde', 0, 1.5, 0.05), num('niv.' + m + '.cue', 'Cuerpos de luz', 0, 1.5, 0.05), num('niv.' + m + '.vid', 'Video', 0, 1, 0.05), num('niv.' + m + '.amb', 'Luz general', 0, 0.9, 0.01)];
const SECC = [
  { t: '+ Agregar', abierto: true, it: [ btn('+ Membrana', () => agrega('mem', NMEM({ sem: P.mem.length * 3 }))), btn('+ Tela colgada', () => { nuevaTelaFis('colgar'); selecciona({ t: 'tela', i: P.telas.length - 1 }); }), btn('+ Tela tensada', () => { nuevaTelaFis('tensar'); selecciona({ t: 'tela', i: P.telas.length - 1 }); }), btn('+ Cojín', () => agrega('coj', { X: 4.5, Z: 5.3, d: 0.75, h: 0.25, color: '#7a3348' })), btn('+ Luz por cercanía', () => agrega('cue', NCUE({}))), btn('+ PAR con sonido', () => agrega('cue', NCUE({ reac: 'sonido', forma: 'caja', color: '#3a6aff' }))), btn('+ Colgante', () => agrega('cue', NCUE({ forma: 'colgante', reac: 'respira', y: 2.1, Z: 5.2 }))),
      nota('Clic sobre un objeto = seleccionar. Arrastrarlo = moverlo. Arrastrar el fondo = mirar. W A S D = caminar.') ] },
  { t: 'Superficie de proyección', abierto: true, it: [ sel('sup.tipo', 'Proyectar sobre', [['Pared', 'pared'], ['Tela colgada (se mueve)', 'colgada'], ['Tela tensada orgánica', 'tensada']]), num('sup.onda', 'Movimiento', 0, 2, 0.05), num('sup.vel', 'Velocidad', 0, 3, 0.05), num('sup.org', 'Relieve / pliegues', 0, 1.5, 0.05), num('sup.sep', 'Separación del muro (m)', 0.1, 2.5, 0.05), num('sup.ancho', 'Ancho (m)', 1, 8, 0.1), num('sup.alto', 'Alto (m)', 1, 3.6, 0.1), num('sup.y0', 'Borde inferior (m)', 0, 2, 0.05), num('sup.X', 'Centro X', 0, 9, 0.05), sel('proy.enc', 'Encuadre del video', [['Completo 16:9 (franjas)', 'ajustar'], ['Llenar 4:3 (recorta lados)', 'llenar']]), num('proy.yc', 'Altura del centro de la imagen (m)', 1, 3, 0.05), btn('Aplicar altura', () => apuntar()), num('rebote', 'Luz del video en la sala', 0, 2, 0.1) ] },
  { t: 'Audio de la sala', abierto: true, it: [ chk('aud.on', 'Mostrar equipos'), chk('aud.inf', 'Informe (eco, nivel, cables)'), chk('aud.cab', 'Destacar el cableado'), chk('aud.mapa', 'Mapa de cobertura en el piso'), chk('aud.oir', 'Escuchar el video como sonaría en la sala'), btn('Ver cableado en planta', () => { P.trabajo = true; P.aud.on = P.aud.inf = P.aud.cab = true; aplicaVista('planta'); monSucio = true; }), btn('Apuntar cajas a los cojines', apuntaCajas), sel('aud.tela', 'Velo de tela', [['Sin tela', 'no'], ['Cajas y sub', 'todo'], ['Solo las cajas', 'cajas'], ['Solo el sub', 'sub']]), TXT('aud.telaCol', 'Color de la tela'), num('aud.telaLuz', 'Luz dentro del velo (LED)', 0, 1, 0.05), num('aud.niv', 'Nivel de cada caja a 1 m (dB)', 60, 115, 1), num('aud.pub', 'Personas en la sala', 0, 60, 1), sel('aud.muros', 'Muros', [['Terciado con aire detrás', 'panel'], ['Terciado pegado al muro', 'pegado'], ['Vulcanita', 'yeso']]), sel('aud.techo', 'Techo', [['Vulcanita', 'yeso'], ['Terciado con aire', 'panel']]), sel('aud.piso', 'Piso', [['Losa radiante (cemento o cerámica)', 'cemento'], ['Madera sobre vigas', 'madera'], ['Alfombra', 'alfombra']]), num('aud.trat', 'Agregar cortina gruesa (m²)', 0, 80, 1), nota('Arrastra cajas, sub, mesa y enchufes: el largo de los cables se recalcula. La tela del velo va a 30 cm del equipo y abierta atrás, para que ventile.') ] },
  { t: 'Entorno: galería y taller', abierto: true, it: [ btn('Llegada', () => aplicaVista('llegada')), btn('Fachada', () => aplicaVista('fachada')), btn('Taller de pintura', () => aplicaVista('taller')), btn('Desde arriba', () => aplicaVista('exterior')), chk('ctx.on', 'Mostrar edificio y exterior'), sel('ctx.hora', 'Hora', [['Atardecer', 'atardecer'], ['Día', 'dia'], ['Noche', 'noche']]), num('ctx.taller', 'Luz del taller', 0, 1, 0.05), num('andVel', 'Velocidad al caminar (m/s)', 0.5, 3, 0.1), nota('Planta según el plano. Alturas y ventanas del taller: SUPUESTO, a partir de las fotos.') ] },
  { t: 'Realce visual', it: [ chk('fx.on', 'Activado (comparar con y sin)'), sel('fx.calidad', 'Calidad', [['Alta', 'alta'], ['Liviana (sin haz en el aire)', 'liviana']]), num('fx.bruma', 'Haz del proyector en el aire (bruma)', 0, 2, 0.05), num('fx.piso', 'Reflejo del video en el piso', 0, 1, 0.05), num('fx.cau', 'Cáusticas (luz de agua)', 0, 2, 0.05), TXT('fx.cauCol', 'Color de las cáusticas'), num('fx.bio', 'Bioluminiscencia al pasar', 0, 2, 0.05), TXT('fx.bioCol', 'Color bioluminiscente'), num('fx.inter', 'Células dentro de los cuerpos', 0, 1, 0.05), num('fx.des', 'Volumen irregular de los cuerpos', 0, 1.5, 0.05), num('fx.relieve', 'Relieve de las membranas', 0, 2, 0.05), num('fx.resto', 'Residuo en el piso', 0, 1, 0.05), TXT('fx.restoCol', 'Color del residuo'), num('fx.vari', 'Variación de tono en telas y piso', 0, 1, 0.05), num('fx.suave', 'Sombras suaves del proyector', 0, 8, 0.5) ] },
  { t: 'Luz de borde en los muros', abierto: true, it: [ chk('bor.N', 'Muro norte (el del video)'), chk('bor.E', 'Muro este'), chk('bor.S', 'Muro sur (pasillo)'), chk('bor.O', 'Muro oeste'), sel('bor.alto', 'Ubicación', [['A ras de piso', 'piso'], ['En el cielo', 'cielo'], ['Ambos', 'ambos']]), TXT('bor.color', 'Color 1'), TXT('bor.color2', 'Color 2'), num('bor.int', 'Intensidad', 0, 2, 0.05), num('bor.alc', 'Alcance en el muro (m)', 0.2, 3, 0.1) ] },
  { t: 'Cojines y público', abierto: true, it: [ chk('gente', 'Mostrar personas sentadas'), num('cojGen.n', 'Cantidad', 1, 60, 1), num('cojGen.d', 'Diámetro medio (m)', 0.4, 1.5, 0.05), num('cojGen.X', 'Zona: centro X', 0, 9, 0.1), num('cojGen.Z', 'Zona: centro Z', 0.5, 8, 0.1), num('cojGen.an', 'Zona: ancho (m)', 1, 8, 0.1), num('cojGen.fo', 'Zona: fondo (m)', 0.5, 6, 0.1), btn('Repartir de nuevo', repartirCojines) ] },
  { t: 'Viento y movimiento de telas', it: [ num('sim.viento', 'Viento (ventilador)', 0, 3, 0.05), num('sim.aire', 'Aire que arrastra quien pasa', 0, 3, 0.1), num('recVel', 'Velocidad del recorrido (m/s)', 0.3, 2, 0.05) ] },
  { t: 'Niveles · 1 Ingreso', it: nivs('ingreso') }, { t: 'Niveles · 2 Función', it: nivs('funcion') }, { t: 'Niveles · 3 Salida', it: nivs('salida') },
'''
r("const SECC = [\n", sel)
import re
a, b = s.index("  { t: 'Vista', abierto: true"), s.index("function construirPanel()")
s = s[:a] + s[a:b].replace("abierto: true, ", "") + s[b:]
r("<h1>Úvula · sandbox v2</h1><div class=\"nota\">Sala: galeria-modelo (plano). Lo marcado SUPUESTO no está confirmado.</div>", "<h1>Úvula · montaje editable</h1><div class=\"nota\">Colores, telas y posiciones son propuestas. Lo marcado SUPUESTO no está confirmado.</div>")
r("  SECC.forEach(s => {\n    const d", "  ponSecc = s => {\n    const d")
r("      d.appendChild(row);\n    });\n  });\n}", "      d.appendChild(row);\n    });\n    return d;\n  };\n  SECC.forEach(ponSecc);\n}")
r("if (it.path === 'blackout') { P.luz = inp.checked ? 0.04 : 0.9; sync(); }", "")
r("v.onloadeddata = () => { contVideo = v; v.play(); dibujaContain(v, v.videoWidth, v.videoHeight); P.proy.cont = 'archivo'; sync(); cambio(true); };", "v.onloadeddata = () => { if (contVideo) contVideo.pause(); enganchaVideo(v, 0); v.play(); sync(); cambio(true); };")
r("P.bio.tela = id; sync();", "if (P.sel && P.sel.t === 'mem') { P.mem[P.msel].tela = id; telasSucio = true; } else if (P.sel && P.sel.t === 'tela') { P.telas[P.tsel].tela = id; telasSucio = true; } else P.bio.tela = id; sync();")
r("nota('Muestras procedurales (aprox. visual). Para las TUYAS: cargar una foto de trama plana y pareja.')", "nota('Selecciona una membrana o una tela y carga aquí una foto de tu tela real: se aplica a esa pieza. Las fotos no se guardan en la versión exportada.')")
# ciclo
r("  if (ledSucio) construirLED();\n", "  if (ledSucio) construirLED();\n  if (pielSucia && TG) actualizaPiel(P.msel);\n  if (monSucio && TG) construirMontaje();\n")
r("  pintaHUD(); sync();\n}", "  if (P.verMedidas) pintaHUD(); else AYUDAS.children.filter(o => o.userData.frustum).forEach(o => AYUDAS.remove(o)); marcaSel(); sync();\n}")
r("q.get('vista') || 'interior'", "q.get('vista') || 'frente'")
r("cam.setAttribute('camera', 'fov', nombre === 'planta' ? 45 : 75); }", "fovBase = nombre === 'planta' ? 45 : 75; }")
r("cam.setAttribute('camera', 'fov', 2 * Math.atan(0.5 / (P.proy.tr * LENTE.asp)) / D2R); }", "fovBase = 2 * Math.atan(0.5 / (P.proy.tr * LENTE.asp)) / D2R; }")
r("construirPanel(); iniciaColocar();", "construirPanel(); iniciaColocar(); iniciaMover(); iniciaBarra(); if (innerWidth < 1000) document.getElementById('panel').classList.add('cerrado');")
r("if (!hayGuardado && !this.q.get('prumbo')", "preparaMovil(); construirContexto(); iniciaCaminar(); completaP(); creaHaz(); cargaPublico(); REB = new T.SpotLight(0x000000, 0, 13, Math.PI * 0.47, 0.9, 1.0); REB.position.set(4.5, 2.0, 0.2); REB.target.position.set(4.5, 1.2, 6); G.add(REB, REB.target); Object.assign(EST, P.trabajo ? {} : P.niv[P.ses.modo]);\n      if (!BASE && !this.q.get('prumbo')")
r("recalcular(); aplicaVista(this.pendienteVista); window.SBX.listo = true; return;", "P.sel = null; recalcular(); aplicaVista(this.pendienteVista); cargaMaqueta(this.q.get('t') ? +this.q.get('t') : 150); barra(); window.SBX.listo = true; return;")
r("if (contVideo && P.proy.cont === 'archivo' && !contVideo.paused) dibujaContain", "if (contVideo && P.proy.cont === 'archivo' && (cuadro++ % 2 === 0) && contVideo.readyState >= 2) dibujaContain")
r("window.SBX = { P,", "window.SBX = { acustica, resumenAudio, planCables, ambienteEn, conectaSala, SALA, recalcular, get CABLES() { return CABLES; }, get AG() { return AG; }, sucia() { monSucio = true; }, mueveConChoque, CAL, get PUB() { return PUB; }, get HAZ() { return HAZ; }, get PIELES() { return PIELES; }, EST, CUERPOS, MEMB, AUD, REC, sesion, recorrer, selecciona, foto, pone, exporta, get contVideo() { return contVideo; }, P,")
r("/* ---------- panel ---------- */", mod + "\n/* ---------- panel ---------- */")
r("exterior: { pos: [-14, 10, 22], mira: [4.8, 1.5, 4.5]", "exterior: { pos: [-13, 9, 3], mira: [3.5, 1.0, 10.5]")
r("dibujaContain(contVideo, contVideo.videoWidth, contVideo.videoHeight);", "dibujaContain(contVideo, contVideo.videoWidth, contVideo.videoHeight); else if (MUESTRA && !contVideo && P.proy.cont === 'archivo' && EST.vid > 0.01 && cuadro % 2 === 0) dibujaMuestra();")
(A.parent / 'montaje.html').write_text(s, encoding='utf-8', newline='\n')
print('ok', len(s))
