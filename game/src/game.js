// The rules of a hunt. A set is one sketch and its copy; the sun sinks a second of daylight every
// second, a find lifts it back FIND_BONUS seconds and a miss drops it MISS_COST seconds. When every
// difference is found the set is won; when the daylight runs out the rest are lost to the dark.
import {
  DAYLIGHT_START, FIND_BONUS, FLARE_SECONDS, FLARES_PER_SET, FLICKER_DRAIN, HINTS_PER_SET, HIT_PAD, MISS_COST,
  SCORE_FIND, SCORE_LIGHT, SCORE_MISS, SCORE_STREAK, SET_COUNT,
} from './config.js';
import { hideDifferences } from './differences.js';
import { bakeLand } from './painter.js';
import { placeForSet } from './places.js';
import { createRandom } from './random.js';
import { composeScene } from './scene.js';

export const PHASE_TITLE = 'title';
export const PHASE_HUNT = 'hunt';
export const PHASE_RESULT = 'result';
export const PHASE_JOURNAL = 'journal';
export const PHASE_PAUSED = 'paused';

/** Builds set `setIndex`: the sketch, its copy, the differences and both baked panels. */
export function buildSet(setIndex) {
  const rng = createRandom(9001 + setIndex * 7919);
  const place = placeForSet(setIndex);
  const scene = composeScene(place, setIndex, rng);
  const { copyItems, diffs } = hideDifferences(scene, rng);
  return { scene, diffs, lands: [bakeLand(scene, scene.items), bakeLand(scene, copyItems)] };
}

export function createGame(progress) {
  const state = {
    phase: PHASE_TITLE,
    setIndex: Math.min(progress.next, SET_COUNT - 1),
    set: null,
    found: [],
    light: DAYLIGHT_START,
    frozenUntil: 0,
    hints: HINTS_PER_SET,
    flares: FLARES_PER_SET,
    hint: null,
    misses: [],
    streak: 0,
    bestStreak: 0,
    setScore: 0,
    time: 0,
    flicker: false,
    logged: [],
    result: null,
    progress,
    events: [],
  };

  function startSet(index) {
    state.setIndex = Math.max(0, Math.min(SET_COUNT - 1, index));
    state.set = buildSet(state.setIndex);
    state.found = [];
    state.light = DAYLIGHT_START;
    state.frozenUntil = 0;
    state.hints = HINTS_PER_SET;
    state.flares = FLARES_PER_SET;
    state.hint = null;
    state.misses = [];
    state.streak = 0;
    state.bestStreak = 0;
    state.setScore = 0;
    state.time = 0;
    state.logged = [];
    state.result = null;
    state.phase = PHASE_HUNT;
  }

  function finish(won) {
    const left = state.set.diffs.length - state.found.length;
    const light = Math.max(0, state.light);
    const bonus = won ? Math.round(light) * SCORE_LIGHT : 0;
    state.setScore += bonus;
    const stars = won ? (light >= 40 ? 3 : light >= 20 ? 2 : 1) : 0;
    state.result = { won, left, light, bonus, stars };
    const p = state.progress;
    p.stars[state.setIndex] = Math.max(p.stars[state.setIndex] ?? 0, stars);
    if (won) p.next = Math.max(p.next, Math.min(SET_COUNT - 1, state.setIndex + 1));
    p.score += state.setScore;
    state.phase = PHASE_RESULT;
    state.events.push(won ? 'win' : 'dark');
  }

  /** A click (or Enter on the crosshair) at scene point (x, y) in either panel. */
  function mark(x, y) {
    if (state.phase !== PHASE_HUNT) return;
    const diffs = state.set.diffs;
    let hit = -1;
    let bestD = Infinity;
    diffs.forEach((d, index) => {
      if (state.found.some((f) => f.index === index)) return;
      const dist = Math.hypot(d.cx - x, d.cy - y);
      if (dist <= d.r + HIT_PAD && dist < bestD) {
        hit = index;
        bestD = dist;
      }
    });
    if (hit >= 0) {
      state.found.push({ index: hit, t: state.time });
      state.light = Math.min(DAYLIGHT_START, state.light + FIND_BONUS);
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      state.setScore += SCORE_FIND + (state.streak - 1) * SCORE_STREAK;
      for (const name of diffs[hit].species) {
        if (!state.progress.journal.includes(name)) {
          state.progress.journal.push(name);
          state.logged.push(name);
        }
      }
      if (state.hint && state.hint.index === hit) state.hint = null;
      state.events.push('find');
      if (state.found.length === diffs.length) finish(true);
    } else if (!state.found.some((f) => Math.hypot(diffs[f.index].cx - x, diffs[f.index].cy - y) <= diffs[f.index].r)) {
      state.light -= MISS_COST;
      state.streak = 0;
      state.setScore += SCORE_MISS;
      state.misses.push({ x, y, t: state.time });
      state.events.push('miss');
    }
  }

  /** BINOCULARS: a ring around one unfound difference, off centre so it still needs looking. */
  function useHint() {
    if (state.phase !== PHASE_HUNT || state.hints <= 0 || state.hint) return;
    const open = state.set.diffs.map((d, index) => index).filter((index) => !state.found.some((f) => f.index === index));
    if (!open.length) return;
    const index = open[Math.floor(state.time * 997) % open.length];
    const d = state.set.diffs[index];
    const angle = state.time * 3.1;
    const r = Math.max(46, d.r + 22);
    state.hint = { index, cx: d.cx + Math.cos(angle) * (r - d.r) * 0.55, cy: d.cy + Math.sin(angle) * (r - d.r) * 0.55, r, until: state.time + 6 };
    state.hints -= 1;
    state.events.push('hint');
  }

  /** FLARE: holds the sun where it is for FLARE_SECONDS. */
  function useFlare() {
    if (state.phase !== PHASE_HUNT || state.flares <= 0) return;
    state.flares -= 1;
    state.frozenUntil = state.time + FLARE_SECONDS;
    state.events.push('flare');
  }

  function update(dt) {
    if (state.phase !== PHASE_HUNT) return;
    state.time += dt;
    if (state.time >= state.frozenUntil) state.light -= dt * (state.flicker ? FLICKER_DRAIN : 1);
    if (state.hint && state.time > state.hint.until) state.hint = null;
    if (state.light <= 0) {
      state.light = 0;
      finish(false);
    }
  }

  return { state, startSet, mark, useHint, useFlare, update };
}

/** The share of a set's daylight left, 0 to 1, that the sky and the HUD are drawn from. */
export function daylightFraction(state) {
  return Math.max(0, Math.min(1, state.light / DAYLIGHT_START));
}
