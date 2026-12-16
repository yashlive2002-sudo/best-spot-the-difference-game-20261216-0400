// Draws one whole frame at the fixed 1280x800 view, scaled to the window: the desk, the banner and
// status, both sketches at the current daylight with their marks, the PLAN line, the tool bar,
// the content tiles, and whichever card (title, result, pause) or the journal is up.
import { PANELS, PANEL_SCALE, VIEW } from './config.js';
import { PHASE_HUNT, PHASE_JOURNAL, PHASE_PAUSED, PHASE_RESULT, PHASE_TITLE, daylightFraction } from './game.js';
import { drawBackdrop, drawBanner, drawPanelFrames, drawPlan, drawStatus, drawTiles, drawToolbar } from './hud.js';
import { drawMarks } from './marks.js';
import { paintSketch } from './painter.js';
import { drawJournal, drawPaused, drawResult, drawTitle } from './screens.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = VIEW.w;
  canvas.height = VIEW.h;

  function fit() {
    const k = Math.min(window.innerWidth / VIEW.w, window.innerHeight / VIEW.h);
    canvas.style.width = `${VIEW.w * k}px`;
    canvas.style.height = `${VIEW.h * k}px`;
    canvas.style.left = `${(window.innerWidth - VIEW.w * k) / 2}px`;
    canvas.style.top = `${(window.innerHeight - VIEW.h * k) / 2}px`;
  }
  window.addEventListener('resize', fit);
  fit();

  function drawPanels(state, cursor, f, showMarks) {
    const set = state.set;
    PANELS.forEach((p, side) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(p.x, p.y, p.w, p.h);
      ctx.clip();
      ctx.translate(p.x, p.y);
      ctx.scale(PANEL_SCALE, PANEL_SCALE);
      const flickerOn = side === 1 && state.flicker && Math.floor(performance.now() / 260) % 2 === 0;
      paintSketch(ctx, set.scene, set.lands[flickerOn ? 0 : side], f);
      if (showMarks) drawMarks(ctx, state, side, cursor);
      ctx.restore();
    });
    drawPanelFrames(ctx);
  }

  /** Paint the frame for `state`; `cursor` is the twin crosshair in scene units, or null. */
  function draw(state, cursor) {
    drawBackdrop(ctx);
    if (state.phase === PHASE_JOURNAL) {
      drawJournal(ctx, state.progress);
      return;
    }
    drawBanner(ctx);
    if (!state.set) return;
    const title = state.phase === PHASE_TITLE;
    const f = title ? 0.55 + Math.sin(performance.now() / 2400) * 0.12 : daylightFraction(state);
    if (!title) drawStatus(ctx, state);
    drawPanels(state, cursor, f, !title);
    if (title) {
      drawTiles(ctx, 560, 228);
      drawTitle(ctx, state);
      return;
    }
    if (state.phase === PHASE_RESULT) {
      drawResult(ctx, state);
      return;
    }
    drawPlan(ctx, state);
    drawToolbar(ctx, state);
    drawTiles(ctx);
    if (state.phase === PHASE_PAUSED) drawPaused(ctx);
    else if (state.phase !== PHASE_HUNT) drawTitle(ctx, state);
  }

  return { draw };
}
