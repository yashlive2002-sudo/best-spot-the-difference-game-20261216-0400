// The frame around the two sketches: the rule banner, the set and place, the DIFFERENCES LEFT
// counter, the daylight clock, the PLAN line, the tool bar and the tiles that count the game's
// content. Everything here reads the hunt's state and draws; nothing changes it.
import { DAYLIGHT_START, FIND_BONUS, FLARE_SECONDS, MISS_COST, PANELS, SCORE_FIND, SCORE_STREAK, SET_COUNT, VIEW } from './config.js';
import { DIFF_KINDS, diffCountOf, tierOf } from './differences.js';
import { BIOMES, PLACES } from './places.js';
import { SPECIES_NAMES } from './species.js';
import { daylightFraction } from './game.js';
import { skyColours } from './painter.js';

export const SERIF = 'Georgia, "Times New Roman", serif';
export const SANS = '"Segoe UI", Arial, sans-serif';
export const GOLD = '#f2c35a';
export const PAPER = '#f4e9d4';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, str, x, y, size, colour, { font = SANS, weight = '600', align = 'left', base = 'alphabetic' } = {}) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = base;
  ctx.fillText(str, x, y);
}

function clock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** The backdrop: a dark walnut desk with a warm light falling on the panels. */
export function drawBackdrop(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, '#2a1d16');
  g.addColorStop(1, '#170f0b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.strokeStyle = 'rgba(255,220,180,0.035)';
  ctx.lineWidth = 2;
  for (let y = 8; y < VIEW.h; y += 9) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(400, y + 4, 800, y - 4, VIEW.w, y + 2);
    ctx.stroke();
  }
}

