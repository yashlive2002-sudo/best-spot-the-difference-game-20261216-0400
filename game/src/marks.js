// What a hunt draws on top of the sketches, in scene units: a gold ring and a numbered seal on
// each find (popping in, with a burst of sparks), its label on the copy, a red cross where a click
// missed, the BINOCULARS ring, the differences lost to the dark, and the twin crosshair that shows
// the same spot in both panels.
import { SCENE } from './config.js';
import { GOLD, SANS, roundRect } from './hud.js';

const POP = 0.35;

function tag(ctx, str, cx, cy, colour, back) {
  ctx.font = `800 11px ${SANS}`;
  const w = ctx.measureText(str).width + 12;
  const x = Math.max(4, Math.min(SCENE.w - w - 4, cx - w / 2));
  const y = Math.max(4, Math.min(SCENE.h - 20, cy));
  roundRect(ctx, x, y, w, 17, 4);
  ctx.fillStyle = back;
  ctx.fill();
  ctx.fillStyle = colour;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x + 6, y + 9);
}

function ring(ctx, cx, cy, r, colour, width, dash = null) {
  ctx.save();
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(20,12,6,0.65)';
  ctx.lineWidth = width + 3;
  ctx.stroke();
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.restore();
}

/** Draws every mark of the hunt on one panel; `side` 1 is the copy, which carries the labels. */
export function drawMarks(ctx, state, side, cursor) {
  const diffs = state.set.diffs;
  const now = state.time;
  if (state.result && !state.result.won) {
    diffs.forEach((d, index) => {
      if (state.found.some((f) => f.index === index)) return;
      ring(ctx, d.cx, d.cy, d.r + 4, '#ff6a5a', 2.5, [6, 5]);
      if (side === 1) tag(ctx, `LOST TO DUSK · ${d.label}`, d.cx, d.cy + d.r + 6, '#ffe3dc', 'rgba(120,20,16,0.85)');
    });
  }
  state.found.forEach((f, order) => {
    const d = diffs[f.index];
    const age = now - f.t;
    const grow = age < POP ? 1 + (1 - age / POP) * 0.8 : 1;
    const r = (d.r + 5) * grow;
    ctx.save();
    ctx.shadowColor = 'rgba(255,210,110,0.9)';
    ctx.shadowBlur = 10;
    ring(ctx, d.cx, d.cy, r, GOLD, 3);
    ctx.restore();
    const bx = d.cx + r * 0.72;
    const by = d.cy - r * 0.72;
    ctx.beginPath();
    ctx.arc(bx, by, 8, 0, Math.PI * 2);
    ctx.fillStyle = GOLD;
    ctx.fill();
    ctx.fillStyle = '#2a1d16';
    ctx.font = `800 10px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(order + 1), bx, by + 0.5);
    if (side === 1) tag(ctx, d.label, d.cx, d.cy + r + 4, '#2a1d16', 'rgba(242,195,90,0.92)');
    if (age < 0.9) sparks(ctx, d.cx, d.cy, r, age);
  });
  if (state.hint) {
    const h = state.hint;
    const pulse = 1 + Math.sin(now * 6) * 0.05;
    ring(ctx, h.cx, h.cy, h.r * pulse, '#8fe3ff', 2.5, [8, 6]);
    if (side === 0) tag(ctx, `BINOCULARS · ${Math.ceil(h.until - now)} s`, h.cx, h.cy - h.r - 22, '#0d2530', 'rgba(143,227,255,0.9)');
  }
  for (const m of state.misses) {
    const age = now - m.t;
    if (age > 1.4) continue;
    ctx.globalAlpha = 1 - age / 1.4;
    ctx.strokeStyle = '#ff5a4a';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(m.x - 9, m.y - 9);
    ctx.lineTo(m.x + 9, m.y + 9);
    ctx.moveTo(m.x + 9, m.y - 9);
    ctx.lineTo(m.x - 9, m.y + 9);
    ctx.stroke();
    if (side === 1) tag(ctx, '−4 s DAYLIGHT', m.x, m.y + 12, '#fff', 'rgba(160,30,20,0.9)');
    ctx.globalAlpha = 1;
  }
  if (cursor && cursor.visible) {
    ctx.strokeStyle = side === cursor.side ? 'rgba(255,255,255,0.85)' : 'rgba(255,240,200,0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cursor.x, cursor.y, 12, 0, Math.PI * 2);
    ctx.moveTo(cursor.x - 18, cursor.y);
    ctx.lineTo(cursor.x - 6, cursor.y);
    ctx.moveTo(cursor.x + 6, cursor.y);
    ctx.lineTo(cursor.x + 18, cursor.y);
    ctx.moveTo(cursor.x, cursor.y - 18);
    ctx.lineTo(cursor.x, cursor.y - 6);
    ctx.moveTo(cursor.x, cursor.y + 6);
    ctx.lineTo(cursor.x, cursor.y + 18);
    ctx.stroke();
  }
}

function sparks(ctx, cx, cy, r, age) {
  const t = age / 0.9;
  ctx.fillStyle = `rgba(255,236,170,${1 - t})`;
  for (let k = 0; k < 12; k += 1) {
    const a = (k / 12) * Math.PI * 2 + k;
    const d = r + 6 + t * 26;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 2.4 * (1 - t) + 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
}
