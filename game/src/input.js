// input.js — keyboard and mouse, abstracted into named actions.
// main.js asks "is sprint held?" instead of reading raw key codes.

export const keys = new Set();
export const pressed = new Set(); // one-shot keys, cleared each fixed step
export const mouse = { x: 0, y: 0, clicked: false, wheel: 0 };

const ACTION_KEYS = {
  north: ['KeyW', 'ArrowUp'], south: ['KeyS', 'ArrowDown'],
  west: ['KeyA', 'ArrowLeft'], east: ['KeyD', 'ArrowRight'],
  sprint: ['ShiftLeft', 'ShiftRight'],
};
export const held = (action) => ACTION_KEYS[action].some((k) => keys.has(k));
export const tapped = (code) => pressed.has(code);

export function bindInput(canvas, onFirstTouch) {
  addEventListener('keydown', (e) => {
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
    if (!e.repeat) pressed.add(e.code);
    keys.add(e.code); onFirstTouch();
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  canvas.addEventListener('mousemove', (e) => { mouse.x = e.offsetX; mouse.y = e.offsetY; });
  canvas.addEventListener('mousedown', (e) => {
    mouse.x = e.offsetX; mouse.y = e.offsetY; mouse.clicked = true; onFirstTouch();
  });
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); mouse.wheel += Math.sign(e.deltaY); },
    { passive: false });
}
export function clearOneShots() { pressed.clear(); mouse.clicked = false; mouse.wheel = 0; }
