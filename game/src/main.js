// Boot and the one loop: input is read every frame, the hunt advances in fixed 1/60 s steps and
// the renderer paints. ?set=N starts at a set; ?shot=hunt|dusk|result|journal stages a screenshot
// scene instead of running the loop and marks the page ready (body data-ready="1").
import { STEP } from './config.js';
import { PHASE_HUNT, PHASE_JOURNAL, PHASE_PAUSED, PHASE_RESULT, PHASE_TITLE, buildSet, createGame } from './game.js';
import { createInput, toScene } from './input.js';
import { playEvent, unlockAudio } from './audio.js';
import { loadProgress, saveProgress } from './progress.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);
const game = createGame(loadProgress());
const { state } = game;

function runShot(name) {
  const cursor = stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(state, cursor);
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else document.body.dataset.ready = '1';
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, unlockAudio);
  const setParam = Number.parseInt(params.get('set') ?? '', 10);
  if (Number.isInteger(setParam)) state.setIndex = Math.max(0, setParam - 1);
  state.set = buildSet(state.setIndex);
  let returnTo = PHASE_TITLE;
  let last = performance.now();
  let accumulator = 0;

  const announce = (message) => {
    status.textContent = message;
  };

  function begin(index) {
    game.startSet(index);
    announce(`Set ${index + 1}: ${state.set.scene.place.name}. ${state.set.diffs.length} differences. The sun is setting.`);
  }

  function handle(action) {
    const phase = state.phase;
    if (action.type === 'journal') {
      if (phase === PHASE_JOURNAL) state.phase = returnTo;
      else if (phase !== PHASE_HUNT) {
        returnTo = phase;
        state.phase = PHASE_JOURNAL;
      }
      return;
    }
    if (phase === PHASE_JOURNAL) {
      if (action.type === 'pause' || action.type === 'confirm' || action.type === 'click') state.phase = returnTo;
      return;
    }
    if (phase === PHASE_TITLE) {
      if (action.type === 'confirm' || action.type === 'click') begin(state.setIndex);
      return;
    }
    if (phase === PHASE_RESULT) {
      if (action.type === 'retry' || ((action.type === 'confirm' || action.type === 'click') && !state.result.won)) begin(state.setIndex);
      else if (action.type === 'confirm' || action.type === 'click') begin(Math.min(state.progress.next, state.setIndex + 1));
      return;
    }
    if (phase === PHASE_PAUSED) {
      if (action.type === 'pause' || action.type === 'confirm' || action.type === 'click') state.phase = PHASE_HUNT;
      return;
    }
    if (action.type === 'pause') {
      state.phase = PHASE_PAUSED;
      announce('Paused.');
    } else if (action.type === 'hint') game.useHint();
    else if (action.type === 'flare') game.useFlare();
    else if (action.type === 'confirm' && input.cursor.visible) game.mark(input.cursor.x, input.cursor.y);
    else if (action.type === 'click') {
      const hit = toScene(action.x, action.y);
      if (hit) game.mark(hit.x, hit.y);
    }
  }

  function drainEvents() {
    for (const event of state.events.splice(0, state.events.length)) {
      playEvent(event, state.streak);
      if (event === 'find') {
        const d = state.set.diffs[state.found[state.found.length - 1].index];
        announce(`Found: ${d.label}. ${state.set.diffs.length - state.found.length} left.`);
      } else if (event === 'miss') announce('Miss. The sun drops four seconds.');
      else if (event === 'win' || event === 'dark') {
        saveProgress(state.progress);
        announce(event === 'win' ? 'Found before dark.' : 'Nightfall.');
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, 0.25);
    last = now;
    for (const action of input.takeActions()) handle(action);
    state.flicker = state.phase === PHASE_HUNT && input.isHeld('Space');
    while (accumulator >= STEP) {
      input.steerCursor(STEP);
      game.update(STEP);
      accumulator -= STEP;
    }
    drainEvents();
    renderer.draw(state, state.phase === PHASE_HUNT ? input.cursor : null);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.phase === PHASE_HUNT) state.phase = PHASE_PAUSED;
  });
  announce('Sundown Sketches. Press Enter or click to begin.');
  requestAnimationFrame(frame);
}

const shot = params.get('shot');
if (shot) runShot(shot);
else runGame();
