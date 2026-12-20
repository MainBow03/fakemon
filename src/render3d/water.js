// Water that moves: small waves that bend the light, the sky mirrored more at a low angle (Fresnel),
// a glitter of the sun, a darker colour where it is deep and a white foam line along the shore.
import * as THREE from 'three';
import { SUN_DIR } from './sky.js';

const VERT = /* glsl */ `
attribute vec2 aLoc; attribute float aMask;
varying vec3 vWP; varying vec2 vLoc; varying float vMask;
void main() {
  vLoc = aLoc; vMask = aMask;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWP = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAG = /* glsl */ `
varying vec3 vWP; varying vec2 vLoc; varying float vMask;
uniform float uTime; uniform vec3 uSunDir; uniform vec3 uTop; uniform vec3 uHorizon; uniform vec3 uDeep; uniform vec3 uShallow;
float h21(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float wave(vec2 p) {
  float t = uTime;
  return vn(p * 2.2 + vec2(t * 0.35, t * 0.22)) * 0.55 + vn(p * 4.7 - vec2(t * 0.5, -t * 0.3)) * 0.3 + vn(p * 9.5 + vec2(t * 0.9, t * 0.7)) * 0.15;
}
void main() {
  vec2 p = vWP.xz;
  float e = 0.03;
  float h0 = wave(p); float hx = wave(p + vec2(e, 0.)); float hz = wave(p + vec2(0., e));
  vec3 N = normalize(vec3(-(hx - h0) / e * 0.16, 1.0, -(hz - h0) / e * 0.16));
  vec3 V = normalize(cameraPosition - vWP);
  vec3 R = reflect(-V, N);
  float fres = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  vec3 sky = mix(uHorizon, uTop, pow(clamp(R.y, 0.0, 1.0), 0.5));
  float spec = pow(max(dot(R, uSunDir), 0.0), 220.0) * 4.0 + pow(max(dot(R, uSunDir), 0.0), 18.0) * 0.18;
  // how close this spot is to land: 1 at the shore, 0 half a tile away (sides and corners of the tile that touch land)
  float m = floor(vMask + 0.5);
  float prox = 0.0;
  vec2 l = vLoc;
  if (mod(m, 2.0) > 0.5) prox = max(prox, 1.0 - l.y / 0.5);
  if (mod(floor(m / 2.0), 2.0) > 0.5) prox = max(prox, 1.0 - (1.0 - l.y) / 0.5);
  if (mod(floor(m / 4.0), 2.0) > 0.5) prox = max(prox, 1.0 - l.x / 0.5);
  if (mod(floor(m / 8.0), 2.0) > 0.5) prox = max(prox, 1.0 - (1.0 - l.x) / 0.5);
  if (mod(floor(m / 16.0), 2.0) > 0.5) prox = max(prox, 1.0 - length(l) / 0.5);
  if (mod(floor(m / 32.0), 2.0) > 0.5) prox = max(prox, 1.0 - length(l - vec2(1.0, 0.0)) / 0.5);
  if (mod(floor(m / 64.0), 2.0) > 0.5) prox = max(prox, 1.0 - length(l - vec2(0.0, 1.0)) / 0.5);
  if (mod(floor(m / 128.0), 2.0) > 0.5) prox = max(prox, 1.0 - length(l - vec2(1.0, 1.0)) / 0.5);
  float shore = clamp(prox, 0.0, 1.0);
  vec3 body = mix(uDeep, uShallow, shore * 0.8 + 0.1 * h0);
  vec3 col = mix(body, sky, clamp(fres * 1.1, 0.0, 1.0)) + vec3(1.0, 0.95, 0.85) * spec;
  // foam along the shore, broken up by the waves
  float fo = smoothstep(0.8, 0.96, shore + (h0 - 0.5) * 0.35 + sin(uTime * 1.6 + p.x * 3.0 + p.y * 2.0) * 0.04);
  col = mix(col, vec3(0.93, 0.97, 1.0), fo * 0.7);
  float glitter = step(0.93, vn(p * 38. + uTime * 0.4)) * smoothstep(0.2, 0.9, max(dot(R, uSunDir), 0.)) * 1.6;
  col += glitter;
  gl_FragColor = vec4(col, mix(0.92, 0.7, shore * 0.8) + fo * 0.2);
}`;

export function makeWaterMaterial(uTime) {
  return new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, toneMapped: false,
    uniforms: {
      uTime, uSunDir: { value: SUN_DIR.clone() },
      uTop: { value: new THREE.Color('#3f78d6') }, uHorizon: { value: new THREE.Color('#cfe6f6') },
      uDeep: { value: new THREE.Color('#0b4a73') }, uShallow: { value: new THREE.Color('#38a9b8') },
    },
  });
}
