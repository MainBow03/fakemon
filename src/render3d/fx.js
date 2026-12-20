// Small particle effects made of sprites: hearts, sparkles, leaves, puffs, hit stars.
import * as THREE from 'three';

const cache = {};
function tex(kind) {
  if (cache[kind]) return cache[kind];
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  g.translate(32, 32);
  if (kind === 'heart') {
    g.fillStyle = '#ff4d6a';
    g.beginPath();
    g.moveTo(0, 22);
    g.bezierCurveTo(-34, -2, -22, -26, 0, -10);
    g.bezierCurveTo(22, -26, 34, -2, 0, 22);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.55)';
    g.beginPath(); g.ellipse(-12, -10, 6, 4, -0.6, 0, 6.3); g.fill();
  } else if (kind === 'spark') {
    g.fillStyle = '#ffffff';
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = i % 2 ? 6 : 28;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath(); g.fill();
  } else if (kind === 'leaf') {
    g.fillStyle = '#ffffff';
    g.beginPath(); g.ellipse(0, 0, 22, 11, 0.5, 0, 6.3); g.fill();
  } else if (kind === 'ring') {
    g.strokeStyle = '#ffffff'; g.lineWidth = 7;
    g.beginPath(); g.arc(0, 0, 24, 0, 6.3); g.stroke();
  } else if (kind === 'star') {
    g.fillStyle = '#ffffff';
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 ? 11 : 28;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath(); g.fill();
  } else if (kind === 'note') {
    g.fillStyle = '#ffffff';
    g.beginPath(); g.ellipse(-6, 14, 10, 7, -0.4, 0, 6.3); g.fill();
    g.fillRect(2, -24, 5, 40);
    g.beginPath(); g.moveTo(7, -24); g.quadraticCurveTo(26, -14, 18, 4); g.lineTo(14, 0); g.quadraticCurveTo(18, -10, 7, -14); g.fill();
  } else if (kind === 'flame') {
    const grd = g.createRadialGradient(0, 6, 2, 0, 4, 26);
    grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.6, 'rgba(255,255,255,0.85)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.beginPath(); g.moveTo(0, -28); g.bezierCurveTo(16, -10, 24, 4, 14, 18); g.bezierCurveTo(8, 28, -8, 28, -14, 18); g.bezierCurveTo(-24, 4, -14, -10, 0, -28); g.fill();
  } else if (kind === 'drop') {
    g.fillStyle = '#ffffff';
    g.beginPath(); g.moveTo(0, -26); g.bezierCurveTo(8, -10, 20, 2, 20, 12); g.bezierCurveTo(20, 24, 10, 28, 0, 28); g.bezierCurveTo(-10, 28, -20, 24, -20, 12); g.bezierCurveTo(-20, 2, -8, -10, 0, -26); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.beginPath(); g.ellipse(7, 14, 7, 9, 0, 0, 6.3); g.fill();
  } else if (kind === 'bolt') {
    g.fillStyle = '#ffffff';
    g.beginPath(); g.moveTo(6, -30); g.lineTo(-14, 4); g.lineTo(-2, 4); g.lineTo(-8, 30); g.lineTo(16, -6); g.lineTo(3, -6); g.closePath(); g.fill();
  } else if (kind === 'shard') {
    g.fillStyle = '#ffffff';
    g.beginPath(); g.moveTo(0, -30); g.lineTo(13, 0); g.lineTo(0, 30); g.lineTo(-13, 0); g.closePath(); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.16)'; g.beginPath(); g.moveTo(0, -30); g.lineTo(13, 0); g.lineTo(0, 30); g.closePath(); g.fill();
  } else if (kind === 'rock') {
    g.fillStyle = '#ffffff';
    g.beginPath(); g.moveTo(-20, 8); g.lineTo(-12, -16); g.lineTo(6, -22); g.lineTo(22, -6); g.lineTo(18, 16); g.lineTo(-4, 22); g.closePath(); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.beginPath(); g.moveTo(6, -22); g.lineTo(22, -6); g.lineTo(18, 16); g.lineTo(-4, 22); g.lineTo(2, 0); g.closePath(); g.fill();
  } else if (kind === 'arrowUp' || kind === 'arrowDown') {
    g.fillStyle = '#ffffff';
    if (kind === 'arrowDown') g.scale(1, -1);
    g.beginPath(); g.moveTo(0, -26); g.lineTo(24, 0); g.lineTo(9, 0); g.lineTo(9, 24); g.lineTo(-9, 24); g.lineTo(-9, 0); g.lineTo(-24, 0); g.closePath(); g.fill();
  } else if (kind === 'swirl') {
    g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath();
    for (let i = 0; i <= 40; i++) { const a = i * 0.28; const r = 3 + i * 0.58; const x = Math.cos(a) * r; const y = Math.sin(a) * r; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
    g.stroke();
  } else if (kind === 'bubble') {
    g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.fillStyle = 'rgba(255,255,255,0.35)';
    g.beginPath(); g.arc(0, 0, 22, 0, 6.3); g.fill(); g.stroke();
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(-8, -9, 6, 4, -0.7, 0, 6.3); g.fill();
  } else if (kind === 'sweat') {
    g.fillStyle = '#8fd0ff'; g.strokeStyle = '#2a2d3d'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(0, -26); g.bezierCurveTo(8, -10, 18, 0, 18, 11); g.bezierCurveTo(18, 22, 9, 27, 0, 27); g.bezierCurveTo(-9, 27, -18, 22, -18, 11); g.bezierCurveTo(-18, 0, -8, -10, 0, -26); g.fill(); g.stroke();
  } else { // soft dot
    const grd = g.createRadialGradient(0, 0, 0, 0, 0, 30);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.5, 'rgba(255,255,255,0.55)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd; g.fillRect(-32, -32, 64, 64);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  cache[kind] = t;
  return t;
}

export class Fx {
  constructor(parent) {
    this.group = new THREE.Group();
    parent.add(this.group);
    this.items = [];
  }

  // kind: heart | spark | leaf | ring | star | note | dot
  spawn(kind, pos, o = {}) {
    const mat = new THREE.SpriteMaterial({ map: tex(kind), color: o.color || 0xffffff, transparent: true, depthWrite: false, opacity: 1, fog: false, rotation: o.rot || 0 });
    if (o.additive) mat.blending = THREE.AdditiveBlending;
    const s = new THREE.Sprite(mat);
    s.position.copy(pos);
    s.renderOrder = 10;
    this.group.add(s);
    const it = {
      s, mat, t: 0, life: o.life ?? 0.8,
      vel: o.vel ? o.vel.clone() : new THREE.Vector3(),
      grav: o.grav ?? 0, size0: o.size0 ?? 0.3, size1: o.size1 ?? o.size0 ?? 0.3,
      spin: o.spin ?? 0, delay: o.delay ?? 0, fade: o.fade ?? 0.5,
    };
    s.visible = it.delay <= 0;
    s.scale.set(it.size0, it.size0, 1);
    this.items.push(it);
    return it;
  }

  burst(kind, pos, n, o = {}) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + (o.rot || 0) + Math.random() * 0.4;
      const sp = (o.speed ?? 1.6) * (0.65 + Math.random() * 0.7);
      const vel = new THREE.Vector3(Math.cos(a) * sp, (o.up ?? 0.8) * (0.5 + Math.random()), Math.sin(a) * sp * (o.flat ? 0.3 : 1));
      this.spawn(kind, pos, { ...o, vel, delay: o.stagger ? i * o.stagger : 0 });
    }
  }

  update(dt) {
    for (const it of this.items) {
      if (it.delay > 0) { it.delay -= dt; if (it.delay > 0) continue; it.s.visible = true; }
      it.t += dt;
      const k = it.t / it.life;
      if (k >= 1) { it.done = true; continue; }
      it.vel.y += it.grav * dt;
      it.s.position.addScaledVector(it.vel, dt);
      const size = it.size0 + (it.size1 - it.size0) * k;
      it.s.scale.set(size, size, 1);
      it.mat.opacity = k > 1 - it.fade ? (1 - k) / it.fade : 1;
      if (it.spin) it.mat.rotation += it.spin * dt;
    }
    this.items = this.items.filter((it) => {
      if (!it.done) return true;
      this.group.remove(it.s);
      it.mat.dispose();
      return false;
    });
  }

  // removes an effect early (a projectile that has arrived)
  kill(it) {
    it.t = it.life;
  }

  clear() {
    for (const it of this.items) { this.group.remove(it.s); it.mat.dispose(); }
    this.items = [];
  }
}
