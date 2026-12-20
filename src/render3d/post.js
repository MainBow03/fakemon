// The look of the picture: the scene is drawn in high dynamic range, then
//   ambient occlusion (soft contact shadows), bloom (glow of bright things),
//   neutral tone mapping (colours of the drawings stay true), colour grading, vignette and a little film grain.
// If the device cannot do it, Engine falls back to the plain renderer.
import * as THREE from 'three';

const VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const HASH = /* glsl */ `
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
float h21(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }`;

function pass(fragmentShader, uniforms) {
  return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false });
}

const AO_FRAG = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tDepth;
uniform mat4 uProj; uniform mat4 uProjInv;
uniform float uRadius; uniform float uBias; uniform float uPower;
${HASH}
vec3 viewPos(vec2 uv) {
  float d = texture2D(tDepth, uv).x;
  vec4 p = uProjInv * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0);
  return p.xyz / p.w;
}
void main() {
  float d0 = texture2D(tDepth, vUv).x;
  if (d0 >= 0.99999) { gl_FragColor = vec4(1.0); return; }
  vec3 P = viewPos(vUv);
  vec3 N = normalize(cross(dFdx(P), dFdy(P)));
  if (dot(N, P) > 0.0) N = -N;
  vec3 up = abs(N.y) < 0.95 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 T = normalize(cross(up, N));
  vec3 B = cross(N, T);
  float rot = 6.2831853 * ign(gl_FragCoord.xy);
  float occ = 0.0;
  const int N_S = 12;
  for (int i = 0; i < N_S; i++) {
    float fi = float(i) + 0.5;
    float r = sqrt(fi / float(N_S));
    float a = fi * 2.399963 + rot;
    vec3 dir = vec3(cos(a) * r, sin(a) * r, sqrt(max(0.0, 1.0 - r * r)));
    float sc = 0.25 + 0.75 * fract(fi * 0.618034);
    vec3 S = P + (T * dir.x + B * dir.y + N * dir.z) * uRadius * sc;
    vec4 sp = uProj * vec4(S, 1.0);
    vec2 suv = sp.xy / sp.w * 0.5 + 0.5;
    if (suv.x < 0.0 || suv.x > 1.0 || suv.y < 0.0 || suv.y > 1.0) continue;
    float sd = viewPos(suv).z;
    float range = smoothstep(0.0, 1.0, uRadius / max(abs(P.z - sd), 0.001));
    occ += (sd >= S.z + uBias ? 1.0 : 0.0) * range;
  }
  float ao = 1.0 - occ / float(N_S);
  gl_FragColor = vec4(vec3(pow(clamp(ao, 0.0, 1.0), uPower)), 1.0);
}`;

const BLUR_FRAG = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tAO; uniform sampler2D tDepth; uniform vec2 uTexel;
void main() {
  float dc = texture2D(tDepth, vUv).x;
  float sum = 0.0; float wsum = 0.0;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    vec2 uv = vUv + vec2(float(x), float(y)) * uTexel;
    float d = texture2D(tDepth, uv).x;
    float w = exp(-abs(d - dc) * 4000.0);
    sum += texture2D(tAO, uv).r * w; wsum += w;
  }
  gl_FragColor = vec4(vec3(sum / max(wsum, 0.0001)), 1.0);
}`;

const PRE_FRAG = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThreshold; uniform float uKnee;
void main() {
  vec3 c = vec3(0.0);
  c += texture2D(tSrc, vUv + uTexel * vec2(-1.0, -1.0)).rgb;
  c += texture2D(tSrc, vUv + uTexel * vec2( 1.0, -1.0)).rgb;
  c += texture2D(tSrc, vUv + uTexel * vec2(-1.0,  1.0)).rgb;
  c += texture2D(tSrc, vUv + uTexel * vec2( 1.0,  1.0)).rgb;
  c *= 0.25;
  float br = max(c.r, max(c.g, c.b));
  float soft = clamp(br - uThreshold + uKnee, 0.0, 2.0 * uKnee);
  soft = soft * soft / (4.0 * uKnee + 0.00001);
  float contrib = max(soft, br - uThreshold) / max(br, 0.00001);
  gl_FragColor = vec4(c * contrib, 1.0);
}`;

const DOWN_FRAG = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tSrc; uniform vec2 uTexel;
void main() {
  vec3 c = texture2D(tSrc, vUv).rgb * 0.25;
  c += texture2D(tSrc, vUv + uTexel * vec2(-1.0, -1.0)).rgb * 0.125;
  c += texture2D(tSrc, vUv + uTexel * vec2( 1.0, -1.0)).rgb * 0.125;
  c += texture2D(tSrc, vUv + uTexel * vec2(-1.0,  1.0)).rgb * 0.125;
  c += texture2D(tSrc, vUv + uTexel * vec2( 1.0,  1.0)).rgb * 0.125;
  c += texture2D(tSrc, vUv + uTexel * vec2(-2.0, 0.0)).rgb * 0.0625;
  c += texture2D(tSrc, vUv + uTexel * vec2( 2.0, 0.0)).rgb * 0.0625;
  c += texture2D(tSrc, vUv + uTexel * vec2(0.0, -2.0)).rgb * 0.0625;
  c += texture2D(tSrc, vUv + uTexel * vec2(0.0,  2.0)).rgb * 0.0625;
  gl_FragColor = vec4(c, 1.0);
}`;

