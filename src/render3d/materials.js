// Surfaces with a feel of their own. Every piece of the map is a coloured shape; here the colour gets a
// pattern made by the graphics card (grass, gravel, wood planks, tiles, bricks, roof tiles, leaves, bark, stone)
// plus a tiny relief, and a roughness that fits the stuff. The pattern is chosen by a number written in the
// geometry (attribute "aMat", see Mesher in models.js).
import * as THREE from 'three';

export const MAT = { plain: 0, grass: 1, gravel: 2, wood: 3, tile: 4, plaster: 5, roof: 6, brick: 7, stone: 8, leaf: 9, bark: 10, cobble: 11, snow: 12, sand: 13 };

const GLSL = /* glsl */ `
varying vec3 vWP; varying vec3 vWN; varying float vMat;
float h11(float p) { p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h21(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 h22(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * vn(p); p = p * 2.03 + 17.1; a *= .5; } return s; }
vec2 vor(vec2 p) { vec2 i = floor(p), f = fract(p); float d = 8.; float id = 0.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); vec2 o = h22(i + g); vec2 r = g + o - f; float dd = dot(r, r); if (dd < d) { d = dd; id = h21(i + g + 7.7); } }
  return vec2(sqrt(d), id); }

// c: colour multiplier, h: relief height, r: roughness multiplier, e: extra "wetness/sheen" (unused for now)
void surfacePattern(int m, vec3 wp, vec3 n, out vec3 c, out float h, out float r) {
  c = vec3(1.); h = 0.; r = 1.;
  vec2 g = abs(n.y) > 0.6 ? wp.xz : (abs(n.x) > abs(n.z) ? vec2(wp.z, wp.y) : vec2(wp.x, wp.y));
  if (m == 0) {
    float k = fbm(g * 3.1);
    c = vec3(0.93 + 0.14 * k); h = k * 0.2;
  } else if (m == 1) {                                     // grass
    float pch = fbm(wp.xz * 0.9);
    float fine = vn(vec2(wp.x * 38., wp.z * 31.));
    float blades = vn(vec2(wp.x * 90., wp.z * 14. + wp.x * 6.));
    c = vec3(0.74 + 0.5 * pch) * (0.88 + 0.2 * fine);
    c *= mix(vec3(1.0), vec3(1.14, 1.04, 0.72), smoothstep(0.55, 0.85, fbm(wp.xz * 0.33 + 9.)));
    vec2 cl = vor(wp.xz * 6.5); c *= 1. - 0.18 * smoothstep(0.35, 0.1, cl.x) * step(0.6, cl.y);
    h = fine * 0.55 + blades * 0.45; r = 1.0;
  } else if (m == 2) {                                     // gravel path
    vec2 v = vor(wp.xz * 11.);
    float v2 = vor(wp.xz * 27. + 4.).x;
    c = vec3((0.80 + 0.34 * h21(vec2(v.y * 91., v.y * 17.))) * (0.78 + 0.22 * smoothstep(0.62, 0.2, v.x)) * (0.9 + 0.12 * vn(wp.xz * 60.)));
    c *= vec3(1.0, 0.98, 0.94) + vec3(0.03) * (v2 - 0.4);
    h = smoothstep(0.62, 0.05, v.x) * 0.9 + (0.4 - v2) * 0.2; r = 0.95;
  } else if (m == 3) {                                     // wooden floor
    float u = wp.x / 0.2; float pi = floor(u); float fu = fract(u);
    float off = h11(pi * 3.7) * 1.7;
    float v = wp.z / 1.35 + off; float vi = floor(v); float fv = fract(v);
    float id = h21(vec2(pi, vi));
    float grain = vn(vec2(u * 2., (wp.z + off) * 22.)) * 0.6 + vn(vec2(u * 9., (wp.z + off) * 60.)) * 0.4;
    float gap = max(smoothstep(0.05, 0.0, fu), smoothstep(0.012, 0.0, fv) + smoothstep(0.99, 1.0, fv));
    c = vec3((0.80 + 0.32 * id) * (0.84 + 0.3 * grain));
    c = mix(c, c * 0.35, clamp(gap, 0., 1.));
    h = -gap * 0.7 + grain * 0.12; r = 0.55 + 0.35 * gap;
  } else if (m == 4) {                                     // glossy tiles
    vec2 t = wp.xz / 0.5; vec2 f = fract(t); vec2 id = floor(t);
    float gp = max(smoothstep(0.035, 0.0, f.x), smoothstep(0.035, 0.0, f.y)) + max(smoothstep(0.965, 1.0, f.x), smoothstep(0.965, 1.0, f.y));
    c = vec3(0.96 + 0.08 * h21(id)) * (1. - 0.22 * clamp(gp, 0., 1.)) * (0.97 + 0.05 * vn(wp.xz * 20.));
    h = -gp * 0.6; r = 0.42 + 0.5 * clamp(gp, 0., 1.);
  } else if (m == 5) {                                     // plaster
    float k = fbm(g * 4.) * 0.6 + vn(g * 60.) * 0.4;
    c = vec3(0.9 + 0.2 * k) * (0.9 + 0.1 * smoothstep(0.0, 0.7, wp.y));
    h = k * 0.35; r = 1.0;
  } else if (m == 6) {                                     // roof tiles
    vec2 p = vec2(wp.x, wp.z + wp.y * 1.2) * vec2(4.6, 6.2);
    float row = floor(p.y); p.x += mod(row, 2.) * 0.5;
    vec2 id = vec2(floor(p.x), row); vec2 f = vec2(fract(p.x), fract(p.y));
    float edge = smoothstep(0.0, 0.12, f.y) * (1. - 0.45 * smoothstep(0.9, 1.0, f.x) * 0.0);
    float side = smoothstep(0.0, 0.07, f.x) * smoothstep(1., 0.93, f.x);
    float tone = 0.78 + 0.34 * h21(id);
    c = vec3(tone * (0.55 + 0.45 * edge) * (0.8 + 0.2 * side) * (0.92 + 0.1 * vn(p * 5.)));
    h = edge * 0.7 + (1. - f.y) * 0.25; r = 0.72;
  } else if (m == 7) {                                     // bricks and masonry
    vec2 p = g * vec2(3.4, 9.0); float row = floor(p.y); p.x += mod(row, 2.) * 0.5;
    vec2 id = vec2(floor(p.x), row); vec2 f = fract(p);
    float mortar = max(smoothstep(0.1, 0.0, f.y), smoothstep(0.045, 0.0, f.x)) + max(smoothstep(0.9, 1.0, f.y), smoothstep(0.955, 1.0, f.x));
    mortar = clamp(mortar, 0., 1.);
    c = mix(vec3(0.78 + 0.4 * h21(id)) * (0.9 + 0.15 * vn(p * 7.)), vec3(1.15, 1.12, 1.05) * 0.9, mortar);
    h = -mortar * 0.8 + vn(p * 9.) * 0.15; r = 0.95;
  } else if (m == 8) {                                     // rock
    vec2 v = vor(g * 3.2); float v2 = vor(g * 9. + 3.).x;
    float crack = smoothstep(0.12, 0.0, v.x);
    c = vec3(0.7 + 0.35 * h21(vec2(v.y * 41., 3.))) * (0.8 + 0.3 * fbm(g * 6.)) * (1. - 0.4 * crack);
    h = fbm(g * 7.) * 0.6 + v.x * 0.5 - crack * 0.4 + v2 * 0.1; r = 0.9;
  } else if (m == 9) {                                     // foliage
    vec2 q = vec2(wp.x + wp.y * 0.7, wp.z + wp.y * 0.5);
    vec2 v = vor(q * 9.); float v2 = vor(q * 22. + 5.).x;
    float lf = h21(vec2(v.y * 77., 9.));
    c = vec3(0.7 + 0.5 * lf) * (0.8 + 0.3 * fbm(q * 3.)) * mix(vec3(1.), vec3(1.2, 1.1, 0.7), step(0.82, lf));
    c *= 0.78 + 0.34 * smoothstep(0.7, 0.1, v2);
    h = (1. - v.x) * 0.35 + (1. - v2) * 0.12; r = 0.8;
  } else if (m == 10) {                                    // bark
    float a = (wp.x + wp.z) * 19.; float k = vn(vec2(a, wp.y * 3.)) * 0.7 + vn(vec2(a * 2.3, wp.y * 9.)) * 0.3;
    c = vec3(0.65 + 0.55 * k); h = k * 0.9; r = 1.0;
  } else if (m == 11) {                                    // cobbles
    vec2 v = vor(wp.xz * 5.); float gp = smoothstep(0.52, 0.8, v.x);
    c = vec3((0.82 + 0.3 * h21(vec2(v.y * 55., 1.))) * (1. - 0.45 * gp) * (0.88 + 0.12 * fbm(wp.xz * 20.)));
    h = (1. - gp) * 0.9 - v.x * 0.3; r = 0.85;
  } else if (m == 12) {                                    // snow
    float k = fbm(wp.xz * 5.); c = vec3(0.95 + 0.07 * k) ; h = k * 0.4 + vn(wp.xz * 55.) * 0.15; r = 0.7;
  } else {                                                 // sand
    float k = vn(wp.xz * 70.); float rip = sin((wp.x + fbm(wp.xz * 1.5) * 1.6) * 14.) * 0.5 + 0.5;
    c = vec3(0.9 + 0.12 * k) * (0.95 + 0.06 * rip); h = k * 0.4 + rip * 0.2; r = 1.0;
  }
}`;

