// A tiny "script runner" for animations and the battle story.
// A script is a generator function. Inside it you write:
//   yield 0.5            wait half a second
//   yield 'frame'        wait for the next frame
//   yield () => cond     wait until the function returns true
//   yield handle         wait until handle.done is true (another Script)
//   yield* other()       run another generator and continue when it ends
// It runs on the game's fixed clock, so tests that step the game by hand see exactly the same thing as players.
export class Script {
  constructor(gen) {
    this.gen = gen;
    this.wait = null;
    this.left = null;
    this.done = false;
    this.value = undefined;
  }

  tick(dt) {
    let first = true;
    for (let guard = 0; guard < 400 && !this.done; guard++) {
      const w = this.wait;
      if (w !== null) {
        if (w === 'frame') { this.wait = null; if (!first) return; }
        else if (typeof w === 'number') {
          if (this.left === null) this.left = w;
          if (first) this.left -= dt;
          if (this.left > 0) return;
          this.left = null;
          this.wait = null;
        } else if (typeof w === 'function') {
          if (!w()) return;
          this.wait = null;
        } else if (w && 'done' in w) {
          if (!w.done) return;
          this.wait = null;
        } else this.wait = null;
      }
      first = false;
      const r = this.gen.next();
      if (r.done) { this.done = true; this.value = r.value; return; }
      this.wait = r.value ?? null;
    }
  }
}

// easing functions for k in 0..1
export const ease = {
  linear: (k) => k,
  out: (k) => 1 - (1 - k) ** 3,
  in: (k) => k * k,
  inOut: (k) => (k < 0.5 ? 2 * k * k : 1 - ((-2 * k + 2) ** 2) / 2),
  back: (k) => { const c = 1.70158; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; },
  bounce: (k) => { const n = 7.5625; const d = 2.75; if (k < 1 / d) return n * k * k; if (k < 2 / d) { k -= 1.5 / d; return n * k * k + 0.75; } if (k < 2.5 / d) { k -= 2.25 / d; return n * k * k + 0.9375; } k -= 2.625 / d; return n * k * k + 0.984375; },
};
export const lerp = (a, b, k) => a + (b - a) * k;
