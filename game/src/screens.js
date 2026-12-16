// The screens around the hunt: the title card, the result card at the end of a set, the pause
// card and the field journal of every species logged, with each place's stars.
import { DAYLIGHT_START, FIND_BONUS, MISS_COST, SET_COUNT, VIEW } from './config.js';
import { GOLD, PAPER, SERIF, drawBanner, drawTiles, roundRect, text } from './hud.js';
import { PLACES } from './places.js';
import { FORM_QUAD, SPECIES, SPECIES_NAMES } from './species.js';
import { drawSpeciesIcon } from './sprites.js';

function card(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 30;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = 'rgba(30,20,14,0.92)';
  ctx.fill();
  ctx.restore();
  roundRect(ctx, x, y, w, h, 12);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function stars(ctx, count, cx, y, size) {
  for (let k = 0; k < 3; k += 1) {
    const x = cx + (k - 1) * size * 1.3;
    ctx.beginPath();
    for (let p = 0; p < 10; p += 1) {
      const a = -Math.PI / 2 + (p * Math.PI) / 5;
      const r = p % 2 ? size * 0.42 : size;
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = k < count ? GOLD : 'rgba(255,255,255,0.12)';
    ctx.fill();
  }
}

export function drawTitle(ctx, state) {
  card(ctx, 300, 150, 680, 360);
  text(ctx, 'SUNDOWN SKETCHES', 640, 215, 48, GOLD, { font: SERIF, weight: '700', align: 'center' });
  text(ctx, 'Two field sketches of eight real places. Spot what changed in the copy', 640, 252, 17, PAPER, { align: 'center', weight: '500' });
  text(ctx, 'before the sun goes down on both of them.', 640, 274, 17, PAPER, { align: 'center', weight: '500' });
  const rules = [
    `${DAYLIGHT_START} s of daylight a set · every find lifts the sun +${FIND_BONUS} s · every miss drops it −${MISS_COST} s`,
    'Every changed animal is a real species, logged in your field journal',
    '1 BINOCULARS · 2 FLARE · hold SPACE to FLICKER · Esc pauses · J journal',
  ];
  rules.forEach((r, k) => text(ctx, r, 640, 318 + k * 26, 14.5, '#e9c9a0', { align: 'center', weight: '600' }));
  const blink = Math.floor(performance.now() / 600) % 2 === 0;
  text(ctx, `ENTER or CLICK — begin SET ${state.setIndex + 1} OF ${SET_COUNT}`, 640, 444, 20, blink ? '#fff1d6' : GOLD, { align: 'center', weight: '800' });
  text(ctx, `${state.progress.journal.length} of ${SPECIES_NAMES.length} species logged · score ${state.progress.score.toLocaleString('en-US')}`, 640, 478, 13, '#c9b89a', { align: 'center' });
}

export function drawResult(ctx, state) {
  const r = state.result;
  const set = state.set;
  // the card sits under the panels, so every ring (found and lost) stays in view above it
  card(ctx, 16, 550, 1248, 238);
  const head = r.won ? 'FOUND BEFORE DARK' : 'NIGHTFALL';
  text(ctx, head, 220, 612, 40, r.won ? GOLD : '#ff8a6a', { font: SERIF, weight: '700', align: 'center' });
  text(ctx, `SET ${state.setIndex + 1} · ${set.scene.place.name}, ${set.scene.place.country}`, 220, 642, 15, PAPER, { align: 'center', weight: '700' });
  stars(ctx, r.stars, 220, 690, 24);
  text(ctx, r.won ? `${r.stars} OF 3 STARS` : 'NO STARS · TRY AGAIN', 220, 742, 14, '#c9b89a', { align: 'center', weight: '700' });
  const rows = [
    ['FOUND', `${state.found.length} OF ${set.diffs.length}`, r.left ? `${r.left} LOST TO DUSK (RED RINGS)` : 'EVERY DIFFERENCE'],
    ['DAYLIGHT LEFT', `${Math.round(r.light)} s`, r.won ? `= +${r.bonus} PTS` : 'THE SUN WENT DOWN BEHIND THE SHORE'],
    ['SET SCORE', state.setScore.toLocaleString('en-US'), `BEST STREAK ×${state.bestStreak} · ${state.misses.length} MISSES`],
  ];
  rows.forEach(([label, big, sub], k) => {
    const y = 600 + k * 52;
    text(ctx, label, 450, y, 13, '#c9b89a', { weight: '800' });
    text(ctx, big, 450, y + 30, 28, GOLD, { font: SERIF, weight: '700' });
    text(ctx, sub, 600, y + 26, 15, PAPER, { weight: '700' });
  });
  text(ctx, 'NEW IN THE FIELD JOURNAL', 940, 600, 13, '#9fe0b0', { weight: '800' });
  const logged = state.logged.length ? state.logged.slice(0, 4) : ['no new species this set'];
  logged.forEach((name, k) => text(ctx, `• ${name}`, 940, 626 + k * 22, 15, PAPER, { weight: '700' }));
  text(ctx, r.won ? 'ENTER next set · R replay · J journal' : 'ENTER or R try again · J journal', 940, 760, 15, '#fff1d6', { weight: '800' });
}

export function drawPaused(ctx) {
  card(ctx, 460, 250, 360, 150);
  text(ctx, 'PAUSED', 640, 310, 34, GOLD, { font: SERIF, weight: '700', align: 'center' });
  text(ctx, 'the sun waits · Esc or Enter to go on', 640, 350, 15, PAPER, { align: 'center' });
}

const iconCache = new Map();

/** A species drawn to fit a card, in colour once logged, as a dark shape until then. */
function speciesIcon(name, known) {
  const key = `${name}|${known}`;
  if (iconCache.has(key)) return iconCache.get(key);
  const c = document.createElement('canvas');
  c.width = 120;
  c.height = 70;
  const ctx = c.getContext('2d');
  const sp = SPECIES[name];
  let scale = 1.5;
  if (sp.form === FORM_QUAD) scale = Math.min(1.5, 70 / ((sp.len + 14) * sp.size), 56 / ((sp.h + sp.leg + sp.neck) * sp.size));
  else if (sp.form === 'wade') scale = 1.25;
  drawSpeciesIcon(ctx, name, 60, 66, scale);
  if (!known) {
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = '#3a2a1e';
    ctx.fillRect(0, 0, c.width, c.height);
  }
  iconCache.set(key, c);
  return c;
}

export function drawJournal(ctx, progress) {
  drawBanner(ctx);
  const known = new Set(progress.journal);
  text(ctx, 'FIELD JOURNAL', 18, 74, 30, GOLD, { font: SERIF, weight: '700' });
  text(ctx, `${known.size} OF ${SPECIES_NAMES.length} REAL SPECIES LOGGED · find a changed animal to log it`, 300, 72, 16, PAPER, { weight: '700' });
  text(ctx, 'Esc / J back', 1262, 72, 14, '#c9b89a', { align: 'right' });
  const cols = 9;
  const w = (VIEW.w - 32 - (cols - 1) * 6) / cols;
  const h = 84;
  SPECIES_NAMES.forEach((name, k) => {
    const x = 16 + (k % cols) * (w + 6);
    const y = 92 + Math.floor(k / cols) * (h + 6);
    const have = known.has(name);
    roundRect(ctx, x, y, w, h, 6);
    ctx.fillStyle = have ? 'rgba(236,220,190,0.92)' : 'rgba(60,42,30,0.7)';
    ctx.fill();
    ctx.drawImage(speciesIcon(name, have), x + w / 2 - 60, y + 2);
    text(ctx, name.length > 20 ? `${name.slice(0, 19)}…` : name, x + w / 2, y + h - 7, 10, have ? '#2a1d16' : '#8a7a68', { align: 'center', weight: '800' });
  });
  // each place's stars
  const pw = (VIEW.w - 32 - 7 * 8) / 8;
  PLACES.forEach((place, k) => {
    const x = 16 + k * (pw + 8);
    let got = 0;
    for (let s = k; s < SET_COUNT; s += PLACES.length) got += progress.stars[s] ?? 0;
    roundRect(ctx, x, 640, pw, 150, 6);
    ctx.fillStyle = 'rgba(70,44,26,0.55)';
    ctx.fill();
    text(ctx, place.name.split(',')[0], x + pw / 2, 668, 13, PAPER, { align: 'center', weight: '800' });
    text(ctx, place.country, x + pw / 2, 686, 11, '#c9b89a', { align: 'center', weight: '600' });
    text(ctx, `${got}`, x + pw / 2, 736, 38, GOLD, { font: SERIF, weight: '700', align: 'center' });
    text(ctx, `OF ${(SET_COUNT / PLACES.length) * 3} STARS`, x + pw / 2, 762, 11, PAPER, { align: 'center', weight: '700' });
  });
}

export { drawTiles };
