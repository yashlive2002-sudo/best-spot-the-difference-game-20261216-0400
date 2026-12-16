// The painter of each thing in a sketch: houses, towers, trees, boats, rocks, landmarks and the six
// animal body forms. Every drawer paints at the item's foot point (x, y) in scene units, scaled by
// item.s, mirrored when item.flip is set, and honours item.detail (one small extra part that a
// difference can take away or add: a chimney, a sail, blossom, a raised leg...).
import { FORM_FISH, FORM_FLY, FORM_PERCH, FORM_QUAD, FORM_SWIM, FORM_WADE, SPECIES } from './species.js';

/** Half-extents of each kind at s = 1: [half width, height above the foot]. */
const EXTENT = {
  house: [16, 26], church: [14, 52], rorbu: [16, 30], pine: [14, 48], broad: [20, 44], acacia: [30, 40],
  boat: [18, 30], canoe: [16, 6], rock: [13, 14], bush: [13, 13], island: [46, 60], pavilion: [40, 56],
  bridge: [34, 22], kopje: [36, 28], animal: [16, 20],
};

/** The circle a difference on this item is found in: centre and radius in scene units. */
export function itemBounds(item) {
  let [hw, h] = EXTENT[item.kind] ?? [14, 20];
  if (item.kind === 'animal') [hw, h] = animalExtent(item.species);
  const s = item.s;
  return { cx: item.x, cy: item.y - (h * s) / 2, r: Math.max(hw, h / 2) * s + 2 };
}

function animalExtent(name) {
  const sp = SPECIES[name];
  const z = sp.size;
  switch (sp.form) {
    case FORM_SWIM: return [13 * z, 18 * z];
    case FORM_WADE: return [12 * z, 40 * z];
    case FORM_PERCH: return [7 * z, 20 * z];
    case FORM_FLY: return [18 * z, 10 * z];
    case FORM_FISH: return [11 * z, 8 * z];
    default: return [(sp.len / 2 + 6) * z, (sp.h + sp.leg + Math.max(sp.neck, 6)) * z];
  }
}

function shade(hex, amount) {
  const n = Number.parseInt(hex.slice(1), 16);
  const f = (c) => Math.max(0, Math.min(255, Math.round(c + (amount > 0 ? (255 - c) * amount : c * amount))));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function groundShadow(ctx, hw) {
  ellipse(ctx, 0, 0, hw, hw * 0.18, 'rgba(20,24,16,0.28)');
}

function drawHouse(ctx, it) {
  const wall = it.color, roof = it.color2;
  groundShadow(ctx, 18);
  const g = ctx.createLinearGradient(-14, 0, 14, 0);
  g.addColorStop(0, shade(wall, 0.08));
  g.addColorStop(1, shade(wall, -0.22));
  ctx.fillStyle = g;
  ctx.fillRect(-14, -18, 28, 18);
  if (it.detail) {
    ctx.fillStyle = shade(roof, -0.25);
    ctx.fillRect(6, -32, 5, 10);
  }
  ctx.beginPath();
  ctx.moveTo(-17, -17);
  ctx.lineTo(0, -29);
  ctx.lineTo(17, -17);
  ctx.closePath();
  ctx.fillStyle = roof;
  ctx.fill();
  ctx.fillStyle = shade(roof, -0.3);
  ctx.fillRect(-17, -18, 34, 2);
  ctx.fillStyle = it.lit ? '#ffd77a' : '#3c4650';
  ctx.fillRect(-10, -13, 5, 5);
  ctx.fillRect(5, -13, 5, 5);
  ctx.fillStyle = shade(wall, -0.5);
  ctx.fillRect(-2.5, -8, 5, 8);
}

function drawChurch(ctx, it) {
  groundShadow(ctx, 16);
  const wall = it.color;
  ctx.fillStyle = shade(wall, -0.08);
  ctx.fillRect(-14, -20, 18, 20);
  ctx.fillStyle = wall;
  ctx.fillRect(4, -40, 9, 40);
  ctx.beginPath();
  ctx.moveTo(2.5, -40);
  ctx.lineTo(8.5, -58);
  ctx.lineTo(14.5, -40);
  ctx.closePath();
  ctx.fillStyle = it.color2;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-16, -19);
  ctx.lineTo(-5, -28);
  ctx.lineTo(6, -19);
  ctx.closePath();
  ctx.fill();
  if (it.detail) {
    ellipse(ctx, 8.5, -32, 3, 3, '#f6eccf');
    ctx.strokeStyle = '#3a3a3a';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(8.5, -32);
    ctx.lineTo(8.5, -34);
    ctx.moveTo(8.5, -32);
    ctx.lineTo(10, -32);
    ctx.stroke();
  }
  ctx.fillStyle = '#4a3a2e';
  ctx.fillRect(6.5, -24, 4, 6);
}

