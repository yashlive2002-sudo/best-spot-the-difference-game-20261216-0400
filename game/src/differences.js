// Hides the differences: takes a composed sketch, copies its items for the right-hand panel and
// changes a few of them in one of eight ways. Later sets hide more differences, on smaller things,
// with smaller changes (a tier every 24 sets).
import { SCENE } from './config.js';
import { SPECIES, SPECIES_NAMES } from './species.js';
import { itemBounds } from './sprites.js';

export const DIFF_KINDS = ['GONE', 'ADDED', 'RECOLOURED', 'RESIZED', 'MOVED', 'TURNED', 'SWAPPED', 'DETAIL'];

const ITEM_NAMES = {
  house: 'HOUSE', church: 'BELL TOWER', rorbu: 'RORBU CABIN', pine: 'SPRUCE', broad: 'TREE', acacia: 'ACACIA',
  boat: 'SAILBOAT', canoe: 'CANOE', rock: 'BOULDER', bush: 'SHRUB', island: 'ISLAND CHAPEL', pavilion: 'GOLDEN PAVILION',
  bridge: 'ARCHED BRIDGE', kopje: 'KOPJE ROCKS',
};

const DETAIL_NAMES = {
  house: 'CHIMNEY', church: 'CLOCK', rorbu: 'LADDER', pine: 'NEST', broad: 'BLOSSOM', acacia: 'WEAVER NESTS',
  boat: 'SAIL', canoe: 'PADDLE', rock: 'MOSS', bush: 'FLOWERS', island: 'CLOCK', pavilion: 'PHOENIX FINIAL',
  bridge: 'RAIL POSTS', kopje: 'LION ON TOP',
};

const FORM_DETAIL = { swim: 'CHICK', wade: 'RAISED LEG', perch: 'FISH CATCH', fly: 'CATCH', fish: 'SPOT', quad: 'GRAZING' };

const RECOLOUR = ['#c43c30', '#2f5f9a', '#e0a23a', '#7a4ab8', '#2f8a5a', '#f2efe6', '#2a2a2e', '#d86a9a'];

/** The tier of a set (0 to 4): how subtle its differences are. */
export function tierOf(setIndex) {
  return Math.min(4, Math.floor(setIndex / 24));
}

/** How many differences a set hides: 5 at the start, 10 by set 100. */
export function diffCountOf(setIndex) {
  return Math.min(10, 5 + Math.floor(setIndex / 20));
}

