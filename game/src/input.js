// Keyboard and mouse. Clicks and key presses are queued as actions for the next frame; keys that
// are held (SPACE for FLICKER, the arrows that move the crosshair) are read as they are.
import { PANELS, PANEL_SCALE, SCENE, VIEW } from './config.js';

const KEY_ACTIONS = {
  Enter: 'confirm', NumpadEnter: 'confirm', Escape: 'pause', KeyP: 'pause', Digit1: 'hint', Numpad1: 'hint',
  Digit2: 'flare', Numpad2: 'flare', KeyJ: 'journal', KeyR: 'retry', KeyH: 'hint', KeyF: 'flare',
};

/** Which panel a view point is on, and where in the sketch: { side, x, y } or null. */
export function toScene(vx, vy) {
  for (let side = 0; side < PANELS.length; side += 1) {
    const p = PANELS[side];
    if (vx >= p.x && vx < p.x + p.w && vy >= p.y && vy < p.y + p.h) return { side, x: (vx - p.x) / PANEL_SCALE, y: (vy - p.y) / PANEL_SCALE };
  }
  return null;
}

export function createInput(canvas, onFirstGesture) {
  const actions = [];
  const held = new Set();
  const cursor = { side: 1, x: SCENE.w / 2, y: SCENE.h / 2, visible: false };

  const toView = (event) => {
    const rect = canvas.getBoundingClientRect();
    return { x: ((event.clientX - rect.left) / rect.width) * VIEW.w, y: ((event.clientY - rect.top) / rect.height) * VIEW.h };
  };

  window.addEventListener('keydown', (event) => {
    onFirstGesture();
    if (event.code === 'Space' || event.code.startsWith('Arrow')) event.preventDefault();
    held.add(event.code);
    if (!event.repeat && KEY_ACTIONS[event.code]) actions.push({ type: KEY_ACTIONS[event.code] });
    if (event.code.startsWith('Arrow')) cursor.visible = true;
  });
  window.addEventListener('keyup', (event) => held.delete(event.code));
  window.addEventListener('blur', () => held.clear());
  canvas.addEventListener('mousemove', (event) => {
    const v = toView(event);
    const hit = toScene(v.x, v.y);
    cursor.visible = Boolean(hit);
    if (hit) Object.assign(cursor, hit);
  });
  canvas.addEventListener('mousedown', (event) => {
    onFirstGesture();
    const v = toView(event);
    actions.push({ type: 'click', ...v });
  });

  return {
    cursor,
    takeActions() {
      return actions.splice(0, actions.length);
    },
    isHeld: (code) => held.has(code),
    /** Moves the keyboard crosshair by the arrows held, `dt` seconds' worth. */
    steerCursor(dt) {
      const speed = 260 * dt;
      if (held.has('ArrowLeft')) cursor.x -= speed;
      if (held.has('ArrowRight')) cursor.x += speed;
      if (held.has('ArrowUp')) cursor.y -= speed;
      if (held.has('ArrowDown')) cursor.y += speed;
      cursor.x = Math.max(0, Math.min(SCENE.w, cursor.x));
      cursor.y = Math.max(0, Math.min(SCENE.h, cursor.y));
    },
  };
}