function drawRorbu(ctx, it) {
  ctx.fillStyle = '#4a3a2e';
  for (const px of [-12, -4, 4, 12]) ctx.fillRect(px - 1, -8, 2, 8);
  ctx.save();
  ctx.translate(0, -8);
  drawHouse(ctx, { ...it, detail: false });
  ctx.restore();
  if (it.detail) {
    ctx.strokeStyle = '#d8d2c2';
    ctx.lineWidth = 1;
    for (let k = 0; k < 4; k += 1) {
      ctx.beginPath();
      ctx.moveTo(18, -6 - k * 4);
      ctx.lineTo(24, -6 - k * 4);
      ctx.stroke();
    }
    ctx.fillStyle = '#d8d2c2';
    ctx.fillRect(18, -20, 1, 16);
    ctx.fillRect(23, -20, 1, 16);
  }
}

function drawPine(ctx, it) {
  groundShadow(ctx, 14);
  ctx.fillStyle = '#4a3424';
  ctx.fillRect(-2, -8, 4, 8);
  const c = it.color;
  for (let k = 0; k < 4; k += 1) {
    const y = -8 - k * 10;
    const w = 14 - k * 3;
    ctx.beginPath();
    ctx.moveTo(-w, y);
    ctx.lineTo(0, y - 16);
    ctx.lineTo(w, y);
    ctx.closePath();
    ctx.fillStyle = k % 2 ? shade(c, 0.08) : c;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, y - 16);
    ctx.lineTo(w, y);
    ctx.lineTo(w * 0.2, y);
    ctx.closePath();
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fill();
  }
  if (it.detail) {
    ellipse(ctx, -5, -27, 4, 2.4, '#6a4a2a');
    ellipse(ctx, -5, -28, 3, 1.2, '#8a6a3a');
  }
}

function drawBroad(ctx, it) {
  groundShadow(ctx, 18);
  ctx.fillStyle = '#5a3e2a';
  ctx.beginPath();
  ctx.moveTo(-3, 0);
  ctx.lineTo(-2, -20);
  ctx.lineTo(-8, -28);
  ctx.lineTo(-1, -24);
  ctx.lineTo(2, -30);
  ctx.lineTo(3, 0);
  ctx.closePath();
  ctx.fill();
  const c = it.color;
  const blobs = [[-10, -30, 11], [8, -32, 12], [0, -40, 12], [-4, -26, 9], [10, -24, 8]];
  for (const [bx, by, br] of blobs) ellipse(ctx, bx, by + 2, br, br * 0.9, shade(c, -0.25));
  for (const [bx, by, br] of blobs) ellipse(ctx, bx, by, br, br * 0.88, c);
  for (const [bx, by, br] of blobs) ellipse(ctx, bx - br * 0.3, by - br * 0.35, br * 0.45, br * 0.35, shade(c, 0.18));
  if (it.detail) {
    for (const [fx, fy] of [[-12, -30], [6, -36], [12, -26], [-2, -42], [2, -28]]) ellipse(ctx, fx, fy, 1.8, 1.8, it.color2 ?? '#f2c6d2');
  }
}

function drawAcacia(ctx, it) {
  groundShadow(ctx, 26);
  ctx.strokeStyle = '#4a3828';
  ctx.lineCap = 'round';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-1, -20);
  ctx.lineTo(-12, -32);
  ctx.moveTo(-1, -20);
  ctx.lineTo(10, -33);
  ctx.stroke();
  const c = it.color;
  ellipse(ctx, 0, -34, 30, 7, shade(c, -0.3));
  ellipse(ctx, -2, -37, 28, 6, c);
  ellipse(ctx, -8, -39, 12, 3, shade(c, 0.15));
  if (it.detail) {
    for (const nx of [-14, 10]) ellipse(ctx, nx, -27, 2.4, 3.4, '#b9a46a');
  }
}

