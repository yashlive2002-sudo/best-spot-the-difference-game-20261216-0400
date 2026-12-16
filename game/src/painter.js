// Paints a sketch in two parts. bakeLand paints everything that never changes (mountains, shores,
// water tint and reflections, every item) once into an offscreen layer whose sky is left clear.
// paintSketch then draws, each frame, the sky for the current daylight, the sinking sun and its
// path on the water, lays the baked land over it and darkens the whole as dusk falls.
import { SCENE } from './config.js';
import { BIOME_COAST, BIOME_GARDEN, BIOME_SAVANNA, daySky } from './places.js';
import { createRandom } from './random.js';
import { drawItem } from './sprites.js';

function mix(a, b, t) {
  const pa = Number.parseInt(a.slice(1), 16);
  const pb = Number.parseInt(b.slice(1), 16);
  const ch = (shift) => Math.round(((pa >> shift) & 255) * (1 - t) + ((pb >> shift) & 255) * t);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

function mixHex(a, b, t) {
  const pa = Number.parseInt(a.slice(1), 16);
  const pb = Number.parseInt(b.slice(1), 16);
  const ch = (shift) => Math.round(((pa >> shift) & 255) * (1 - t) + ((pb >> shift) & 255) * t);
  return `#${[ch(16), ch(8), ch(0)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

const GOLDEN = ['#e2865a', '#ffd38a'];
const DUSK = ['#2c2c62', '#e2685a'];
const NIGHT = ['#0e1230', '#3a2c58'];

/** The sky's top and horizon colours at daylight fraction f (1 = full day, 0 = nightfall). */
export function skyColours(place, f) {
  const day = daySky(place);
  if (f >= 0.7) {
    const t = (1 - f) / 0.3;
    return [mixHex(day[0], GOLDEN[0], t * 0.6), mixHex(day[1], GOLDEN[1], t)];
  }
  const golden = [mixHex(day[0], GOLDEN[0], 0.6), GOLDEN[1]];
  if (f >= 0.35) {
    const t = (0.7 - f) / 0.35;
    return [mixHex(golden[0], DUSK[0], t), mixHex(golden[1], DUSK[1], t)];
  }
  const t = (0.35 - Math.max(0, f)) / 0.35;
  return [mixHex(DUSK[0], NIGHT[0], t), mixHex(DUSK[1], NIGHT[1], t)];
}

function ridgePoints(rng, baseY, height, step, jag) {
  const points = [];
  const p1 = rng.range(0, 6);
  const p2 = rng.range(0, 6);
  for (let x = -10; x <= SCENE.w + 10; x += step) {
    const u = x / SCENE.w;
    const y = baseY - height * (0.55 + 0.3 * Math.sin(u * 7 + p1) + 0.18 * Math.sin(u * 17 + p2)) - rng.range(0, jag);
    points.push([x, y]);
  }
  return points;
}

function fillRidge(ctx, points, baseY, colour, snow) {
  ctx.beginPath();
  ctx.moveTo(-10, baseY);
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.lineTo(SCENE.w + 10, baseY);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, Math.min(...points.map((p) => p[1])), 0, baseY);
  g.addColorStop(0, colour);
  g.addColorStop(1, mix(colour, '#dfe6e8', 0.35));
  ctx.fillStyle = g;
  ctx.fill();
  // the lit side of each slope
  ctx.fillStyle = 'rgba(255,240,215,0.12)';
  for (let k = 1; k < points.length; k += 1) {
    const [x0, y0] = points[k - 1];
    const [x1, y1] = points[k];
    if (y1 < y0) {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x1 + 6, baseY);
      ctx.lineTo(x0, baseY);
      ctx.fill();
    }
  }
  if (snow) {
    const top = Math.min(...points.map((p) => p[1]));
    const line = top + (baseY - top) * 0.28;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-10, baseY);
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.lineTo(SCENE.w + 10, baseY);
    ctx.closePath();
    ctx.clip();
    ctx.beginPath();
    ctx.moveTo(-10, line);
    for (let x = -10; x <= SCENE.w + 10; x += 12) ctx.lineTo(x, line + Math.sin(x * 0.21) * 6 + Math.sin(x * 0.07) * 5);
    ctx.lineTo(SCENE.w + 10, top - 10);
    ctx.lineTo(-10, top - 10);
    ctx.closePath();
    ctx.fillStyle = 'rgba(246,248,250,0.92)';
    ctx.fill();
    ctx.restore();
  }
}

function paintKilimanjaro(ctx, baseY, place) {
  const cx = 360;
  ctx.beginPath();
  ctx.moveTo(60, baseY);
  ctx.quadraticCurveTo(250, baseY - 70, 300, baseY - 150);
  ctx.lineTo(420, baseY - 156);
  ctx.quadraticCurveTo(470, baseY - 70, 640, baseY);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, baseY - 160, 0, baseY);
  g.addColorStop(0, place.peaks.far);
  g.addColorStop(1, '#c9c2b2');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(300, baseY - 150);
  ctx.lineTo(420, baseY - 156);
  ctx.lineTo(440, baseY - 128);
  for (let x = 440; x >= 280; x -= 10) ctx.lineTo(x, baseY - 128 + Math.sin(x * 0.4) * 7 - (x > cx ? 0 : 4));
  ctx.closePath();
  ctx.fillStyle = '#f4f6f8';
  ctx.fill();
}

function grassStrokes(ctx, rng, top, bottom, colours, count) {
  ctx.lineWidth = 1.2;
  for (let k = 0; k < count; k += 1) {
    const y = rng.range(top, bottom);
    const x = rng.range(0, SCENE.w);
    const len = 2 + ((y - top) / (bottom - top)) * 6;
    ctx.strokeStyle = colours[k % colours.length];
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + rng.range(-1.5, 1.5), y - len);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function shoreLine(rng, y0) {
  const points = [];
  const p = rng.range(0, 6);
  for (let x = -10; x <= SCENE.w + 10; x += 15) points.push([x, y0 + Math.sin(x * 0.02 + p) * 5 + rng.range(-2, 2)]);
  return points;
}

/** Paints the land of a sketch into a new offscreen canvas (sky left clear, water see-through). */
export function bakeLand(scene, items) {
  const canvas = document.createElement('canvas');
  canvas.width = SCENE.w;
  canvas.height = SCENE.h;
  const ctx = canvas.getContext('2d');
  const place = scene.place;
  const rng = createRandom(scene.ridgeSeed);
  const { waterTop, waterBottom } = scene;
  const horizon = place.biome === BIOME_SAVANNA ? 212 : waterTop;

  // the far range, the nearer ridge and the far shore
  if (place.landmark === 'kilimanjaro') paintKilimanjaro(ctx, horizon, place);
  else fillRidge(ctx, ridgePoints(rng, horizon, place.peaks.height, 22, 14), horizon, place.peaks.far, place.peaks.snow);
  fillRidge(ctx, ridgePoints(rng, horizon, place.peaks.height * 0.45, 14, 6), horizon, place.peaks.near, false);
  const haze = ctx.createLinearGradient(0, horizon - 120, 0, horizon);
  haze.addColorStop(0, 'rgba(235,225,210,0)');
  haze.addColorStop(1, 'rgba(235,225,210,0.38)');
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = haze;
  ctx.fillRect(0, horizon - 120, SCENE.w, 120);
  ctx.globalCompositeOperation = 'source-over';

  if (place.biome === BIOME_COAST && place.landmark === 'cliff-village') {
    ctx.beginPath();
    ctx.moveTo(0, 120);
    ctx.bezierCurveTo(150, 110, 250, 200, 300, 344);
    ctx.lineTo(0, 344);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, 120, 300, 344);
    g.addColorStop(0, '#7a8a52');
    g.addColorStop(0.5, '#8a7a5e');
    g.addColorStop(1, '#5e5040');
    ctx.fillStyle = g;
    ctx.fill();
    grassStrokes(ctx, rng, 130, 340, ['#6a7a42', '#8a9a5a', '#5a6a3a'], 140);
  } else if (place.biome !== BIOME_SAVANNA) {
    // a dark forest line along the far shore
    ctx.fillStyle = mix(place.ground[2], '#3a5a5a', 0.4);
    ctx.beginPath();
    ctx.moveTo(0, waterTop);
    for (let x = 0; x <= SCENE.w; x += 6) ctx.lineTo(x, waterTop - 6 - Math.abs(Math.sin(x * 0.37)) * 7 - rng.range(0, 3));
    ctx.lineTo(SCENE.w, waterTop);
    ctx.closePath();
    ctx.fill();
  } else {
    const plain = ctx.createLinearGradient(0, horizon, 0, SCENE.h);
    plain.addColorStop(0, mix(place.ground[0], '#d9c9a8', 0.4));
    plain.addColorStop(1, place.ground[2]);
    ctx.fillStyle = plain;
    ctx.fillRect(0, horizon, SCENE.w, SCENE.h - horizon);
    grassStrokes(ctx, rng, horizon + 4, SCENE.h, [place.ground[0], place.ground[1], place.ground[2], '#e9d49a'], 900);
  }

  for (const it of items) if (it.layer === 'far' || it.layer === 'sky') drawItem(ctx, it);

  // water: the land above it mirrored, then a see-through tint the live sky shows through
  const mirrorH = Math.min(waterTop, waterBottom - waterTop + 40);
  const copy = document.createElement('canvas');
  copy.width = SCENE.w;
  copy.height = mirrorH;
  copy.getContext('2d').drawImage(canvas, 0, waterTop - mirrorH, SCENE.w, mirrorH, 0, 0, SCENE.w, mirrorH);
  ctx.clearRect(0, waterTop, SCENE.w, waterBottom - waterTop + 2);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, waterTop, SCENE.w, waterBottom - waterTop + 2);
  ctx.clip();
  ctx.globalAlpha = 0.42;
  ctx.translate(0, waterTop * 2);
  ctx.scale(1, -1);
  ctx.drawImage(copy, 0, waterTop - mirrorH);
  ctx.restore();
  ctx.fillStyle = place.water;
  ctx.globalAlpha = 0.46;
  ctx.fillRect(0, waterTop, SCENE.w, waterBottom - waterTop + 2);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1;
  for (let k = 0; k < 70; k += 1) {
    const y = rng.range(waterTop + 4, waterBottom);
    const x = rng.range(0, SCENE.w);
    const w = 6 + ((y - waterTop) / (waterBottom - waterTop + 1)) * 22;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.stroke();
  }
  for (const it of items) {
    if (it.layer !== 'water') continue;
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.translate(0, it.y * 2);
    ctx.scale(1, -1);
    drawItem(ctx, it);
    ctx.restore();
    drawItem(ctx, it);
  }

  // the near shore
  if (place.biome !== BIOME_SAVANNA) {
    const shore = shoreLine(rng, waterBottom);
    ctx.beginPath();
    ctx.moveTo(-10, SCENE.h);
    for (const [x, y] of shore) ctx.lineTo(x, y);
    ctx.lineTo(SCENE.w + 10, SCENE.h);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, waterBottom, 0, SCENE.h);
    g.addColorStop(0, place.biome === BIOME_COAST ? '#9a8a6e' : '#c9b98a');
    g.addColorStop(0.12, place.ground[1]);
    g.addColorStop(1, place.ground[2]);
    ctx.fillStyle = g;
    ctx.fill();
    grassStrokes(ctx, rng, waterBottom + 8, SCENE.h, place.ground.concat(place.biome === BIOME_GARDEN ? ['#8aa05a'] : ['#9ab85a']), 700);
  }
  for (const it of items) if (it.layer === 'fore') drawItem(ctx, it);

  // a soft warm wash over the whole, so both panels read as one painting
  const wash = ctx.createLinearGradient(0, 0, 0, SCENE.h);
  wash.addColorStop(0, 'rgba(255,220,170,0.0)');
  wash.addColorStop(1, 'rgba(60,40,20,0.14)');
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, SCENE.w, SCENE.h);
  ctx.globalCompositeOperation = 'source-over';
  return canvas;
}

/** The sun's height in the sketch at daylight fraction f: high at 1, behind the far shore at 0. */
export function sunY(scene, f) {
  return 40 + (scene.waterTop + 18 - 40) * (1 - Math.max(0, Math.min(1, f)));
}

/**
 * Paints one panel's sketch, in scene units, at daylight fraction f: the live sky and sun, the
 * sky mirrored on the water, the baked land, then the dusk.
 */
export function paintSketch(ctx, scene, land, f) {
  const [top, low] = skyColours(scene.place, f);
  const sky = ctx.createLinearGradient(0, 0, 0, scene.waterTop);
  sky.addColorStop(0, top);
  sky.addColorStop(1, low);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE.w, scene.waterTop + 2);
  const sy = sunY(scene, f);
  const glow = ctx.createRadialGradient(scene.sunX, sy, 4, scene.sunX, sy, 150);
  glow.addColorStop(0, 'rgba(255,236,190,0.95)');
  glow.addColorStop(0.15, 'rgba(255,200,120,0.5)');
  glow.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, SCENE.w, SCENE.h);
  ctx.beginPath();
  ctx.arc(scene.sunX, sy, 15, 0, Math.PI * 2);
  ctx.fillStyle = f > 0.5 ? '#fff6dc' : '#ffd08a';
  ctx.fill();
  // the water mirrors the sky, with the sun's path across it
  const water = ctx.createLinearGradient(0, scene.waterTop, 0, scene.waterBottom);
  water.addColorStop(0, low);
  water.addColorStop(1, top);
  ctx.fillStyle = water;
  ctx.fillRect(0, scene.waterTop, SCENE.w, scene.waterBottom - scene.waterTop + 2);
  ctx.fillStyle = 'rgba(255,226,170,0.55)';
  for (let y = scene.waterTop + 3; y < scene.waterBottom; y += 5) {
    const spread = 6 + (y - scene.waterTop) * 0.35;
    const w = spread * (0.6 + 0.4 * Math.sin(y * 1.7));
    ctx.fillRect(scene.sunX - w / 2, y, w, 1.6);
  }
  ctx.drawImage(land, 0, 0);
  const dark = Math.max(0, Math.min(0.5, (0.6 - f) * 0.85));
  if (dark > 0) {
    ctx.fillStyle = `rgba(22,20,62,${dark})`;
    ctx.fillRect(0, 0, SCENE.w, SCENE.h);
  }
  const gold = f > 0.2 && f < 0.85 ? 0.12 * (1 - Math.abs(f - 0.52) / 0.33) : 0;
  if (gold > 0) {
    ctx.fillStyle = `rgba(255,150,60,${gold})`;
    ctx.fillRect(0, 0, SCENE.w, SCENE.h);
  }
}
