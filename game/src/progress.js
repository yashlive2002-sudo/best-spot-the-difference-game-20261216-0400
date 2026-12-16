// The player's progress kept between visits: the next set, the stars won on each set, the
// species logged in the journal and the running score.
import { SAVE_KEY } from './config.js';

export function freshProgress() {
  return { next: 0, stars: {}, journal: [], score: 0 };
}

export function loadProgress() {
  try {
    const raw = JSON.parse(window.localStorage.getItem(SAVE_KEY) ?? 'null');
    if (raw && typeof raw.next === 'number') return { ...freshProgress(), ...raw };
  } catch {
    // unreadable or blocked storage: start fresh
  }
  return freshProgress();
}

export function saveProgress(progress) {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch {
    // storage off (a private window): progress lasts this visit only
  }
}