export function drawBanner(ctx) {
  const g = ctx.createLinearGradient(0, 0, VIEW.w, 0);
  g.addColorStop(0, '#8a2a1e');
  g.addColorStop(0.5, '#c8572a');
  g.addColorStop(1, '#8a2a1e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, 34);
  ctx.fillStyle = 'rgba(255,215,140,0.6)';
  ctx.fillRect(0, 34, VIEW.w, 2);
  text(ctx, `THE SUN IS SETTING ON BOTH SKETCHES — EVERY FIND LIFTS IT +${FIND_BONUS} s · EVERY MISS DROPS IT −${MISS_COST} s`, VIEW.w / 2, 23, 17, '#fff1d6', { weight: '700', align: 'center' });
}

export function drawStatus(ctx, state) {
  const set = state.set;
  const place = set.scene.place;
  text(ctx, 'SUNDOWN SKETCHES', 18, 56, 13, GOLD, { font: SERIF, weight: '700' });
  text(ctx, `SET ${state.setIndex + 1} OF ${SET_COUNT} · ${place.name}`, 18, 80, 21, PAPER, { weight: '700' });
  text(ctx, `${place.country} · TIER ${tierOf(state.setIndex) + 1} OF 5 · SCORE ${(state.progress.score + state.setScore).toLocaleString('en-US')} · STREAK ×${state.streak}`, 18, 98, 12.5, '#c9b89a');

  // the counter
  const total = set.diffs.length;
  const left = total - state.found.length;
  roundRect(ctx, 470, 42, 330, 58, 8);
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(242,195,90,0.7)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, String(left), 520, 90, 46, GOLD, { font: SERIF, weight: '700', align: 'center' });
  text(ctx, left === 1 ? 'DIFFERENCE LEFT' : 'DIFFERENCES LEFT', 560, 62, 16, PAPER, { weight: '800' });
  text(ctx, `${state.found.length} of ${total} found · ${state.misses.length} ${state.misses.length === 1 ? 'miss' : 'misses'}`, 560, 95, 12, '#c9b89a');
  for (let k = 0; k < total; k += 1) {
    const x = 566 + k * 22;
    const y = 75;
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    const done = k < state.found.length;
    ctx.fillStyle = done ? GOLD : 'rgba(255,255,255,0.08)';
    ctx.fill();
    ctx.strokeStyle = done ? '#fff1c8' : 'rgba(244,233,212,0.45)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  // the daylight clock: the sky's own colours, the sun riding the bar
  const f = daylightFraction(state);
  const [top, low] = skyColours(set.scene.place, f);
  text(ctx, 'DAYLIGHT', 830, 58, 13, PAPER, { weight: '800' });
  text(ctx, clock(state.light), 1262, 64, 26, f < 0.3 ? '#ff8a6a' : GOLD, { font: SERIF, weight: '700', align: 'right' });
  roundRect(ctx, 830, 68, 350, 14, 7);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fill();
  const g = ctx.createLinearGradient(830, 0, 1180, 0);
  g.addColorStop(0, low);
  g.addColorStop(1, top);
  roundRect(ctx, 830, 68, Math.max(14, 350 * f), 14, 7);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(830 + Math.max(7, 350 * f), 75, 9, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe7a8';
  ctx.fill();
  ctx.strokeStyle = '#c8572a';
  ctx.lineWidth = 2;
  ctx.stroke();
  const frozen = state.frozenUntil - state.time;
  const line = frozen > 0
    ? `FLARE HOLDS THE SUN · ${frozen.toFixed(1)} s`
    : state.flicker ? 'FLICKERING · THE SUN SINKS ×2' : `SUNSET IN ${Math.ceil(state.light)} s · DARK HIDES ${Math.round((1 - f) * 100)}%`;
  text(ctx, line, 830, 99, 12.5, frozen > 0 ? '#9fe0ff' : '#e9c9a0', { weight: '700' });
}

/** The gilt frames and the corner labels of the two panels. */
export function drawPanelFrames(ctx) {
  PANELS.forEach((p, side) => {
    ctx.strokeStyle = '#c99a42';
    ctx.lineWidth = 4;
    ctx.strokeRect(p.x - 2, p.y - 2, p.w + 4, p.h + 4);
    ctx.strokeStyle = 'rgba(255,230,170,0.5)';
    ctx.lineWidth = 1;
    ctx.strokeRect(p.x - 5, p.y - 5, p.w + 10, p.h + 10);
    const label = side === 0 ? 'THE ORIGINAL SKETCH' : 'THE COPY · WHAT CHANGED?';
    ctx.font = `700 12px ${SANS}`;
    const w = ctx.measureText(label).width + 18;
    roundRect(ctx, p.x + 8, p.y + 8, w, 22, 4);
    ctx.fillStyle = 'rgba(28,18,12,0.72)';
    ctx.fill();
    text(ctx, label, p.x + 17, p.y + 23, 12, PAPER, { weight: '700' });
  });
}

export function drawPlan(ctx, state) {
  const left = state.set.diffs.length - state.found.length;
  const nextPoints = SCORE_FIND + state.streak * SCORE_STREAK;
  const up = Math.min(DAYLIGHT_START, state.light + FIND_BONUS);
  const down = Math.max(0, state.light - MISS_COST);
  roundRect(ctx, 16, 546, 1248, 30, 6);
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.fill();
  text(ctx, 'PLAN', 30, 567, 15, GOLD, { weight: '800' });
  text(ctx, `${left} left · a find now → sunset in ${Math.ceil(up)} s, +${nextPoints} pts · a miss → ${Math.ceil(down)} s · BINOCULARS ×${state.hints} · FLARE ×${state.flares}`, 80, 567, 15, PAPER, { weight: '600' });
}

export function drawToolbar(ctx, state) {
  const tools = [
    ['1', `BINOCULARS ×${state.hints}`, 'ring a patch that hides a difference', state.hints > 0],
    ['2', `FLARE ×${state.flares}`, `hold the sun still for ${FLARE_SECONDS} s`, state.flares > 0],
    ['SPACE', 'FLICKER (hold)', 'swap the copy in · sun sinks ×2', true],
    ['CLICK', 'MARK IT', 'mouse, or arrows + Enter · either panel', true],
  ];
  const w = 306;
  tools.forEach(([key, name, sub, live], k) => {
    const x = 16 + k * (w + 8);
    roundRect(ctx, x, 584, w, 54, 6);
    ctx.fillStyle = live ? 'rgba(60,38,24,0.85)' : 'rgba(40,30,24,0.6)';
    ctx.fill();
    ctx.strokeStyle = live ? 'rgba(242,195,90,0.55)' : 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    const kw = key.length > 1 ? 54 : 32;
    roundRect(ctx, x + 10, 595, kw, 32, 5);
    ctx.fillStyle = live ? GOLD : '#6a5a48';
    ctx.fill();
    text(ctx, key, x + 10 + kw / 2, 616, key.length > 1 ? 12 : 18, '#2a1d16', { weight: '800', align: 'center' });
    text(ctx, name, x + kw + 20, 607, 14, live ? PAPER : '#8a7a68', { weight: '800' });
    text(ctx, sub, x + kw + 20, 625, 12, '#c9b89a', { weight: '500' });
  });
}

/** The content counted in big numbers along the bottom. */
export function contentTiles() {
  return [
    [String(PLACES.length), 'REAL PLACES'],
    [String(SET_COUNT), 'SETS'],
    [String(SPECIES_NAMES.length), 'REAL SPECIES'],
    [String(DIFF_KINDS.length), 'DIFFERENCE KINDS'],
    [`${diffCountOf(0)}–${diffCountOf(SET_COUNT - 1)}`, 'DIFFERENCES A SET'],
    ['5', 'DIFFICULTY TIERS'],
    [String(BIOMES.length), 'BIOMES'],
    [String(SET_COUNT * 3), 'STARS'],
  ];
}

export function drawTiles(ctx, y = 648, h = 140) {
  const tiles = contentTiles();
  const w = (VIEW.w - 32 - 7 * 8) / 8;
  tiles.forEach(([big, small], k) => {
    const x = 16 + k * (w + 8);
    roundRect(ctx, x, y, w, h, 6);
    ctx.fillStyle = 'rgba(70,44,26,0.55)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(242,195,90,0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
    text(ctx, big, x + w / 2, y + h * 0.52, Math.min(44, h * 0.36), GOLD, { font: SERIF, weight: '700', align: 'center' });
    text(ctx, small, x + w / 2, y + h * 0.8, 12.5, PAPER, { weight: '800', align: 'center' });
  });
}