function drawBoat(ctx, it) {
  ctx.beginPath();
  ctx.moveTo(-18, -6);
  ctx.lineTo(18, -6);
  ctx.lineTo(12, 1);
  ctx.lineTo(-13, 1);
  ctx.closePath();
  ctx.fillStyle = it.color;
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillRect(-17, -6, 34, 1.4);
  ctx.fillStyle = '#4a3a2e';
  ctx.fillRect(-1, -30, 2, 24);
  if (it.detail) {
    ctx.beginPath();
    ctx.moveTo(1.5, -29);
    ctx.lineTo(15, -9);
    ctx.lineTo(1.5, -9);
    ctx.closePath();
    ctx.fillStyle = it.color2 ?? '#f2ece0';
    ctx.fill();
  }
}

function drawCanoe(ctx, it) {
  ctx.beginPath();
  ctx.moveTo(-17, -4);
  ctx.quadraticCurveTo(0, 4, 17, -4);
  ctx.lineTo(14, -1);
  ctx.quadraticCurveTo(0, 3, -14, -1);
  ctx.closePath();
  ctx.fillStyle = it.color;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-17, -4);
  ctx.quadraticCurveTo(0, 4, 17, -4);
  ctx.quadraticCurveTo(0, 0, -17, -4);
  ctx.fillStyle = shade(it.color, -0.3);
  ctx.fill();
  if (it.detail) {
    ctx.strokeStyle = '#c9a06a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-6, -10);
    ctx.lineTo(4, 0);
    ctx.stroke();
  }
}

function drawRock(ctx, it) {
  groundShadow(ctx, 13);
  ctx.beginPath();
  ctx.moveTo(-13, 0);
  ctx.lineTo(-10, -9);
  ctx.lineTo(-2, -14);
  ctx.lineTo(8, -11);
  ctx.lineTo(13, 0);
  ctx.closePath();
  ctx.fillStyle = it.color;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-2, -14);
  ctx.lineTo(8, -11);
  ctx.lineTo(13, 0);
  ctx.lineTo(2, 0);
  ctx.closePath();
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.fill();
  if (it.detail) ellipse(ctx, -5, -11, 6, 2.6, '#6f8a3a');
}

function drawBush(ctx, it) {
  groundShadow(ctx, 12);
  const c = it.color;
  for (const [bx, by, br] of [[-6, -6, 7], [5, -7, 7], [0, -11, 7]]) ellipse(ctx, bx, by, br, br * 0.85, c);
  ellipse(ctx, -3, -12, 3, 2, shade(c, 0.2));
  if (it.detail) {
    for (const [fx, fy] of [[-7, -8], [4, -11], [0, -4], [7, -5], [-2, -14]]) ellipse(ctx, fx, fy, 1.7, 1.7, it.color2 ?? '#f0c03a');
  }
}

function drawIsland(ctx, it) {
  ellipse(ctx, 0, 0, 46, 8, '#4a6a3a');
  ellipse(ctx, 0, -3, 40, 9, '#5f8a42');
  for (const [tx, ts] of [[-30, 0.6], [-20, 0.7], [24, 0.65], [32, 0.55]]) {
    ctx.save();
    ctx.translate(tx, -2);
    ctx.scale(ts, ts);
    drawPine(ctx, { color: '#2f5a34', detail: false });
    ctx.restore();
  }
  ctx.save();
  ctx.translate(-2, -6);
  drawChurch(ctx, { color: it.color, color2: it.color2, detail: it.detail });
  ctx.restore();
}

