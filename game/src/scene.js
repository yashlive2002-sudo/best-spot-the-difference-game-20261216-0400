// Composes one sketch: from a place and a seed it lays out the far shore, the water, the
// foreground and the sky, each as a list of items the painter draws back to front. The same set
// number always gives the same sketch.
import { BIOME_COAST, BIOME_GARDEN, BIOME_LAKE, BIOME_SAVANNA } from './places.js';
import { SCENE } from './config.js';
import { itemBounds } from './sprites.js';

const PINE = ['#2f5a34', '#3a6a3a', '#28503a', '#35603e'];
const OAK = ['#4f7a34', '#5f8a3a', '#6a8a2e'];
const MAPLE = ['#c8452e', '#e07a2e', '#d9582a', '#b8362a'];
const ROCK = ['#8a8a86', '#9a948a', '#7a7c80', '#a09a8e'];
const BUSH = ['#4a7a3a', '#3f6e36', '#5a8a3e'];
const BLOOM = ['#f0c03a', '#f2f0ea', '#e86a8a', '#b88ad8', '#f08a3a'];
const BOAT = ['#c43c30', '#2f5f9a', '#e9e4d6', '#2f7a5a', '#e0a23a'];

/** The water band of each biome, in scene units: [top, bottom]. */
function waterBand(biome) {
  if (biome === BIOME_COAST) return [228, 344];
  if (biome === BIOME_SAVANNA) return [300, 332];
  if (biome === BIOME_GARDEN) return [214, 328];
  return [204, 300];
}

function makeItem(kind, x, y, s, rest = {}) {
  return { kind, x, y, s, flip: false, color: null, color2: null, detail: false, species: null, layer: 'fore', diffable: true, ...rest };
}