const cache = new Map();
// A vertex coloured, physically shaded material with the patterns above.
export function surfaceMaterial({ roughness = 0.9, metalness = 0, bump = 0.7, side = THREE.FrontSide, transparent = false, opacity = 1, envMapIntensity = 1 } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness, metalness, side, transparent, opacity, envMapIntensity, depthWrite: !transparent });
  m.userData.bump = { value: bump };
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uBump = m.userData.bump;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aMat; varying vec3 vWP; varying vec3 vWN; varying float vMat;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vWN = normalize(mat3(modelMatrix) * objectNormal);
        vMat = aMat;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float uBump;\n${GLSL}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 pC; float pH; float pR;
        surfacePattern(int(vMat + 0.5), vWP, normalize(vWN), pC, pH, pR);
        diffuseColor.rgb *= pC;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor * pR, 0.05, 1.0);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec2 dH = vec2(dFdx(pH), dFdy(pH)) * uBump;
          vec3 q0 = normalize(dFdx(-vViewPosition)); vec3 q1 = normalize(dFdy(-vViewPosition));
          vec3 R1 = cross(q1, normal); vec3 R2 = cross(normal, q0);
          float fDet = dot(q0, R1) * faceDirection;
          vec3 grad = sign(fDet) * (dH.x * R1 + dH.y * R2);
          normal = normalize(abs(fDet) * normal - grad);
        }`);
  };
  m.customProgramCacheKey = () => 'surface';
  void cache;
  return m;
}
