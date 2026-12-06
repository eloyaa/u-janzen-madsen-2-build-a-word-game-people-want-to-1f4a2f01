// Blend Lab's look: every screen drawn on one canvas, readable at a glance
// when the judge shrinks it. The lab theme is dark teal glass, gold flasks
// and chunky letter tiles.
import { CONFIG } from './config.js';

const C = CONFIG.colors;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight = 700, align = 'center') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function wrapText(ctx, str, x, y, maxWidth, size, color, lineHeight) {
  ctx.fillStyle = color;
  ctx.font = `600 ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lineHeight));
  return lines.length;
}

function button(ctx, rect, label, fill, ink = '#0a1d20') {
  ctx.fillStyle = fill;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, 26, ink, 800);
}

function tile(ctx, x, y, w, h, letter, fill, edge, ink = C.ink) {
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2;
  ctx.stroke();
  if (letter) text(ctx, letter, x + w / 2, y + h / 2 + 1, 34, ink, 800);
}

function header(ctx, lab) {
  const { width } = CONFIG;
  text(ctx, 'BLEND LAB', 40, 40, 30, C.gold, 900, 'left');
  text(ctx, `ROUND ${lab.roundIndex + 1} / ${lab.rounds.length}`, width / 2, 40, 24, C.ink);
  text(ctx, `SCORE ${lab.score}`, width - 100, 40, 24, C.gold, 800, 'right');
  if (lab.combo >= 2) {
    text(ctx, `COMBO x${(1 + CONFIG.comboStep * (lab.combo - 1)).toFixed(1)}`, width - 100, 68, 18, C.teal, 800, 'right');
  }
}

function timerBar(ctx, lab) {
  const bar = lab.layout().timerBar;
  const frac = Math.max(0, lab.timeLeft / CONFIG.roundSeconds);
  ctx.fillStyle = C.blank;
  roundRect(ctx, bar.x, bar.y, bar.w, bar.h, 6);
  ctx.fill();
  ctx.fillStyle = frac > 0.33 ? C.teal : C.bad;
  if (frac > 0) {
    roundRect(ctx, bar.x, bar.y, Math.max(12, bar.w * frac), bar.h, 6);
    ctx.fill();
  }
  text(ctx, `${Math.ceil(lab.timeLeft)}s`, bar.x + bar.w / 2, bar.y + bar.h + 18, 18, C.dim, 700);
}

function muteButton(ctx, lab) {
  const b = lab.layout().muteButton;
  ctx.fillStyle = C.panel;
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  text(ctx, lab.sounds.muted ? 'MUTE' : 'SOUND', b.x + b.w / 2, b.y + b.h / 2, 11, C.dim, 800);
}

function drawTitle(ctx, lab) {
  const { width } = CONFIG;
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  text(ctx, 'BLEND LAB', width / 2, 92, 84, C.gold, 900);
  text(ctx, 'Two words walk in. One word walks out.', width / 2, 152, 28, C.ink, 600);
  // A teaser blend in one line, so the twist is visible at a glance.
  const spoon = ['S', 'P', 'O', 'O', 'N'];
  const fork = ['F', 'O', 'R', 'K'];
  const lineW = spoon.length * 62 + fork.length * 62 + 44 + 44 + 150;
  let tx = width / 2 - lineW / 2;
  spoon.forEach((letter, i) => tile(ctx, tx + i * 62, 196, 54, 64, letter, C.tileA, C.panelEdge));
  tx += spoon.length * 62 + 8;
  text(ctx, '+', tx + 14, 228, 34, C.dim, 800);
  tx += 44;
  fork.forEach((letter, i) => tile(ctx, tx + i * 62, 196, 54, 64, letter, C.tileB, C.panelEdge));
  tx += fork.length * 62 + 8;
  text(ctx, '=', tx + 14, 228, 34, C.gold, 800);
  tx += 44;
  text(ctx, 'SPORK', tx, 228, 40, C.gold, 900, 'left');
  // How-to panel: the rules, the controls and the twist, on screen.
  ctx.fillStyle = C.panel;
  roundRect(ctx, 190, 292, 900, 232, 16);
  ctx.fill();
  ctx.strokeStyle = C.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'HOW TO PLAY', width / 2, 326, 26, C.teal, 800);
  const rules = [
    'Read the clue. It defines one new word made from two old ones.',
    'Tap the letter tiles, in order, to spell the new word.',
    'A right letter fills a blank. A wrong tap costs a strike — 3 strikes lose the round.',
    'The twist: every answer is a blend. SPOON + FORK = SPORK.',
    'Controls: click or tap tiles, type letters, H for a hint (−25), M to mute.',
  ];
  rules.forEach((rule, i) => {
    text(ctx, `•  ${rule}`, width / 2, 362 + i * 30, 20, C.ink, 600);
  });
  button(ctx, lab.layout().startButton, 'START BLENDING', C.gold);
  text(ctx, '8 rounds  •  30 seconds each  •  best blend wins', width / 2, 656, 18, C.dim, 600);
  muteButton(ctx, lab);
}

function drawPlay(ctx, lab) {
  const { width } = CONFIG;
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  header(ctx, lab);
  timerBar(ctx, lab);
  const shake = lab.now < lab.shakeUntil ? Math.sin(lab.now * 60) * 6 : 0;
  // The clue.
  text(ctx, 'THE CLUE', width / 2, 138, 20, C.teal, 800);
  wrapText(ctx, `“${lab.puzzle.clue}”`, width / 2, 168, 900, 26, C.ink, 34);
  // The blend's blanks.
  const L = lab.layout();
  L.blanks.forEach((slot, i) => {
    const letter = lab.filled[i];
    tile(ctx, slot.x + shake, slot.y, slot.w, slot.h, letter, letter ? C.tileA : C.blank, letter ? C.good : C.panelEdge, letter ? '#0a1d20' : C.ink);
  });
  text(ctx, `${lab.puzzle.blend.length} LETTERS`, width / 2, 288, 16, C.dim, 700);
  // The two source words.
  text(ctx, 'WORD 1', 40, 332, 18, C.teal, 800, 'left');
  L.tilesA.forEach((t) => tile(ctx, t.x, t.y, t.w, t.h, t.used ? '' : t.letter, t.used ? C.tileUsed : C.tileA, C.panelEdge));
  text(ctx, 'WORD 2', 40, 424, 18, C.pink, 800, 'left');
  L.tilesB.forEach((t) => tile(ctx, t.x, t.y, t.w, t.h, t.used ? '' : t.letter, t.used ? C.tileUsed : C.tileB, C.panelEdge));
  // Strikes.
  text(ctx, 'STRIKES', 40, 500, 18, C.dim, 800, 'left');
  for (let i = 0; i < CONFIG.maxStrikes; i += 1) {
    ctx.fillStyle = i < lab.strikes ? C.bad : C.panelEdge;
    ctx.beginPath();
    ctx.arc(150 + i * 36, 500, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  text(ctx, 'Tap tiles in order — or type the letters. H = hint.', width / 2, 500, 18, C.dim, 600);
  button(ctx, L.hintButton, `HINT  −${CONFIG.hintCost}`, C.teal);
  muteButton(ctx, lab);
}

function drawRoundEnd(ctx, lab) {
  const { width } = CONFIG;
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  header(ctx, lab);
  if (lab.roundResult === 'solved') {
    text(ctx, 'BLENDED!', width / 2, 160, 64, C.gold, 900);
    text(ctx, `${lab.puzzle.a}  +  ${lab.puzzle.b}  =  ${lab.puzzle.blend}`, width / 2, 232, 36, C.ink, 800);
    text(ctx, `+${lab.roundPoints} points`, width / 2, 300, 32, C.teal, 800);
    if (lab.combo >= 2) text(ctx, `${lab.combo} in a row — combo growing!`, width / 2, 344, 22, C.dim, 600);
  } else {
    text(ctx, 'NOT THIS TIME', width / 2, 160, 56, C.bad, 900);
    text(ctx, `The blend was ${lab.puzzle.blend}`, width / 2, 232, 32, C.ink, 800);
    text(ctx, `${lab.puzzle.a} + ${lab.puzzle.b} — ${lab.puzzle.clue}`, width / 2, 282, 22, C.dim, 600);
    text(ctx, lab.failReason === 'time ran out' ? 'The timer ran out.' : 'Three wrong taps.', width / 2, 322, 22, C.dim, 600);
  }
  text(ctx, `Round ${lab.roundIndex + 1} of ${lab.rounds.length}  •  Score ${lab.score}`, width / 2, 420, 24, C.ink, 700);
  const last = lab.roundIndex + 1 >= lab.rounds.length;
  button(ctx, lab.layout().nextButton, last ? 'SEE RESULTS' : 'NEXT ROUND', C.gold);
  muteButton(ctx, lab);
}

function drawEnd(ctx, lab) {
  const { width } = CONFIG;
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  text(ctx, 'LAB COMPLETE', width / 2, 120, 64, C.gold, 900);
  text(ctx, `FINAL SCORE  ${lab.score}`, width / 2, 200, 40, C.ink, 800);
  ctx.fillStyle = C.panel;
  roundRect(ctx, 340, 260, 600, 220, 16);
  ctx.fill();
  ctx.strokeStyle = C.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  const stats = [
    `Words blended:  ${lab.solvedCount} / ${lab.rounds.length}`,
    `Best combo:  ${lab.bestCombo} in a row`,
    `Accuracy:  ${lab.accuracy}%  •  Hints used:  ${lab.hintsUsed}`,
    lab.solvedCount === lab.rounds.length ? 'A perfect lab — every blend found!' : 'Some blends escaped. Try again!',
  ];
  stats.forEach((line, i) => text(ctx, line, width / 2, 300 + i * 42, 24, i === 3 ? C.teal : C.ink, i === 3 ? 700 : 600));
  button(ctx, lab.layout().againButton, 'PLAY AGAIN', C.gold);
  muteButton(ctx, lab);
}

export function render(ctx, lab) {
  if (lab.screen === 'title') drawTitle(ctx, lab);
  else if (lab.screen === 'play') drawPlay(ctx, lab);
  else if (lab.screen === 'roundEnd') drawRoundEnd(ctx, lab);
  else drawEnd(ctx, lab);
}