/** The name a difference on this item is logged under. */
export function itemName(it) {
  if (it.kind === 'animal') return it.species;
  if (it.kind === 'broad' && it.color && /^#[cdb]/.test(it.color)) return 'MAPLE';
  return ITEM_NAMES[it.kind] ?? it.kind.toUpperCase();
}

function allowedKinds(it) {
  const kinds = ['GONE', 'RECOLOURED', 'RESIZED', 'DETAIL'];
  if (['island', 'pavilion', 'bridge', 'kopje'].includes(it.kind)) return ['DETAIL', 'RECOLOURED'];
  if (it.kind === 'animal') {
    kinds.push('TURNED', 'SWAPPED', 'MOVED');
    if (SPECIES[it.species].form === 'fly' || SPECIES[it.species].form === 'fish') return ['GONE', 'TURNED', 'SWAPPED', 'MOVED', 'DETAIL'];
  }
  if (it.kind === 'boat' || it.kind === 'canoe') kinds.push('TURNED', 'MOVED');
  return kinds;
}

function shuffle(list, rng) {
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng.next() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function swapSpecies(name, place, rng) {
  const form = SPECIES[name].form;
  const local = [...place.swim, ...place.wade, ...place.perch, ...place.fly, ...place.quad, ...place.fish].filter((n) => n !== name && SPECIES[n].form === form);
  const pool = local.length ? local : SPECIES_NAMES.filter((n) => n !== name && SPECIES[n].form === form);
  return rng.pick(pool);
}

/** An item to add to the copy where nothing stands: an animal, shrub or boulder of the place. */
function extraItem(scene, rng, taken) {
  const place = scene.place;
  for (let k = 0; k < 30; k += 1) {
    const y = rng.range(Math.max(scene.waterBottom + 14, 250), 410);
    const quad = place.quad.length && rng.chance(0.5);
    const it = quad
      ? { kind: 'animal', species: rng.pick(place.quad), x: rng.range(40, 560), y, s: 0.75 + (y - 250) / 400, flip: rng.chance(0.5), detail: false, layer: 'fore', color: null }
      : { kind: rng.chance(0.5) ? 'bush' : 'rock', x: rng.range(30, 570), y, s: 0.9 + (y - 250) / 300, flip: false, detail: rng.chance(0.5), color: rng.pick(['#4a7a3a', '#8a8a86']), color2: '#f0c03a', layer: 'fore' };
    const b = itemBounds(it);
    if (b.cx - b.r < 4 || b.cx + b.r > SCENE.w - 4 || b.cy + b.r > SCENE.h) continue;
    if (taken.every((t) => Math.hypot(t.cx - b.cx, t.cy - b.cy) > t.r + b.r + 4)) return it;
  }
  return null;
}

/**
 * The copy's items and the differences between it and `scene.items`: each difference has its
 * centre and radius (scene units), its kind, a label for the find and the species it logs.
 */
export function hideDifferences(scene, rng) {
  const tier = tierOf(scene.setIndex);
  const want = diffCountOf(scene.setIndex);
  const minR = 12 - tier * 1.2;
  const copy = scene.items.map((it) => ({ ...it }));
  const all = scene.items.map((it) => itemBounds(it));
  const candidates = shuffle(copy.map((it, index) => index).filter((index) => copy[index].diffable && all[index].r >= minR), rng);
  const diffs = [];
  const taken = [];
  const used = {};
  const removed = new Set();
  const clear = (b) => taken.every((t) => Math.hypot(t.cx - b.cx, t.cy - b.cy) > t.r + b.r + 6);

  if (rng.chance(0.75)) {
    const extra = extraItem(scene, rng, all);
    if (extra) {
      const b = itemBounds(extra);
      copy.push(extra);
      taken.push(b);
      used.ADDED = 1;
      diffs.push({ kind: 'ADDED', cx: b.cx, cy: b.cy, r: b.r, label: `${itemName(extra)} ADDED`, species: extra.kind === 'animal' ? [extra.species] : [] });
    }
  }
  for (const index of candidates) {
    if (diffs.length >= want) break;
    const it = copy[index];
    const before = all[index];
    if (!clear(before)) continue;
    const kinds = shuffle(allowedKinds(it).filter((k) => (used[k] ?? 0) < 2), rng);
    if (!kinds.length) continue;
    const kind = kinds[0];
    const name = itemName(it);
    let label = `${name} ${kind}`;
    const species = it.kind === 'animal' ? [it.species] : [];
    let b = before;
    if (kind === 'GONE') {
      removed.add(index);
      label = `${name} GONE`;
    } else if (kind === 'RECOLOURED') {
      const options = RECOLOUR.filter((c) => c !== it.color);
      it.color = tier < 2 ? rng.pick(options) : shadeHex(it.color ?? SPECIES[it.species]?.color ?? '#888888', rng.chance(0.5) ? 0.35 : -0.35);
      label = `${name} RECOLOURED`;
    } else if (kind === 'RESIZED') {
      const grow = rng.chance(0.5);
      const f = 1.5 - tier * 0.07;
      it.s *= grow ? f : 1 / f;
      label = `${name} ${grow ? 'GREW' : 'SHRANK'}`;
      const after = itemBounds(it);
      if (after.r > b.r) b = after;
    } else if (kind === 'MOVED') {
      const d = (34 - tier * 4) * (it.x > SCENE.w / 2 ? -1 : 1);
      it.x += d;
      const after = itemBounds(it);
      b = { cx: (before.cx + after.cx) / 2, cy: before.cy, r: before.r + Math.abs(d) / 2 };
      label = `${name} MOVED`;
    } else if (kind === 'TURNED') {
      it.flip = !it.flip;
      label = `${name} TURNED AROUND`;
    } else if (kind === 'SWAPPED') {
      it.species = swapSpecies(it.species, scene.place, rng);
      species.push(it.species);
      label = `${name} → ${it.species}`;
    } else {
      it.detail = !it.detail;
      const part = it.kind === 'animal' ? FORM_DETAIL[SPECIES[it.species].form] : DETAIL_NAMES[it.kind];
      label = `${name}: ${part} ${it.detail ? 'ADDED' : 'GONE'}`;
    }
    used[kind] = (used[kind] ?? 0) + 1;
    taken.push(b);
    diffs.push({ kind, cx: b.cx, cy: b.cy, r: Math.max(b.r, 10), label, species });
  }
  return { copyItems: copy.filter((it, index) => !removed.has(index)), diffs };
}

function shadeHex(hex, amount) {
  const n = Number.parseInt(hex.slice(1), 16);
  const f = (c) => Math.max(0, Math.min(255, Math.round(c + (amount > 0 ? (255 - c) * amount : c * amount))));
  return `#${[f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}
