// Lantern Reef input: mouse steering plus arrow/WASD keys, R restarts, click restarts on game over.
export function createInput(canvas, view, hooks) {
  const keys = new Set();
  const mouse = { x: view.w / 2, y: view.h / 2, active: false };
  function toGame(ev) {
    const r = canvas.getBoundingClientRect();
    return { x: (ev.clientX - r.left) * view.w / r.width, y: (ev.clientY - r.top) * view.h / r.height };
  }
  canvas.addEventListener('mousemove', (ev) => { const p = toGame(ev); mouse.x = p.x; mouse.y = p.y; mouse.active = true; });
  canvas.addEventListener('touchmove', (ev) => { ev.preventDefault(); const p = toGame(ev.touches[0]); mouse.x = p.x; mouse.y = p.y; mouse.active = true; }, { passive: false });
  canvas.addEventListener('click', () => hooks.onClick());
  window.addEventListener('keydown', (ev) => {
    const k = ev.key.toLowerCase();
    keys.add(k);
    if (k === 'r') hooks.onRestart();
    if (k === ' ' || k === 'enter') hooks.onConfirm();
    if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) ev.preventDefault();
  });
  window.addEventListener('keyup', (ev) => keys.delete(ev.key.toLowerCase()));
  function axis() {
    let x = 0, y = 0;
    if (keys.has('arrowleft') || keys.has('a')) x -= 1;
    if (keys.has('arrowright') || keys.has('d')) x += 1;
    if (keys.has('arrowup') || keys.has('w')) y -= 1;
    if (keys.has('arrowdown') || keys.has('s')) y += 1;
    return { x, y };
  }
  return { mouse, axis };
}
