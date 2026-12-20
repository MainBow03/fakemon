// Keyboard + touch input.
// The rest of the game only asks for actions ("up", "confirm"...), never for raw keys.

const KEYS = {
  ArrowUp: 'up', w: 'up', W: 'up',
  ArrowDown: 'down', s: 'down', S: 'down',
  ArrowLeft: 'left', a: 'left', A: 'left',
  ArrowRight: 'right', d: 'right', D: 'right',
  z: 'confirm', Z: 'confirm', Enter: 'confirm', ' ': 'confirm',
  x: 'cancel', X: 'cancel', Escape: 'menu', Backspace: 'cancel',
  m: 'menu', M: 'menu', Tab: 'menu',
  Shift: 'run',
  c: 'companion', C: 'companion',
  F3: 'debug', '`': 'debug',
};

// Holding X also runs (like the B button on a handheld).
// Escape opens the menu in the overworld and also goes back inside menus.
const EXTRA = { x: ['run'], X: ['run'], Escape: ['cancel'] };

const DIRECTIONS = ['up', 'down', 'left', 'right'];

export class Input {
  constructor(target = window) {
    this.sources = {}; // action -> Set of who is holding it (keys or "touch")
    this.justPressed = new Set();
    this.dirStack = []; // most recently pressed direction is last

    target.addEventListener('keydown', (e) => {
      const acts = this.actionsFor(e.key);
      if (!acts.length) return;
      e.preventDefault();
      if (e.repeat) return;
      acts.forEach((a) => this.press(a, 'key:' + e.key));
    });
    target.addEventListener('keyup', (e) => {
      this.actionsFor(e.key).forEach((a) => this.release(a, 'key:' + e.key));
    });
    window.addEventListener('blur', () => this.releaseAll());
  }

  actionsFor(key) {
    const list = [];
    if (KEYS[key]) list.push(KEYS[key]);
    if (EXTRA[key]) list.push(...EXTRA[key]);
    return list;
  }

  press(action, who = 'script') {
    const set = (this.sources[action] ||= new Set());
    const wasDown = set.size > 0;
    set.add(who);
    if (!wasDown) {
      this.justPressed.add(action);
      if (DIRECTIONS.includes(action)) {
        this.dirStack = this.dirStack.filter((d) => d !== action);
        this.dirStack.push(action);
      }
    }
  }

  release(action, who = 'script') {
    const set = this.sources[action];
    if (!set) return;
    set.delete(who);
    if (set.size === 0 && DIRECTIONS.includes(action)) {
      this.dirStack = this.dirStack.filter((d) => d !== action);
    }
  }

  releaseAll() {
    this.sources = {};
    this.dirStack = [];
  }

  isDown(action) {
    const set = this.sources[action];
    return Boolean(set && set.size > 0);
  }

  // True only during the frame in which the action went down.
  pressed(action) {
    return this.justPressed.has(action);
  }

  // The direction the player is asking for (the most recently pressed one still held).
  heldDir() {
    for (let i = this.dirStack.length - 1; i >= 0; i--) {
      if (this.isDown(this.dirStack[i])) return this.dirStack[i];
    }
    return null;
  }

  endFrame() {
    this.justPressed.clear();
  }
}

// On-screen buttons for phones and tablets: any element with data-action="..."
export function bindTouchButtons(input, root = document) {
  root.querySelectorAll('[data-action]').forEach((el) => {
    const action = el.dataset.action;
    const who = 'touch:' + action;
    const down = (e) => {
      e.preventDefault();
      el.classList.add('on');
      input.press(action, who);
      if (action === 'cancel') input.press('run', who);
    };
    const up = (e) => {
      e.preventDefault();
      el.classList.remove('on');
      input.release(action, who);
      if (action === 'cancel') input.release('run', who);
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', up);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  });
}
