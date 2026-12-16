// The screenshot scenes behind ?shot=hunt|dusk|result|journal: each builds a real set with the
// game's own rules and marks some of its differences found through the same mark() a click uses,
// so the frame is one the game really draws.
import { SPECIES_NAMES } from './species.js';
import { PHASE_JOURNAL } from './game.js';

/** Marks the first `count` differences of the set found, spaced out in time, through mark(). */
function findSome(game, count, spacing) {
  const { state } = game;
  for (let k = 0; k < count; k += 1) {
    state.time += spacing;
    const d = state.set.diffs[k];
    game.mark(d.cx, d.cy);
  }
}

function seededProgress(logged, setsDone) {
  const stars = {};
  for (let s = 0; s < setsDone; s += 1) stars[s] = 1 + ((s * 7) % 3);
  return { next: setsDone, stars, journal: SPECIES_NAMES.filter((n, k) => (k * 5) % 7 < 5).slice(0, logged), score: 14820 + setsDone * 37 };
}

/** Stages the named scene on `game`; returns the crosshair to draw, or null. */
export function stageShot(name, game) {
  const { state } = game;
  state.progress = seededProgress(31, 40);
  if (name === 'journal') {
    state.phase = PHASE_JOURNAL;
    return null;
  }
  if (name === 'dusk') {
    game.startSet(71);
    findSome(game, 5, 6.5);
    state.time += 9;
    game.mark(30, 400);
    state.time += 0.3;
    state.light = 13.4;
    return { side: 1, x: 330, y: 300, visible: true };
  }
  if (name === 'result') {
    game.startSet(45);
    findSome(game, state.set.diffs.length - 1, 5.5);
    state.light = 2;
    game.update(3);
    return null;
  }
  game.startSet(40);
  findSome(game, 3, 7);
  game.useHint();
  state.time += 1.8;
  game.mark(560, 30);
  state.time += 0.4;
  findSome2(game, 3);
  state.light = 33.6;
  return { side: 1, x: 420, y: 210, visible: true };
}

/** One more find, just made, so its ring is popping and sparking in the frame. */
function findSome2(game, index) {
  const { state } = game;
  const d = state.set.diffs[index];
  if (!d || (state.hint && state.hint.index === index)) return;
  game.mark(d.cx, d.cy);
  state.time += 0.18;
}