function drawPavilion(ctx, it) {
  ellipse(ctx, 0, 0, 42, 5, 'rgba(30,30,20,0.3)');
  const gold = it.color;
  const tiers = [[-30, -16, 60, 16], [-24, -34, 48, 14], [-16, -50, 32, 12]];
  tiers.forEach(([x, y, w, h], k) => {
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, shade(gold, 0.25));
    g.addColorStop(1, shade(gold, -0.25));
    ctx.fillStyle = k === 0 ? '#e9e2d2' : g;
    ctx.fillRect(x, y, w, h);
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 1);
    ctx.quadraticCurveTo(x + w / 2, y - 7, x + w + 8, y + 1);
    ctx.lineTo(x + w + 2, y - 3);
    ctx.lineTo(x - 2, y - 3);
    ctx.closePath();
    ctx.fillStyle = it.color2;
    ctx.fill();
  });
  ctx.fillStyle = gold;
  ctx.fillRect(-1.5, -62, 3, 9);
  if (it.detail) ellipse(ctx, 0, -64, 4, 3, shade(gold, 0.3));
  ctx.fillStyle = '#3a3430';
  for (const wx of [-22, -10, 2, 14]) ctx.fillRect(wx, -12, 6, 9);
}

function drawBridge(ctx, it) {
  ctx.strokeStyle = it.color;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.quadraticCurveTo(0, -30, 34, 0);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-34, -6);
  ctx.quadraticCurveTo(0, -38, 34, -6);
  ctx.stroke();
  if (it.detail) {
    for (let k = -3; k <= 3; k += 1) {
      const x = k * 9;
      const y = -((1 - (x / 34) ** 2) * 15);
      ctx.fillStyle = it.color;
      ctx.fillRect(x - 1, y - 9, 2, 8);
    }
  }
}

function drawKopje(ctx, it) {
  const c = it.color;
  for (const [bx, by, rx, ry] of [[-18, -10, 18, 12], [12, -9, 20, 11], [-2, -22, 14, 10], [16, -24, 9, 7]]) {
    ellipse(ctx, bx, by + 2, rx, ry, shade(c, -0.3));
    ellipse(ctx, bx, by, rx, ry, c);
    ellipse(ctx, bx - rx * 0.3, by - ry * 0.4, rx * 0.4, ry * 0.3, shade(c, 0.2));
  }
  if (it.detail) {
    ctx.save();
    ctx.translate(-2, -30);
    drawQuad(ctx, SPECIES.LION, false, 0.55);
    ctx.restore();
  }
}

function drawSwim(ctx, sp, detail) {
  const z = sp.size;
  ctx.scale(z, z);
  ellipse(ctx, 0, -4, 12, 5, shade(sp.color, -0.15));
  ellipse(ctx, -1, -5, 11, 4.2, sp.color);
  ctx.strokeStyle = sp.head;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const n = 6 + sp.neck * 10;
  ctx.moveTo(7, -6);
  ctx.quadraticCurveTo(11, -6 - n * 0.6, 8, -6 - n);
  ctx.stroke();
  ellipse(ctx, 8.5, -6 - n, 3.2, 2.6, sp.head);
  ctx.fillStyle = sp.bill;
  ctx.beginPath();
  ctx.moveTo(11, -7 - n);
  ctx.lineTo(15, -5.5 - n);
  ctx.lineTo(11, -4.5 - n);
  ctx.fill();
  ellipse(ctx, 9.5, -7 - n, 0.8, 0.8, '#111');
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(10, 0);
  ctx.stroke();
  if (detail) {
    ellipse(ctx, -18, -2, 4, 2.2, shade(sp.color, -0.1));
    ellipse(ctx, -15.5, -4.5, 1.8, 1.6, shade(sp.head, -0.05));
  }
}

function drawWade(ctx, sp, detail) {
  const z = sp.size;
  ctx.scale(z, z);
  ctx.strokeStyle = sp.bill;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-1, 0);
  ctx.lineTo(0, -18);
  if (detail) {
    ctx.moveTo(2, -18);
    ctx.lineTo(6, -12);
    ctx.lineTo(2, -9);
  } else {
    ctx.moveTo(3, 0);
    ctx.lineTo(2, -18);
  }
  ctx.stroke();
  ellipse(ctx, 0, -22, 9, 5.5, shade(sp.color, -0.12));
  ellipse(ctx, 1, -23, 8, 4.6, sp.color);
  ctx.strokeStyle = sp.head;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(6, -25);
  ctx.bezierCurveTo(10, -30, 4, -33, 8, -38);
  ctx.stroke();
  ellipse(ctx, 8.5, -39, 2.6, 2.2, sp.head);
  ctx.fillStyle = sp.bill;
  ctx.beginPath();
  ctx.moveTo(10, -40);
  ctx.lineTo(18, -38.5);
  ctx.lineTo(10, -38);
  ctx.fill();
  if (sp.crest) {
    ctx.strokeStyle = sp.crest;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(7, -40);
    ctx.lineTo(2, -43);
    ctx.stroke();
  }
  ellipse(ctx, -8, -21, 4, 2, shade(sp.color, -0.3));
}

