/* ---------- REALCE (v2): sombreado común de toda la sala. k = tipo de superficie ---------- */
const NSOM = 24, NDEC = 8, NPER = 6, v4s = n => Array.from({ length: n }, () => new THREE.Vector4());
Object.assign(U, { uT: { value: 0 }, uVar: { value: 0 }, uSuave: { value: 0 }, uPiso: { value: 0 }, uPZ: { value: 0.1 }, uCau: { value: 0 }, uCauC: { value: new THREE.Color(0x6ad0ff) }, uBio: { value: 0 }, uBioC: { value: new THREE.Color(0x4affd0) },
  uSom: { value: v4s(NSOM) }, uSomH: { value: new Float32Array(NSOM) }, uNS: { value: 0 }, uSomK: { value: 0 }, uDec: { value: v4s(NDEC) }, uND: { value: 0 }, uDecK: { value: 0 }, uDecC: { value: new THREE.Color(0x3a0c22) }, uPer: { value: v4s(NPER) } });
const GLSL_RUIDO = `
float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float h31(vec3 p){ p = fract(p*.1031); p += dot(p, p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float n3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fb2(vec2 p){ return .5*n2(p)+.3*n2(p*2.1+7.)+.2*n2(p*4.3+3.); }
`;
const GLSL_COMUN = GLSL_RUIDO + `
varying vec3 vWPos; uniform mat4 uProjVP; uniform sampler2D uProjTex; uniform sampler2D uProjDepth; uniform float uProjOn; uniform float uProjK; uniform float uBias; uniform vec3 uProjPos;
uniform float uT; uniform float uVar; uniform float uSuave; uniform float uPiso; uniform float uPZ; uniform float uCau; uniform vec3 uCauC; uniform float uBio; uniform vec3 uBioC;
uniform vec4 uSom[24]; uniform float uSomH[24]; uniform int uNS; uniform float uSomK; uniform vec4 uDec[8]; uniform int uND; uniform float uDecK; uniform vec3 uDecC; uniform vec4 uPer[6];
float gR = 1.;
float sombraProy(vec2 uv, float d){ float a = h21(gl_FragCoord.xy)*6.283, s = 0.; for (int i=0;i<5;i++){ float an = a+float(i)*2.4; float r = uSuave/2048.*sqrt((float(i)+.5)/5.); s += step(d-uBias*1.6, texture2D(uProjDepth, uv+vec2(cos(an),sin(an))*r).x); } return s*.2; }
float caus(vec2 p, float t){ vec2 q = mod(p*6.28318, 6.28318)-250., i = q; float c = 1.; for (int n=0;n<3;n++){ float tt = t*(1.-(3.5/float(n+1))); i = q+vec2(cos(tt-i.x)+sin(tt+i.y), sin(tt-i.y)+cos(tt+i.x)); c += 1./length(vec2(q.x/(sin(i.x+tt)/.005), q.y/(cos(i.y+tt)/.005))); } c = 1.17-pow(c/3., 1.4); return min(pow(abs(c), 8.), 1.6); }
`;
const TIPOS = { piso: ['K_PISO', 'K_CAU'], muro: ['K_CAU', 'K_MURO'], techo: ['K_CAU', 'K_MURO'], hoja: ['K_CAU', 'K_MURO'], tela: ['K_TELA'], memb: ['K_MEMB'] };
function recibe(m, k = '') {
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vWPos;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = (TIPOS[k] || []).map(d => '#define ' + d + '\n').join('') + GLSL_COMUN + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
      #ifdef K_TELA
        if (uVar > .01) { float v = n3(vWPos*1.6)*.6+n3(vWPos*5.1+9.)*.4; diffuseColor.rgb *= 1.+uVar*.55*(v-.5); }
      #endif
      #ifdef K_MURO
        if (uVar > .01) { float v = n3(vWPos*.9)*.65+n3(vWPos*6.+3.)*.35; diffuseColor.rgb *= 1.-uVar*.10*v; }
      #endif
      #ifdef K_PISO
        { vec2 p = vWPos.xz; float a = fb2(p*.55+3.), b = fb2(p*2.3+a*2.), mz = smoothstep(.36,.62,a+.25*(b-.5));
          diffuseColor.rgb *= mix(vec3(1.), mix(vec3(.98,.96,.94), vec3(.70,.69,.71), mz)*(.90+.20*b), uVar); gR = mix(1., mix(.7,1.3,mz), uVar);
          for (int i=0;i<8;i++){ if (i>=uND) break; vec4 q = uDec[i]; vec2 r = p-q.xy; float l = length(r); if (l > q.z*1.7) continue; float d = l/q.z+.75*(fb2(r*3.2+q.xy*5.)-.5)+.25*(b-.5); float m = smoothstep(1.10,.35,d)*uDecK, bo = smoothstep(.16,.0,abs(d-.80))*uDecK*.45; diffuseColor.rgb = mix(diffuseColor.rgb, uDecC*(.7+.6*b), .72*m); diffuseColor.rgb *= 1.-.35*bo; gR *= mix(1.,.45,m); }
          float s = 1.; for (int i=0;i<24;i++){ if (i>=uNS) break; vec4 q = uSom[i]; float d = length(p-q.xy)/q.z; s *= 1.-q.w*uSomK*smoothstep(1.75,.7,d); } diffuseColor.rgb *= s; }
      #endif`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      #ifdef K_PISO
        roughnessFactor = clamp(roughnessFactor*gR*mix(1.,.55,uPiso), .08, 1.);
      #endif`)
      .replace('#include <opaque_fragment>', `
      if (uProjOn > 0.5) {
        vec4 pc = uProjVP * vec4(vWPos, 1.0);
        if (pc.w > 0.001) { vec3 nd = pc.xyz / pc.w; vec2 puv = nd.xy * 0.5 + 0.5;
          if (puv.x >= 0.0 && puv.x <= 1.0 && puv.y >= 0.0 && puv.y <= 1.0 && nd.z <= 1.0) {
            vec3 Lv = normalize((viewMatrix * vec4(uProjPos, 1.0)).xyz + vViewPosition);
            outgoingLight += diffuseColor.rgb * textureLod(uProjTex, puv, 0.).rgb * (abs(dot(normal, Lv)) * uProjK * sombraProy(puv, nd.z * 0.5 + 0.5)); } } }
      #ifdef K_CAU
        if (uCau > .003 && vWPos.x < 9.7 && vWPos.x > -.72 && vWPos.z > .05 && vWPos.z < 8.98) { vec3 gn = abs(normalize(cross(dFdx(vWPos), dFdy(vWPos)))); vec2 cp = gn.y > .6 ? vWPos.xz : (gn.x > gn.z ? vWPos.zy : vWPos.xy);
          cp = cp*.42+.16*vec2(n2(cp*.8+uT*.05), n2(cp*.8+9.-uT*.04)); float zo = smoothstep(.30,.75, n2(vWPos.xz*.38+uT*.02+4.)); outgoingLight += diffuseColor.rgb*uCauC*caus(cp, uT*.35+20.)*uCau*(.25+.75*zo); }
      #endif
      #ifdef K_PISO
        if (uPiso > .01 && uProjK > .01) { vec3 V = normalize(vWPos-cameraPosition); vec3 n = normalize(vec3((n2(vWPos.xz*6.)-.5)*.045*gR, 1., (n2(vWPos.xz*6.+31.)-.5)*.045*gR)), R = reflect(V, n);
          if (R.z < -.02) { float tt = (uPZ-vWPos.z)/R.z; vec3 h = vWPos+R*tt;
            if (tt > 0. && h.x > 0. && h.x < 9.6 && h.y < 3.7) { vec4 pc = uProjVP*vec4(h, 1.); vec2 u = pc.xy/pc.w*.5+.5;
              if (u.x > 0. && u.x < 1. && u.y > 0. && u.y < 1.) { float oc = 1., rr = dot(R.xz, R.xz); for (int i=0;i<24;i++){ if (i>=uNS) break; vec4 q = uSom[i]; float t = dot(q.xy-vWPos.xz, R.xz)/rr; if (t < 0. || t > tt || R.y*t > uSomH[i]) continue; oc *= smoothstep(.45, .95, length(vWPos.xz+R.xz*t-q.xy)/q.z); }
                float F = .045+.955*pow(1.-clamp(dot(-V, n), 0., 1.), 5.), lod = clamp(1.2+2.2*gR*min(tt*.4, 1.2), 0., 5.); float bo = smoothstep(0.,.05,u.x)*smoothstep(1.,.95,u.x)*smoothstep(0.,.05,u.y)*smoothstep(1.,.95,u.y);
                outgoingLight += textureLod(uProjTex, u, lod).rgb*(uProjK*F*uPiso*1.5*oc*bo); } } } }
      #endif
      #if defined(K_MEMB) && defined(USE_BUMPMAP)
        if (uBio > .002) { float bb = texture2D(bumpMap, vBumpMapUv).b; if (bb > .02) { float g = .05; for (int i=0;i<6;i++){ vec3 r = vWPos-uPer[i].xyz; g += uPer[i].w*exp(-dot(r,r)*1.7); }
          float tw = .55+.45*sin(uT*(1.1+n2(vBumpMapUv*41.)*1.6)+n2(vBumpMapUv*23.+5.)*30.), k = bb*min(g,1.4)*uBio*tw; outgoingLight += uBioC*k*1.9; diffuseColor.a = clamp(diffuseColor.a+k*.8, 0., 1.); } }
      #endif
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'uv2-' + k; return m;
}
