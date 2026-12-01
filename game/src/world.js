// Lantern Reef world: fish, pearls, golden pearls near jellies, jellyfish waves and chain scoring.
import { VIEW, FISH, PEARL, GOLD, JELLY, WAVE, waveJellyCount, waveJellySpeed, currentForWave } from './config.js';

export function createWorld() {
  return {
    mode: 'start', time: 0, score: 0, lives: FISH.startLives, wave: 1,
    chain: 0, chainTimer: 0, multiplier: 1, pearlsGot: 0,
    fish: { x: VIEW.w / 2, y: VIEW.h / 2, vx: 0, vy: 0, invuln: 0, angle: 0 },
    pearls: [], golds: [], jellies: [], particles: [], floaters: [],
    hitFlash: 0, lastHitText: '',
  };
}
function rand(a, b) { return a + Math.random() * (b - a); }
export function spawnPearl(w) { w.pearls.push({ x: rand(40, VIEW.w - 40), y: rand(70, VIEW.h - 40), pulse: rand(0, 6.28) }); }
export function spawnGoldNearDanger(w) {
  const j = w.jellies[Math.floor(Math.random() * w.jellies.length)] || { x: VIEW.w / 2, y: 150 };
  w.golds.push({ x: Math.max(30, Math.min(VIEW.w - 30, j.x + rand(-70, 70))), y: Math.max(80, Math.min(VIEW.h - 30, j.y + rand(-70, 70))), pulse: rand(0, 6.28) });
}
export function spawnJelly(w) {
  const edge = Math.floor(rand(0, 4));
  const x = edge === 0 ? 20 : edge === 1 ? VIEW.w - 20 : rand(40, VIEW.w - 40);
  const y = edge < 2 ? rand(80, VIEW.h - 40) : (edge === 2 ? 60 : VIEW.h - 30);
  const sp = waveJellySpeed(w.wave) * rand(0.8, 1.25);
  const a = rand(0, 6.28);
  w.jellies.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, phase: rand(0, 6.28), pulse: rand(0, 6.28) });
}
export function startWave(w) {
  w.jellies = []; w.pearls = []; w.golds = []; w.pearlsGot = 0;
  const n = waveJellyCount(w.wave);
  for (let i = 0; i < n; i++) spawnJelly(w);
  for (let i = 0; i < WAVE.pearlsPerWave; i++) spawnPearl(w);
  spawnGoldNearDanger(w);
}
export function resetRun(w) {
  w.score = 0; w.lives = FISH.startLives; w.wave = 1; w.chain = 0; w.chainTimer = 0; w.multiplier = 1;
  w.fish.x = VIEW.w / 2; w.fish.y = VIEW.h / 2; w.fish.invuln = 0; w.particles = []; w.floaters = []; w.hitFlash = 0;
  startWave(w); w.mode = 'play';
}
function burst(w, x, y, color, n) {
  for (let i = 0; i < n; i++) { const a = rand(0, 6.28), s = rand(30, 160); w.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.3, 0.8), color }); }
}
function dist(a, b) { const dx = a.x - b.x, dy = a.y - b.y; return Math.hypot(dx, dy); }
export function stepWorld(w, dt, input, beep) {
  if (w.mode !== 'play') return;
  w.time += dt * 1000;
  const f = w.fish;
  const ax = input.axis();
  if (ax.x || ax.y) { f.vx = ax.x * FISH.speed; f.vy = ax.y * FISH.speed; }
  else if (input.mouse.active) { const dx = input.mouse.x - f.x, dy = input.mouse.y - f.y; const d = Math.hypot(dx, dy) || 1; const s = Math.min(FISH.speed, d * 6); f.vx = dx / d * s; f.vy = dy / d * s; }
  f.x = Math.max(FISH.radius, Math.min(VIEW.w - FISH.radius, f.x + f.vx * dt));
  f.y = Math.max(56 + FISH.radius, Math.min(VIEW.h - FISH.radius, f.y + f.vy * dt));
  if (f.vx || f.vy) f.angle = Math.atan2(f.vy, f.vx);
  if (f.invuln > 0) f.invuln -= dt * 1000;
  if (w.hitFlash > 0) w.hitFlash -= dt;
  if (w.chainTimer > 0) { w.chainTimer -= dt * 1000; if (w.chainTimer <= 0) { w.chain = 0; w.multiplier = 1; } }
  const current = currentForWave(w.wave, w.time);
  for (const j of w.jellies) {
    j.phase += dt * 2; j.pulse += dt * 4;
    j.x += (j.vx + current) * dt; j.y += j.vy * dt + Math.sin(j.phase) * 14 * dt;
    if (j.x < JELLY.radius || j.x > VIEW.w - JELLY.radius) j.vx *= -1;
    if (j.y < 60 + JELLY.radius || j.y > VIEW.h - JELLY.radius) j.vy *= -1;
    j.x = Math.max(JELLY.radius, Math.min(VIEW.w - JELLY.radius, j.x));
    j.y = Math.max(60 + JELLY.radius, Math.min(VIEW.h - JELLY.radius, j.y));
    if (f.invuln <= 0 && dist(f, j) < FISH.radius + JELLY.radius - 4) {
      w.lives -= 1; f.invuln = FISH.invulnMs; w.hitFlash = 0.6; w.chain = 0; w.multiplier = 1; w.chainTimer = 0;
      w.lastHitText = 'STUNG BY JELLYFISH! -1 LIFE';
      burst(w, f.x, f.y, '#ff4d8d', 18); beep(160, 0.18);
      if (w.lives <= 0) w.mode = 'over';
    }
  }
  w.pearls = w.pearls.filter((p) => {
    p.pulse += dt * 3;
    if (dist(f, p) < FISH.radius + PEARL.radius + 4) {
      w.chain = Math.min(PEARL.maxChain, w.chain + 1); w.multiplier = w.chain; w.chainTimer = PEARL.chainWindowMs;
      const pts = PEARL.basePoints * w.multiplier; w.score += pts; w.pearlsGot += 1;
      w.floaters.push({ x: p.x, y: p.y - 14, text: '+' + pts, life: 0.9, color: '#ffffff' });
      burst(w, p.x, p.y, '#7fe7ff', 10); beep(880 + w.chain * 60, 0.07);
      return false;
    }
    return true;
  });
  w.golds = w.golds.filter((g) => {
    g.pulse += dt * 4;
    if (dist(f, g) < FISH.radius + GOLD.radius + 4) {
      w.chain = Math.min(PEARL.maxChain, w.chain + 1); w.multiplier = w.chain; w.chainTimer = PEARL.chainWindowMs;
      const pts = GOLD.basePoints * w.multiplier; w.score += pts; w.pearlsGot += 1;
      w.floaters.push({ x: g.x, y: g.y - 16, text: 'GOLD +' + pts, life: 1.1, color: '#ffb400' });
      burst(w, g.x, g.y, '#ffb400', 16); beep(1240, 0.1);
      return false;
    }
    return true;
  });
  if (w.pearls.length + w.golds.length === 0 && w.mode === 'play') { w.wave += 1; startWave(w); w.floaters.push({ x: VIEW.w / 2, y: 130, text: 'WAVE ' + w.wave, life: 1.4, color: '#7fe7ff' }); beep(660, 0.12); }
  for (const pt of w.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt; }
  w.particles = w.particles.filter((p) => p.life > 0);
  for (const fl of w.floaters) { fl.y -= 28 * dt; fl.life -= dt; }
  w.floaters = w.floaters.filter((f2) => f2.life > 0);
}
// Deterministic rich scenes for screenshots: ?shot=play|start|over
export function seedShot(w, kind) {
  if (kind === 'start') { w.mode = 'start'; w.score = 0; w.lives = 3; w.wave = 1; startWave(w); return; }
  resetRun(w);
  if (kind === 'over') { w.score = 1240; w.wave = 5; w.lives = 0; w.mode = 'over'; w.chain = 0; w.multiplier = 1; return; }
  // play: mid-action, wave 3, chain x4, invulnerability just ended, particles + floaters visible
  w.wave = 3; w.score = 480; w.lives = 2; w.chain = 4; w.multiplier = 4; w.chainTimer = 2400;
  w.fish.x = 470; w.fish.y = 320; w.fish.angle = -0.4; w.fish.invuln = 0;
  startWave(w);
  w.pearls = [{x:560,y:270,pulse:1},{x:640,y:330,pulse:2},{x:380,y:240,pulse:3},{x:300,y:380,pulse:0.5},{x:700,y:220,pulse:4},{x:240,y:300,pulse:1.5}];
  w.golds = [{x:620,y:290,pulse:1}];
  w.jellies = [{x:660,y:250,vx:30,vy:20,phase:1,pulse:1},{x:200,y:180,vx:40,vy:-20,phase:2,pulse:2},{x:760,y:420,vx:-35,vy:15,phase:0.5,pulse:3},{x:350,y:450,vx:25,vy:-30,phase:1.5,pulse:0.7},{x:150,y:430,vx:45,vy:10,phase:2.5,pulse:1.2}];
  w.floaters = [{x:520,y:250,text:'+40',life:0.8,color:'#ffffff'},{x:620,y:265,text:'GOLD +200',life:1.0,color:'#ffb400'}];
  for (let i = 0; i < 26; i++) w.particles.push({ x: 470 + (i % 7 - 3) * 14, y: 320 + ((i / 7 | 0) - 1) * 14, vx: 0, vy: 0, life: 0.6, color: i % 2 ? '#7fe7ff' : '#ffe9a3' });
}