function drawPerch(ctx, sp, detail) {
  const z = sp.size;
  ctx.scale(z, z);
  ellipse(ctx, 0, -9, 6, 9, sp.color);
  ellipse(ctx, 1.5, -8, 3.6, 6.5, sp.belly);
  ellipse(ctx, 1, -19, 4.6, 4.2, sp.color);
  ctx.fillStyle = sp.bill;
  ctx.beginPath();
  ctx.moveTo(4.5, -20.5);
  ctx.lineTo(9, -18.5);
  ctx.lineTo(4.5, -17);
  ctx.fill();
  ellipse(ctx, 2.6, -20, 0.9, 0.9, '#111');
  ctx.fillStyle = '#e8a03a';
  ctx.fillRect(-2, -1, 1.4, 2);
  ctx.fillRect(1, -1, 1.4, 2);
  if (detail) {
    ctx.fillStyle = '#c9d2da';
    ctx.fillRect(7, -19.5, 5, 1.4);
    ctx.fillRect(7, -17.8, 4.4, 1.2);
  }
}

function drawFly(ctx, sp, detail) {
  const z = sp.size;
  ctx.scale(z, z);
  ctx.fillStyle = sp.color;
  ctx.beginPath();
  ctx.moveTo(0, -5);
  ctx.quadraticCurveTo(-8, -14, -18, -8);
  ctx.quadraticCurveTo(-9, -8, 0, -2);
  ctx.quadraticCurveTo(9, -8, 18, -8);
  ctx.quadraticCurveTo(8, -14, 0, -5);
  ctx.fill();
  ctx.fillStyle = sp.tip;
  ellipse(ctx, 1, -4, 2.2, 1.8, sp.tip);
  ctx.fillRect(-2, -3, 4, 3);
  if (detail) {
    ctx.fillStyle = '#c9d2da';
    ctx.fillRect(-1.5, 0, 3, 4);
  }
}

function drawFish(ctx, sp, detail) {
  const z = sp.size;
  ctx.scale(z, z);
  ctx.beginPath();
  ctx.moveTo(-9, -4);
  ctx.lineTo(-14, -8);
  ctx.lineTo(-13, -4);
  ctx.lineTo(-14, 0);
  ctx.closePath();
  ctx.fillStyle = sp.color;
  ctx.fill();
  ellipse(ctx, 0, -4, 10, 3.6, sp.color);
  ellipse(ctx, 2, -5, 3, 1.6, sp.spot);
  ellipse(ctx, -4, -3.5, 2, 1.4, sp.spot);
  if (detail) ellipse(ctx, 6, -4, 1.8, 1.4, sp.spot);
  ellipse(ctx, 7.5, -4.6, 0.7, 0.7, '#111');
}