const UP_FRAG = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tLow; uniform sampler2D tHigh; uniform vec2 uTexel; uniform float uMix;
void main() {
  vec3 c = texture2D(tLow, vUv).rgb * 0.25;
  c += texture2D(tLow, vUv + uTexel * vec2(-1.0, 0.0)).rgb * 0.125;
  c += texture2D(tLow, vUv + uTexel * vec2( 1.0, 0.0)).rgb * 0.125;
  c += texture2D(tLow, vUv + uTexel * vec2(0.0, -1.0)).rgb * 0.125;
  c += texture2D(tLow, vUv + uTexel * vec2(0.0,  1.0)).rgb * 0.125;
  c += texture2D(tLow, vUv + uTexel * vec2(-1.0, -1.0)).rgb * 0.0625;
  c += texture2D(tLow, vUv + uTexel * vec2( 1.0, -1.0)).rgb * 0.0625;
  c += texture2D(tLow, vUv + uTexel * vec2(-1.0,  1.0)).rgb * 0.0625;
  c += texture2D(tLow, vUv + uTexel * vec2( 1.0,  1.0)).rgb * 0.0625;
  gl_FragColor = vec4(texture2D(tHigh, vUv).rgb + c * uMix, 1.0);
}`;

const FINAL_FRAG = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tScene; uniform sampler2D tAO; uniform sampler2D tBloom;
uniform float uAO; uniform float uBloom; uniform float uVig; uniform float uExposure; uniform float uTime; uniform float uSat;
${HASH}
// Khronos PBR Neutral tone mapping: keeps the colours of the drawings
vec3 neutral(vec3 color) {
  const float startCompression = 0.8 - 0.04;
  const float desaturation = 0.15;
  float x = min(color.r, min(color.g, color.b));
  float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
  color -= offset;
  float peak = max(color.r, max(color.g, color.b));
  if (peak < startCompression) return color;
  const float d = 1.0 - startCompression;
  float newPeak = 1.0 - d * d / (peak + d - startCompression);
  color *= newPeak / peak;
  float g = 1.0 - 1.0 / (desaturation * (peak - newPeak) + 1.0);
  return mix(color, newPeak * vec3(1.0), g);
}
vec3 toSrgb(vec3 c) {
  vec3 lo = c * 12.92;
  vec3 hi = 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055;
  return mix(lo, hi, step(vec3(0.0031308), c));
}
void main() {
  vec3 c = texture2D(tScene, vUv).rgb;
  if (uAO > 0.0) c *= mix(1.0, texture2D(tAO, vUv).r, uAO);
  c += texture2D(tBloom, vUv).rgb * uBloom;
  c *= uExposure;
  c = neutral(c);
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, uSat);                                   // saturation
  c *= mix(vec3(0.97, 0.99, 1.04), vec3(1.04, 1.0, 0.94), smoothstep(0.15, 0.8, l)); // cool shadows, warm lights
  c = mix(c, c * c * (3.0 - 2.0 * c), 0.22);                    // a touch of contrast
  vec2 q = vUv - 0.5;
  c *= 1.0 - uVig * smoothstep(0.15, 0.95, dot(q, q) * 2.2);
  c = toSrgb(clamp(c, 0.0, 1.0));
  c += (h21(gl_FragCoord.xy + fract(uTime) * 91.7) - 0.5) * (2.0 / 255.0);
  gl_FragColor = vec4(c, 1.0);
}`;

