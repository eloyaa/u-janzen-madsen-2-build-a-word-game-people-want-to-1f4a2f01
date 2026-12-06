// Blend Lab's rules: eight rounds, two words in, one word out. The player
// taps letter tiles from the two source words, in the order the blend spells
// them. A right letter fills the next blank; a wrong tap costs a strike; three
// strikes or an empty timer loses the round. Hints reveal a letter for points.
import { CONFIG } from './config.js';
import { PUZZLES } from './words.js';
import { mulberry32, shuffle } from './random.js';
import { Sounds } from './audio.js';

const TILE_W = 54;
const TILE_H = 64;
const TILE_GAP = 8;

export class BlendLab {
  constructor() {
    this.sounds = new Sounds();
    this.screen = 'title';
    this.seed = 1;
    this.rounds = [];
    this.roundIndex = 0;
    this.puzzle = null;
    this.tilesA = [];
    this.tilesB = [];
    this.filled = [];
    this.nextSlot = 0;
    this.strikes = 0;
    this.timeLeft = CONFIG.roundSeconds;
    this.score = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.solvedCount = 0;
    this.correctTaps = 0;
    this.totalTaps = 0;
    this.roundPoints = 0;
    this.roundResult = null;
    this.hintsUsed = 0;
    this.shakeUntil = 0;
    this.now = 0;
  }

  startGame(seed) {
    this.seed = seed ?? Math.floor(Math.random() * 1000000);
    const rng = mulberry32(this.seed);
    this.rounds = shuffle(PUZZLES, rng).slice(0, CONFIG.roundsPerGame);
    this.roundIndex = 0;
    this.score = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.solvedCount = 0;
    this.correctTaps = 0;
    this.totalTaps = 0;
    this.hintsUsed = 0;
    this.beginRound();
  }

  beginRound() {
    this.puzzle = this.rounds[this.roundIndex];
    this.tilesA = this.puzzle.a.split('').map((letter, i) => ({ letter, word: 'a', index: i, used: false }));
    this.tilesB = this.puzzle.b.split('').map((letter, i) => ({ letter, word: 'b', index: i, used: false }));
    this.filled = Array(this.puzzle.blend.length).fill(null);
    this.nextSlot = 0;
    this.strikes = 0;
    this.timeLeft = CONFIG.roundSeconds;
    this.roundPoints = 0;
    this.roundResult = null;
    this.screen = 'play';
  }

  nextNeededLetter() {
    return this.puzzle ? this.puzzle.blend[this.nextSlot] : null;
  }

  // The player picked a tile. A tile whose letter is the next one the blend
  // needs fills the blank; any other pick is a strike.
  pickTile(word, index) {
    if (this.screen !== 'play') return;
    const tiles = word === 'a' ? this.tilesA : this.tilesB;
    const tile = tiles[index];
    if (!tile || tile.used) return;
    this.totalTaps += 1;
    if (tile.letter === this.nextNeededLetter()) {
      tile.used = true;
      this.filled[this.nextSlot] = tile.letter;
      this.nextSlot += 1;
      this.correctTaps += 1;
      this.sounds.good();
      if (this.nextSlot >= this.puzzle.blend.length) this.solveRound();
    } else {
      this.strikes += 1;
      this.shakeUntil = this.now + 0.25;
      this.sounds.bad();
      if (this.strikes >= CONFIG.maxStrikes) this.failRound('three wrong taps');
    }
  }

  // Typing a letter taps the first unused tile carrying it.
  typeLetter(letter) {
    if (this.screen !== 'play') return;
    const upper = letter.toUpperCase();
    const tile = [...this.tilesA, ...this.tilesB].find((t) => !t.used && t.letter === upper);
    if (!tile) return;
    this.pickTile(tile.word, tile.index);
  }

  useHint() {
    if (this.screen !== 'play' || this.nextSlot >= this.puzzle.blend.length) return;
    const wanted = this.nextNeededLetter();
    const tile = [...this.tilesA, ...this.tilesB].find((t) => !t.used && t.letter === wanted);
    if (!tile) return;
    this.score = Math.max(0, this.score - CONFIG.hintCost);
    this.hintsUsed += 1;
    tile.used = true;
    this.filled[this.nextSlot] = tile.letter;
    this.nextSlot += 1;
    this.sounds.tap();
    if (this.nextSlot >= this.puzzle.blend.length) this.solveRound();
  }

  solveRound() {
    const timeBonus = Math.ceil(this.timeLeft) * CONFIG.timeBonusPerSecond;
    const multiplier = 1 + CONFIG.comboStep * this.combo;
    this.roundPoints = Math.round((CONFIG.basePoints + timeBonus) * multiplier);
    this.score += this.roundPoints;
    this.combo += 1;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    this.solvedCount += 1;
    this.roundResult = 'solved';
    this.screen = 'roundEnd';
    this.sounds.win();
  }