/** A four-legged animal facing right; `detail` lowers its head to graze. */
export function drawQuad(ctx, sp, detail, extraScale = 1) {
  const z = sp.size * extraScale;
  ctx.scale(z, z);
  const { len, h, leg, neck } = sp;
  const top = -leg - h;
  groundShadow(ctx, len * 0.55);
  const thick = Math.max(3, len * 0.09);
  const limb = (x, colour, lean) => {
    ctx.beginPath();
    ctx.moveTo(x - thick * 0.6, -leg - h * 0.25);
    ctx.lineTo(x + thick * 0.6, -leg - h * 0.25);
    ctx.lineTo(x + thick * 0.3 + lean, -leg * 0.45);
    ctx.lineTo(x + thick * 0.25, 0);
    ctx.lineTo(x - thick * 0.25, 0);
    ctx.lineTo(x - thick * 0.35 + lean, -leg * 0.45);
    ctx.closePath();
    ctx.fillStyle = colour;
    ctx.fill();
    ctx.fillStyle = '#2a2018';
    ctx.fillRect(x - thick * 0.3, -1.6, thick * 0.6, 1.8);
  };
  limb(-len * 0.24, shade(sp.color, -0.3), -1.2);
  limb(len * 0.3, shade(sp.color, -0.3), 1.2);
  limb(-len * 0.32, sp.color, 1);
  limb(len * 0.22, sp.color, -1);
  const body = ctx.createLinearGradient(0, top, 0, -leg);
  body.addColorStop(0, shade(sp.color, 0.12));
  body.addColorStop(1, shade(sp.color, -0.18));
  ctx.beginPath();
  ctx.ellipse(0, top + h / 2, len / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();
  ellipse(ctx, 0, top + h * 0.78, len * 0.36, h * 0.2, sp.belly);
  if (sp.pattern === 'stripes' || sp.pattern === 'patches' || sp.pattern === 'dapple' || sp.pattern === 'flank') {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, top + h / 2, len / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.clip();
    if (sp.pattern === 'stripes') {
      ctx.fillStyle = '#1d1d20';
      for (let x = -len / 2; x < len / 2; x += 6) ctx.fillRect(x, top, 2.4, h);
    } else if (sp.pattern === 'patches') {
      for (let k = 0; k < 9; k += 1) ellipse(ctx, -len / 2 + 5 + (k % 5) * (len / 5), top + 5 + Math.floor(k / 5) * 9, 3.6, 3, '#8a4a22');
    } else if (sp.pattern === 'dapple') {
      for (let k = 0; k < 8; k += 1) ellipse(ctx, -len / 2 + 6 + k * (len / 9), top + 5 + (k % 2) * 5, 1.3, 1.3, '#f3ead8');
    } else {
      ctx.fillStyle = '#2a2020';
      ctx.fillRect(-len / 2, top + h * 0.55, len, 2.2);
    }
    ctx.restore();
  }
  // neck and head: up and forward, or down to the grass when grazing
  const nx = len * 0.38;
  const ny = top + h * 0.3;
  const hx = detail ? nx + neck * 0.5 + 6 : nx + neck * 0.35 + 5;
  const hy = detail ? -4 : ny - neck - 2;
  ctx.strokeStyle = sp.color;
  ctx.lineWidth = Math.max(5, h * 0.34);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(nx - 3, ny + 2);
  ctx.lineTo(hx - 3, hy + 2);
  ctx.stroke();
  if (sp.pattern === 'mane') ellipse(ctx, nx + 1, ny - 1, h * 0.55, h * 0.6, '#7a4a22');
  if (sp.pattern === 'beard') ellipse(ctx, nx + 2, ny + 6, 3, 6, '#2a2a2e');
  const head = Math.max(5, h * 0.3);
  ellipse(ctx, hx + head * 0.4, hy, head * 1.1, head * 0.72, sp.color);
  if (sp.pattern === 'mask') ellipse(ctx, hx + head * 0.6, hy, head * 0.6, head * 0.35, '#2a2420');
  if (sp.pattern === 'face') ellipse(ctx, hx + head * 0.7, hy, head * 0.55, head * 0.55, '#e0a49a');
  if (sp.pattern === 'fox') {
    ctx.fillStyle = sp.color;
    ctx.beginPath();
    ctx.moveTo(hx, hy - head * 0.5);
    ctx.lineTo(hx + 1, hy - head * 1.5);
    ctx.lineTo(hx + 4, hy - head * 0.6);
    ctx.fill();
    ellipse(ctx, -len / 2 - 6, top + h * 0.6, 9, 3.4, sp.color);
    ellipse(ctx, -len / 2 - 12, top + h * 0.6, 3, 2.4, '#f6f0e4');
  }
  if (sp.pattern === 'trunk') {
    ctx.strokeStyle = sp.color;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(hx + head, hy);
    ctx.quadraticCurveTo(hx + head + 8, hy + 12, hx + head + 3, -leg * 0.3);
    ctx.stroke();
    ellipse(ctx, hx - 2, hy + 2, head * 0.9, head * 1.2, shade(sp.color, -0.12));
    ctx.strokeStyle = '#f3eee2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hx + head * 0.6, hy + head * 0.5);
    ctx.lineTo(hx + head * 1.6, hy + head * 1.1);
    ctx.stroke();
  }
  ellipse(ctx, hx + head * 0.7, hy - head * 0.15, 0.9, 0.9, '#111');
  drawHorns(ctx, sp.horn, hx, hy, head);
}

function drawHorns(ctx, horn, hx, hy, head) {
  if (!horn) return;
  ctx.strokeStyle = horn === 'tusk' ? '#f3eee2' : horn === 'ossicones' ? '#6a4a2a' : '#5a4030';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const bx = hx;
  const by = hy - head * 0.6;
  if (horn === 'antlers') {
    ctx.moveTo(bx, by);
    ctx.lineTo(bx - 4, by - 12);
    ctx.moveTo(bx - 2, by - 6);
    ctx.lineTo(bx - 8, by - 9);
    ctx.moveTo(bx - 3, by - 10);
    ctx.lineTo(bx + 2, by - 15);
  } else if (horn === 'palm') {
    ctx.lineWidth = 3;
    ctx.moveTo(bx, by);
    ctx.lineTo(bx - 9, by - 6);
    ctx.lineTo(bx - 12, by - 11);
  } else if (horn === 'curved') {
    ctx.lineWidth = 2.4;
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(bx - 10, by - 12, bx - 14, by + 2);
  } else if (horn === 'hook') {
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(bx - 1, by - 7, bx - 4, by - 6);
  } else if (horn === 'straight') {
    ctx.moveTo(bx, by);
    ctx.lineTo(bx - 3, by - 10);
  } else if (horn === 'ossicones') {
    ctx.lineWidth = 2;
    ctx.moveTo(bx, by);
    ctx.lineTo(bx, by - 5);
  } else if (horn === 'cow' || horn === 'boss') {
    ctx.lineWidth = horn === 'boss' ? 3 : 2;
    ctx.moveTo(bx - 3, by + 1);
    ctx.quadraticCurveTo(bx - 8, by - 2, bx - 5, by - 7);
    ctx.moveTo(bx + 3, by + 1);
    ctx.quadraticCurveTo(bx + 8, by - 2, bx + 5, by - 7);
  } else if (horn === 'tusk') {
    ctx.moveTo(hx + head, hy + 2);
    ctx.lineTo(hx + head + 3, hy - 3);
  }
  ctx.stroke();
}

function drawAnimal(ctx, it) {
  const sp = SPECIES[it.species];
  ctx.save();
  if (it.color) {
    // a recoloured animal keeps its shape and takes the new coat
    drawAnimalForm(ctx, { ...sp, color: it.color, head: sp.form === FORM_SWIM || sp.form === FORM_WADE ? it.color : sp.head }, it.detail);
  } else {
    drawAnimalForm(ctx, sp, it.detail);
  }
  ctx.restore();
}

function drawAnimalForm(ctx, sp, detail) {
  if (sp.form === FORM_SWIM) drawSwim(ctx, sp, detail);
  else if (sp.form === FORM_WADE) drawWade(ctx, sp, detail);
  else if (sp.form === FORM_PERCH) drawPerch(ctx, sp, detail);
  else if (sp.form === FORM_FLY) drawFly(ctx, sp, detail);
  else if (sp.form === FORM_FISH) drawFish(ctx, sp, detail);
  else if (sp.form === FORM_QUAD) drawQuad(ctx, sp, detail);
}

const DRAWERS = {
  house: drawHouse, church: drawChurch, rorbu: drawRorbu, pine: drawPine, broad: drawBroad, acacia: drawAcacia,
  boat: drawBoat, canoe: drawCanoe, rock: drawRock, bush: drawBush, island: drawIsland, pavilion: drawPavilion,
  bridge: drawBridge, kopje: drawKopje, animal: drawAnimal,
};

/** Paint one item of a sketch at its place, size and facing. */
export function drawItem(ctx, it) {
  const draw = DRAWERS[it.kind];
  if (!draw) return;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.scale(it.flip ? -it.s : it.s, it.s);
  draw(ctx, it);
  ctx.restore();
}

/** Paint a species by name, standing at (x, y), for the field journal. */
export function drawSpeciesIcon(ctx, name, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  drawAnimalForm(ctx, SPECIES[name], false);
  ctx.restore();
}
