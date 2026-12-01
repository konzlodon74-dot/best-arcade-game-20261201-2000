// Lantern Reef main loop: wires input + world + render, handles ?shot= screenshot scenes and tiny WebAudio beeps.
import { VIEW } from './config.js';
import { createInput } from './input.js';
import { createWorld, resetRun, seedShot, stepWorld } from './world.js';
import { drawWorld } from './render.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.w; canvas.height = VIEW.h;
const ctx = canvas.getContext('2d');
const world = createWorld();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let audioCtx = null;
function beep(freq, dur) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = 'square'; o.frequency.value = freq; g.gain.value = 0.05;
    o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + dur);
  } catch (e) { /* sound is optional */ }
}
function startOrRestart() { resetRun(world); }
const input = createInput(canvas, VIEW, {
  onClick: () => { if (world.mode !== 'play') startOrRestart(); },
  onRestart: () => startOrRestart(),
  onConfirm: () => { if (world.mode !== 'play') startOrRestart(); },
});
if (shot === 'start' || shot === 'play' || shot === 'over') seedShot(world, shot);
else seedShot(world, 'start');
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000); last = now;
  if (!shot) stepWorld(world, dt, input, beep);
  else world.time += 16;
  drawWorld(ctx, world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
