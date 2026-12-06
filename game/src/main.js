// Blend Lab's bootstrap: one canvas, one game loop, one state object the
// probe driver reads back to prove each screenshot's scene is real.
import { CONFIG } from './config.js';
import { BlendLab } from './game.js';
import { attachInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = CONFIG.width;
canvas.height = CONFIG.height;
const ctx = canvas.getContext('2d');

const lab = new BlendLab();
attachInput(canvas, lab);
window.__blendLab = lab;

const staged = stageShot(lab, new URLSearchParams(window.location.search));
if (!staged) lab.screen = 'title';

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  lab.tick(dt);
  render(ctx, lab);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