  failRound(why) {
    this.roundResult = 'failed';
    this.roundPoints = 0;
    this.combo = 0;
    this.screen = 'roundEnd';
    this.sounds.lose();
    this.failReason = why;
  }

  advance() {
    if (this.screen !== 'roundEnd') return;
    this.roundIndex += 1;
    if (this.roundIndex >= this.rounds.length) {
      this.screen = 'end';
    } else {
      this.beginRound();
    }
  }

  tick(dt) {
    this.now += dt;
    if (this.screen !== 'play') return;
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.failRound('time ran out');
    }
  }

  get accuracy() {
    return this.totalTaps === 0 ? 100 : Math.round((100 * this.correctTaps) / this.totalTaps);
  }

  // Where everything sits on the 1280x720 canvas, shared by the renderer and
  // the click handling so a tap always lands where the eye sees the tile.
  layout() {
    const { width, height } = CONFIG;
    const center = (count) => (width - (count * TILE_W + (count - 1) * TILE_GAP)) / 2;
    const tilesA = this.tilesA.map((tile, i) => ({
      ...tile, x: center(this.tilesA.length) + i * (TILE_W + TILE_GAP), y: 300, w: TILE_W, h: TILE_H,
    }));
    const tilesB = this.tilesB.map((tile, i) => ({
      ...tile, x: center(this.tilesB.length) + i * (TILE_W + TILE_GAP), y: 392, w: TILE_W, h: TILE_H,
    }));
    const blanks = this.puzzle
      ? this.puzzle.blend.split('').map((letter, i) => ({
          letter,
          x: center(this.puzzle.blend.length) + i * (TILE_W + TILE_GAP),
          y: 196, w: TILE_W, h: TILE_H,
        }))
      : [];
    return {
      tilesA,
      tilesB,
      blanks,
      startButton: { x: width / 2 - 130, y: 560, w: 260, h: 64 },
      hintButton: { x: width - 220, y: 560, w: 180, h: 52 },
      nextButton: { x: width / 2 - 130, y: 560, w: 260, h: 64 },
      againButton: { x: width / 2 - 130, y: 560, w: 260, h: 64 },
      muteButton: { x: width - 64, y: 16, w: 48, h: 48 },
      timerBar: { x: 40, y: 84, w: width - 80, h: 12 },
    };
  }

  // A click on the canvas: buttons first, then letter tiles.
  click(x, y) {
    this.sounds.unlock();
    const L = this.layout();
    const inside = (r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    if (inside(L.muteButton)) {
      this.sounds.toggleMute();
      return;
    }
    if (this.screen === 'title' && inside(L.startButton)) {
      this.sounds.tap();
      this.startGame();
      return;
    }
    if (this.screen === 'roundEnd' && inside(L.nextButton)) {
      this.sounds.tap();
      this.advance();
      return;
    }
    if (this.screen === 'end' && inside(L.againButton)) {
      this.sounds.tap();
      this.startGame();
      return;
    }
    if (this.screen === 'play') {
      if (inside(L.hintButton)) {
        this.useHint();
        return;
      }
      for (const tile of [...L.tilesA, ...L.tilesB]) {
        if (inside(tile)) {
          this.pickTile(tile.word, tile.index);
          return;
        }
      }
    }
  }

  key(keyName) {
    this.sounds.unlock();
    if (keyName === 'm' || keyName === 'M') {
      this.sounds.toggleMute();
      return;
    }
    if (this.screen === 'title' && (keyName === 'Enter' || keyName === ' ')) {
      this.startGame();
      return;
    }
    if (this.screen === 'roundEnd' && (keyName === 'Enter' || keyName === ' ')) {
      this.advance();
      return;
    }
    if (this.screen === 'end' && (keyName === 'Enter' || keyName === ' ')) {
      this.startGame();
      return;
    }
    if (this.screen === 'play') {
      if (keyName === 'h' || keyName === 'H') {
        this.useHint();
        return;
      }
      if (/^[a-zA-Z]$/.test(keyName)) this.typeLetter(keyName);
    }
  }

  // A small plain object for the probe driver and the screenshot staging.
  snapshot() {
    return {
      screen: this.screen,
      round: this.roundIndex + 1,
      rounds: this.rounds.length,
      score: this.score,
      combo: this.combo,
      strikes: this.strikes,
      timeLeft: Math.round(this.timeLeft * 10) / 10,
      filled: this.filled.join(''),
      blend: this.puzzle ? this.puzzle.blend : null,
      result: this.roundResult,
      solved: this.solvedCount,
    };
  }
}
