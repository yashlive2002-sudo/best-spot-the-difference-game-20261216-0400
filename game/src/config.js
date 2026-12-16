// Every tuning number of Sundown Sketches in one place: the screen layout, the daylight clock
// and the tools a set hands out.

/** The fixed drawing size; the canvas is scaled to fit the window. */
export const VIEW = { w: 1280, h: 800 };

/** A sketch is painted at this size and shown scaled into each panel. */
export const SCENE = { w: 600, h: 420 };

/** The two panels: the original sketch on the left, the copy on the right. */
export const PANELS = [
  { x: 16, y: 106, w: 616, h: 431 },
  { x: 648, y: 106, w: 616, h: 431 },
];
export const PANEL_SCALE = PANELS[0].w / SCENE.w;

/** Seconds of daylight a set starts with, and what a find, a miss and FLICKER do to it. */
export const DAYLIGHT_START = 75;
export const FIND_BONUS = 6;
export const MISS_COST = 4;
export const FLICKER_DRAIN = 2;
export const FLARE_SECONDS = 8;

export const HINTS_PER_SET = 2;
export const FLARES_PER_SET = 1;
export const SET_COUNT = 120;

/** Extra pixels (scene units) around a difference that still count as a hit. */
export const HIT_PAD = 9;

export const SCORE_FIND = 100;
export const SCORE_STREAK = 25;
export const SCORE_MISS = -30;
export const SCORE_LIGHT = 10;

export const SAVE_KEY = 'sundown-sketches-v1';
export const STEP = 1 / 60;