/** Builds the scene for set `setIndex` at `place`; `rng` is a seeded random source. */
export function composeScene(place, setIndex, rng) {
  const [waterTop, waterBottom] = waterBand(place.biome);
  const scene = {
    place, setIndex, waterTop, waterBottom, items: [],
    sunX: rng.range(170, 430),
    ridgeSeed: rng.int(1, 1e6),
  };
  const placed = [];
  const fits = (it) => {
    const b = itemBounds(it);
    if (b.cx - b.r < 2 || b.cx + b.r > SCENE.w - 2 || b.cy - b.r < 2 || it.y > SCENE.h + 4) return false;
    for (const p of placed) {
      if (Math.hypot(p.cx - b.cx, p.cy - b.cy) < (p.r + b.r) * 0.82) return false;
    }
    return true;
  };
  const add = (it, force = false) => {
    if (!force && !fits(it)) return false;
    const b = itemBounds(it);
    placed.push(b);
    scene.items.push(it);
    return true;
  };
  const tryAdd = (factory, tries = 14) => {
    for (let k = 0; k < tries; k += 1) if (add(factory())) return true;
    return false;
  };
  const animal = (list, x, y, s, layer = 'fore') => makeItem('animal', x, y, s, { species: rng.pick(list), flip: rng.chance(0.5), detail: rng.chance(0.3), layer });

  // landmarks first, so they keep their place
  if (place.landmark === 'island-church') add(makeItem('island', rng.range(250, 350), rng.range(246, 256), 1, { color: '#f2efe6', color2: '#a8442e', detail: true, layer: 'water' }), true);
  if (place.landmark === 'golden-pavilion') add(makeItem('pavilion', rng.range(260, 340), waterTop + 2, 1.15, { color: '#e0b440', color2: '#3a3430', detail: true, layer: 'far' }), true);
  if (place.landmark === 'kopje') add(makeItem('kopje', rng.range(80, 520), 236, 1, { color: '#9a8a78', detail: rng.chance(0.5), layer: 'far' }), true);
  if (place.landmark === 'spire-village') add(makeItem('church', rng.range(120, 220), waterTop + 1, 1.05, { color: '#f2efe6', color2: '#3f4a52', detail: true, layer: 'far' }), true);

  const biome = place.biome;
  // far shore: small houses and trees standing on the water line
  if (biome === BIOME_LAKE || biome === BIOME_GARDEN) {
    const houses = biome === BIOME_GARDEN ? 0 : place.landmark === 'spire-village' ? 6 : rng.int(2, 4);
    for (let k = 0; k < houses; k += 1) {
      tryAdd(() => makeItem('house', rng.range(30, 570), waterTop + 1, rng.range(0.72, 0.92), { color: rng.pick(place.walls), color2: rng.pick(place.roofs), detail: rng.chance(0.5), layer: 'far', lit: rng.chance(0.3) }));
    }
    const trees = rng.int(3, 5);
    for (let k = 0; k < trees; k += 1) {
      const maple = biome === BIOME_GARDEN && rng.chance(0.5);
      tryAdd(() => makeItem(maple ? 'broad' : 'pine', rng.range(20, 580), waterTop + 1, rng.range(0.7, 0.95), { color: maple ? rng.pick(MAPLE) : rng.pick(PINE), detail: rng.chance(0.4), layer: 'far' }));
    }
  }
  if (biome === BIOME_COAST) composeCoastVillage(scene, place, rng, tryAdd, add);

  // on the water
  if (biome !== BIOME_SAVANNA) {
    const boats = place.landmark === 'canoe-dock' ? rng.int(2, 3) : rng.int(1, 2);
    for (let k = 0; k < boats; k += 1) {
      const canoe = place.landmark === 'canoe-dock' || biome === BIOME_GARDEN;
      const x0 = biome === BIOME_COAST ? 320 : 40;
      tryAdd(() => makeItem(canoe ? 'canoe' : 'boat', rng.range(x0, 560), rng.range(waterTop + 30, waterBottom - 12), rng.range(0.9, 1.15), { color: canoe ? rng.pick(['#c8402e', '#e0a23a', '#2f6f9a']) : rng.pick(BOAT), color2: '#f2ece0', detail: rng.chance(0.6), flip: rng.chance(0.5), layer: 'water' }));
    }
    const swimmers = place.swim.length ? rng.int(2, 4) : 0;
    for (let k = 0; k < swimmers; k += 1) {
      tryAdd(() => animal(place.swim, rng.range(30, 570), rng.range(waterTop + 24, waterBottom - 6), rng.range(1.0, 1.25), 'water'));
    }
    const fish = place.fish.length ? rng.int(3, 4) : 0;
    for (let k = 0; k < fish; k += 1) {
      tryAdd(() => animal(place.fish, rng.range(40, 560), rng.range(waterTop + 40, waterBottom - 4), rng.range(1.1, 1.4), 'water'));
    }
  } else {
    const waders = rng.int(2, 3);
    for (let k = 0; k < waders; k += 1) tryAdd(() => animal(place.wade, rng.range(30, 570), rng.range(waterTop + 10, waterBottom), rng.range(0.85, 1.05)));
  }

  // the near shore or plain
  const foreTop = biome === BIOME_SAVANNA ? 226 : waterBottom + 8;
  const depthScale = (y) => 0.7 + ((y - foreTop) / (SCENE.h - foreTop)) * 0.75;
  if (biome === BIOME_SAVANNA) {
    for (let k = 0; k < rng.int(3, 5); k += 1) {
      tryAdd(() => {
        const y = rng.chance(0.5) ? rng.range(232, 290) : rng.range(350, 418);
        return makeItem('acacia', rng.range(30, 570), y, depthScale(y) * 1.15, { color: rng.pick(['#6f7a3a', '#7a8a3e', '#5f6e34']), detail: rng.chance(0.5) });
      });
    }
    for (let k = 0; k < rng.int(5, 7); k += 1) {
      tryAdd(() => {
        const y = rng.chance(0.4) ? rng.range(240, 292) : rng.range(345, 418);
        return animal(place.quad, rng.range(30, 570), y, depthScale(y) * 0.95);
      });
    }
  } else {
    for (const side of [0, 1]) {
      const count = rng.int(1, 2);
      for (let k = 0; k < count; k += 1) {
        tryAdd(() => {
          const y = rng.range(foreTop + 30, 418);
          const x = side ? rng.range(470, 585) : rng.range(15, 130);
          const maple = biome === BIOME_GARDEN && rng.chance(0.6);
          return makeItem(maple || rng.chance(0.35) ? 'broad' : 'pine', x, y, depthScale(y) * 1.3, { color: maple ? rng.pick(MAPLE) : rng.chance(0.5) ? rng.pick(OAK) : rng.pick(PINE), color2: rng.pick(BLOOM), detail: rng.chance(0.4) });
        });
      }
    }
    for (let k = 0; k < rng.int(2, 3); k += 1) {
      tryAdd(() => {
        const y = rng.range(foreTop + 14, 416);
        return animal(place.quad, rng.range(60, 540), y, depthScale(y));
      });
    }
    for (let k = 0; k < rng.int(1, 2); k += 1) tryAdd(() => animal(place.wade, rng.range(40, 560), rng.range(waterBottom + 4, waterBottom + 26), rng.range(0.95, 1.15)));
  }
  for (let k = 0; k < rng.int(3, 4); k += 1) {
    tryAdd(() => {
      const y = rng.range(foreTop + 8, 418);
      const rock = makeItem('rock', rng.range(20, 580), y, depthScale(y) * 1.15, { color: rng.pick(ROCK), detail: rng.chance(0.5) });
      return rock;
    });
  }
  // a bird on top of a rock, when the place has perching birds
  const rocks = scene.items.filter((it) => it.kind === 'rock');
  if (rocks.length && place.perch.length) {
    const rock = rng.pick(rocks);
    scene.items.push(makeItem('animal', rock.x - 2, rock.y - 12 * rock.s, rock.s * 0.95, { species: rng.pick(place.perch), flip: rng.chance(0.5), detail: rng.chance(0.3) }));
  }
  for (let k = 0; k < rng.int(3, 5); k += 1) {
    tryAdd(() => {
      const y = rng.range(foreTop + 6, 418);
      return makeItem('bush', rng.range(20, 580), y, depthScale(y) * 1.1, { color: rng.pick(BUSH), color2: rng.pick(BLOOM), detail: rng.chance(0.6) });
    });
  }
  if (biome === BIOME_GARDEN) tryAdd(() => makeItem('bridge', rng.range(90, 510), waterBottom + 4, 1.1, { color: '#b8362a', detail: true }));

  // the sky
  for (let k = 0; k < rng.int(1, 3); k += 1) {
    tryAdd(() => animal(place.fly, rng.range(40, 560), rng.range(36, 120), rng.range(0.9, 1.2), 'sky'));
  }
  scene.items.sort((a, b) => layerOrder(a) - layerOrder(b) || a.y - b.y);
  return scene;
}

function layerOrder(it) {
  return { sky: 0, far: 1, water: 2, fore: 3 }[it.layer] ?? 3;
}

/** Manarola's houses stacked up its cliff, or Reine's red cabins standing in the bay. */
function composeCoastVillage(scene, place, rng, tryAdd) {
  if (place.landmark === 'cliff-village') {
    for (let row = 0; row < 5; row += 1) {
      const y = 330 - row * 34;
      const span = 250 - row * 26;
      for (let k = 0; k < 4; k += 1) {
        tryAdd(() => makeItem('house', rng.range(26, span), y, rng.range(0.95, 1.12), { color: rng.pick(place.walls), color2: rng.pick(place.roofs), detail: rng.chance(0.5), layer: 'far', lit: rng.chance(0.25) }), 6);
      }
    }
  } else {
    for (let k = 0; k < 6; k += 1) {
      tryAdd(() => makeItem('rorbu', rng.range(24, 300), rng.range(258, 300), rng.range(0.95, 1.12), { color: rng.pick(place.walls), color2: rng.pick(place.roofs), detail: rng.chance(0.5), layer: 'water' }), 8);
    }
  }
}