export class Post {
  // quality: 'high' (occlusion + bloom + 4x MSAA) or 'medium' (bloom + 2x MSAA)
  constructor(renderer, quality = 'high') {
    this.renderer = renderer;
    this.quality = quality;
    this.ao = quality === 'high';
    const gl = renderer.getContext();
    if (!renderer.capabilities.isWebGL2) throw new Error('WebGL2 needed');
    if (!renderer.extensions.has('EXT_color_buffer_float') && !renderer.extensions.has('EXT_color_buffer_half_float')) throw new Error('no float targets');
    void gl;
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
    this.tri = new THREE.Mesh(g, null);
    this.tri.frustumCulled = false;
    this.scene = new THREE.Scene();
    this.scene.add(this.tri);

    this.m = {
      ao: pass(AO_FRAG, { tDepth: { value: null }, uProj: { value: new THREE.Matrix4() }, uProjInv: { value: new THREE.Matrix4() }, uRadius: { value: 0.7 }, uBias: { value: 0.03 }, uPower: { value: 1.35 } }),
      blur: pass(BLUR_FRAG, { tAO: { value: null }, tDepth: { value: null }, uTexel: { value: new THREE.Vector2() } }),
      pre: pass(PRE_FRAG, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uThreshold: { value: 0.92 }, uKnee: { value: 0.5 } }),
      down: pass(DOWN_FRAG, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() } }),
      up: pass(UP_FRAG, { tLow: { value: null }, tHigh: { value: null }, uTexel: { value: new THREE.Vector2() }, uMix: { value: 0.7 } }),
      final: pass(FINAL_FRAG, {
        tScene: { value: null }, tAO: { value: null }, tBloom: { value: null },
        uAO: { value: 0 }, uBloom: { value: 0.32 }, uVig: { value: 0.34 }, uExposure: { value: 1.0 }, uTime: { value: 0 }, uSat: { value: 1.1 },
      }),
    };
    this.settings = this.m.final.uniforms;
    this.rt = null;
    this.levels = quality === 'high' ? 5 : 4;
    this.w = 0; this.h = 0;
  }

  setSize(w, h) {
    w = Math.max(2, Math.floor(w)); h = Math.max(2, Math.floor(h));
    if (w === this.w && h === this.h && this.rt) return;
    this.w = w; this.h = h;
    this.dispose();
    const half = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, format: THREE.RGBAFormat };
    const depth = new THREE.DepthTexture(w, h);
    depth.minFilter = depth.magFilter = THREE.NearestFilter;
    this.rt = new THREE.WebGLRenderTarget(w, h, {
      type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
      samples: this.quality === 'high' ? 4 : 2, depthBuffer: true, depthTexture: depth,
    });
    this.rt.texture.colorSpace = THREE.LinearSRGBColorSpace;
    this.down = []; this.up = [];
    for (let i = 0; i < this.levels; i++) {
      const lw = Math.max(2, w >> (i + 1)); const lh = Math.max(2, h >> (i + 1));
      this.down.push(new THREE.WebGLRenderTarget(lw, lh, half));
      this.up.push(new THREE.WebGLRenderTarget(lw, lh, half));
    }
    if (this.ao) {
      const aw = Math.max(2, w >> 1); const ah = Math.max(2, h >> 1);
      const ao = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, format: THREE.RGBAFormat };
      this.aoA = new THREE.WebGLRenderTarget(aw, ah, ao);
      this.aoB = new THREE.WebGLRenderTarget(aw, ah, ao);
    }
  }

  dispose() {
    for (const t of [this.rt, this.aoA, this.aoB, ...(this.down || []), ...(this.up || [])]) if (t) t.dispose();
    this.rt = null; this.aoA = this.aoB = null; this.down = []; this.up = [];
  }

  draw(material, target) {
    this.tri.material = material;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.scene, this.cam);
  }

  render(scene, camera, time) {
    const r = this.renderer;
    const prevAuto = r.autoClear;
    r.setRenderTarget(this.rt);
    r.render(scene, camera);
    r.autoClear = true;
    const m = this.m;

    // ambient occlusion
    let aoOn = 0;
    if (this.ao && camera.isPerspectiveCamera) {
      m.ao.uniforms.tDepth.value = this.rt.depthTexture;
      m.ao.uniforms.uProj.value.copy(camera.projectionMatrix);
      m.ao.uniforms.uProjInv.value.copy(camera.projectionMatrixInverse);
      this.draw(m.ao, this.aoA);
      m.blur.uniforms.tAO.value = this.aoA.texture;
      m.blur.uniforms.tDepth.value = this.rt.depthTexture;
      m.blur.uniforms.uTexel.value.set(1 / this.aoA.width, 1 / this.aoA.height);
      this.draw(m.blur, this.aoB);
      aoOn = 0.9;
    }

    // bloom: threshold, shrink, grow back
    m.pre.uniforms.tSrc.value = this.rt.texture;
    m.pre.uniforms.uTexel.value.set(1 / this.w, 1 / this.h);
    this.draw(m.pre, this.down[0]);
    for (let i = 1; i < this.levels; i++) {
      m.down.uniforms.tSrc.value = this.down[i - 1].texture;
      m.down.uniforms.uTexel.value.set(1 / this.down[i - 1].width, 1 / this.down[i - 1].height);
      this.draw(m.down, this.down[i]);
    }
    let low = this.down[this.levels - 1];
    for (let i = this.levels - 2; i >= 0; i--) {
      m.up.uniforms.tLow.value = low.texture;
      m.up.uniforms.tHigh.value = this.down[i].texture;
      m.up.uniforms.uTexel.value.set(1 / low.width, 1 / low.height);
      this.draw(m.up, this.up[i]);
      low = this.up[i];
    }

    const f = m.final.uniforms;
    f.tScene.value = this.rt.texture;
    f.tAO.value = aoOn ? this.aoB.texture : null;
    f.tBloom.value = low.texture;
    f.uAO.value = aoOn;
    f.uTime.value = time;
    this.draw(m.final, null);
    r.autoClear = prevAuto;
  }
}
