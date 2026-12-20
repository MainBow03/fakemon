// The 3D side of the game: one renderer, and a "mode" that says what is on the screen.
//   none   nothing yet     world   the map you walk in     stage   the character creator     battle   a fight
import { Engine } from './engine.js';
import { CreatureTextures } from './textures.js';
import { WorldView } from './worldview.js';
import { StageView } from './stage.js';
import { BattleView } from '../battle/battle-view.js';

export class GameView {
  constructor(canvas, { lowfx = false } = {}) {
    const qs = new URLSearchParams(location.search);
    const forced = qs.get('fx');
    const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    const quality = lowfx || forced === 'off' ? 'off'
      : forced === 'medium' || forced === 'high' ? forced
        : (coarse || (navigator.hardwareConcurrency || 8) <= 4 ? 'medium' : 'high');
    this.engine = new Engine(canvas, { shadows: !lowfx, quality });
    this.textures = new CreatureTextures();
    this.world = new WorldView(this.engine, this.textures);
    this.stage = new StageView(this.engine);
    this.battle = new BattleView(this.engine, this.textures);
    this.mode = 'none';
    addEventListener('resize', () => this.engine.resize());
  }

  setMode(mode) {
    this.mode = mode;
    this.world.show(mode === 'world');
    this.stage.show(mode === 'stage');
    if (this.battle) this.battle.show(mode === 'battle');
    if (mode !== 'stage') this.engine.screenCenter = null;
    if (mode === 'world') this.engine.custom = null;
  }

  update(dt, game) {
    const e = this.engine;
    if (this.mode === 'world') this.world.sync(game.world, game.state, dt);
    else if (this.mode === 'stage') this.stage.update(dt);
    e.apply(dt);
    e.render();
  }
}
