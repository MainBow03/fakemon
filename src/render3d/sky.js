// The sky: a gradient dome with a sun, used for the background and (turned into a light probe) to light
// everything with soft sky light and the faint reflections of the sky, and a warm "room" version for interiors.
import * as THREE from 'three';

export const SUN_DIR = new THREE.Vector3(-0.38, 0.81, 0.43).normalize();

const VERT = /* glsl */ `
varying vec3 vDir;
void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const FRAG = /* glsl */ `
varying vec3 vDir;
uniform vec3 uTop; uniform vec3 uHorizon; uniform vec3 uBottom; uniform vec3 uSunDir; uniform vec3 uSunColor; uniform float uSun;
void main() {
  float h = vDir.y;
  vec3 col = h > 0.0 ? mix(uHorizon, uTop, pow(h, 0.55)) : mix(uHorizon, uBottom, pow(-h, 0.45));
  float s = max(dot(normalize(vDir), uSunDir), 0.0);
  col += uSunColor * (pow(s, 900.0) * 40.0 + pow(s, 24.0) * 0.55 + pow(s, 4.0) * 0.12) * uSun;
  gl_FragColor = vec4(col, 1.0);
}`;

export function makeDome({ top, horizon, bottom, sun = 1, sunColor = '#fff1d6' }) {
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: {
      uTop: { value: new THREE.Color(top) }, uHorizon: { value: new THREE.Color(horizon) }, uBottom: { value: new THREE.Color(bottom) },
      uSunDir: { value: SUN_DIR.clone() }, uSunColor: { value: new THREE.Color(sunColor) }, uSun: { value: sun },
    },
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return mesh;
}

export const DAY = { top: '#3f78d6', horizon: '#cfe6f6', bottom: '#8aa56a' };
export const ROOM = { top: '#fff2dc', horizon: '#f2dcc0', bottom: '#a98d70' };

// two light probes (outdoors, indoors), made once
export function makeProbes(renderer) {
  const pm = new THREE.PMREMGenerator(renderer);
  const probe = (look, sun, extra) => {
    const s = new THREE.Scene();
    const d = makeDome({ ...look, sun });
    s.add(d);
    if (extra) extra(s);
    const rt = pm.fromScene(s, 0.02, 0.1, 100);
    d.geometry.dispose(); d.material.dispose();
    return rt.texture;
  };
  const day = probe(DAY, 1);
  const room = probe(ROOM, 0, (s) => {
    // a bright window on one side and a lamp above: the light inside a house
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.35), new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 6.4, 5.2), side: THREE.DoubleSide }));
    win.position.set(-0.55, 0.15, -0.5); win.lookAt(0, 0, 0);
    const lamp = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.9, 2.4), side: THREE.DoubleSide }));
    lamp.position.set(0, 0.8, 0); lamp.lookAt(0, 0, 0);
    s.add(win, lamp);
  });
  pm.dispose();
  return { day, room };
}
