// Lantern Reef render: bold canvas sprites, HUD (score top center, lives corner, wave, multiplier), screens.
import { VIEW, COLORS, FISH, PEARL, GOLD, JELLY } from './config.js';

function drawBackground(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, COLORS.mid); g.addColorStop(1, COLORS.deep);
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = 'rgba(127,231,255,0.08)';
  for (let i = 0; i < 5; i++) { const x = (i * 210 + Math.sin(t * 0.0003 + i) * 20); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 70, 0); ctx.lineTo(x + 30, VIEW.h); ctx.lineTo(x - 40, VIEW.h); ctx.fill(); }
  ctx.fillStyle = '#0d3d5c';
  for (let i = 0; i < 7; i++) { const x = i * 150 + 20; ctx.beginPath(); ctx.moveTo(x, VIEW.h); ctx.lineTo(x + 26, VIEW.h - 52 - (i % 3) * 14); ctx.lineTo(x + 52, VIEW.h); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 24; i++) { const x = (i * 173 + t * 0.01) % VIEW.w, y = (i * 97 + Math.sin(t * 0.001 + i) * 8 + VIEW.h) % VIEW.h; ctx.beginPath(); ctx.arc(x, y, 2, 0, 6.29); ctx.fill(); }
}
function drawFish(ctx, f) {
  ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.angle);
  const blink = f.invuln > 0 && Math.floor(f.invuln / 120) % 2 === 0;
  ctx.globalAlpha = blink ? 0.45 : 1;
  const glow = ctx.createRadialGradient(14, 0, 2, 14, 0, 46);
  glow.addColorStop(0, 'rgba(255,233,163,0.85)'); glow.addColorStop(1, 'rgba(255,233,163,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(14, 0, 46, 0, 6.29); ctx.fill();
  ctx.fillStyle = COLORS.fish; ctx.beginPath(); ctx.ellipse(0, 0, 22, 13, 0, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-34, -11); ctx.lineTo(-34, 11); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(6, -8); ctx.quadraticCurveTo(18, -16, 24, -8); ctx.stroke();
  ctx.fillStyle = '#fff6c9'; ctx.beginPath(); ctx.arc(25, -7, 6, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(12, -3, 3.4, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(13, -4, 1.2, 0, 6.29); ctx.fill();
  ctx.restore();
}
function drawJelly(ctx, j) {
  ctx.save(); ctx.translate(j.x, j.y);
  const s = 1 + Math.sin(j.pulse) * 0.08; ctx.scale(s, s);
  ctx.fillStyle = COLORS.jelly; ctx.beginPath(); ctx.arc(0, -2, JELLY.radius, 3.14, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = COLORS.jellyDark; ctx.fillRect(-JELLY.radius, -4, JELLY.radius * 2, 5);
  ctx.strokeStyle = COLORS.jelly; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 7, 0); ctx.quadraticCurveTo(i * 7 + Math.sin(j.pulse + i) * 5, 12, i * 7, 24); ctx.stroke(); }
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-6, -8, 4, 0, 6.29); ctx.arc(7, -8, 4, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(-6, -8, 2, 0, 6.29); ctx.arc(7, -8, 2, 0, 6.29); ctx.fill();
  ctx.restore();
}
function drawPearl(ctx, p, gold) {
  ctx.save(); ctx.translate(p.x, p.y);
  const r = gold ? GOLD.radius : PEARL.radius;
  const g = ctx.createRadialGradient(-3, -3, 1, 0, 0, r + 6);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, gold ? COLORS.gold : '#d9f4ff'); g.addColorStop(1, gold ? '#cc7a00' : '#8fd0e8');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r + Math.sin(p.pulse) * 1.2, 0, 6.29); ctx.fill();
  ctx.strokeStyle = gold ? '#fff2b0' : '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
  if (gold) { ctx.fillStyle = '#5c3d00'; ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center'; ctx.fillText('5x', 0, 4); }
  ctx.restore();
}
function drawHud(ctx, w) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, VIEW.w, 54);
  ctx.fillStyle = COLORS.text; ctx.textAlign = 'center'; ctx.font = 'bold 26px Arial';
  ctx.fillText('SCORE ' + w.score, VIEW.w / 2, 36);
  ctx.textAlign = 'left'; ctx.font = 'bold 20px Arial'; ctx.fillText('LIVES', 16, 36);
  for (let i = 0; i < FISH.startLives; i++) { ctx.fillStyle = i < w.lives ? '#ff5a5a' : 'rgba(255,255,255,0.25)'; ctx.beginPath(); const x = 92 + i * 26, y = 27; ctx.moveTo(x, y + 8); ctx.bezierCurveTo(x - 11, y - 4, x - 4, y - 12, x, y - 5); ctx.bezierCurveTo(x + 4, y - 12, x + 11, y - 4, x, y + 8); ctx.fill(); }
  ctx.textAlign = 'right'; ctx.fillStyle = COLORS.text; ctx.font = 'bold 20px Arial';
  ctx.fillText('WAVE ' + w.wave, VIEW.w - 16, 36);
  ctx.textAlign = 'center'; ctx.fillStyle = COLORS.accent; ctx.font = 'bold 18px Arial';
  ctx.fillText(w.multiplier > 1 ? 'CHAIN x' + w.multiplier : 'CHAIN x1', VIEW.w / 2, 74);
  if (w.chainTimer > 0) { ctx.fillStyle = 'rgba(127,231,255,0.6)'; ctx.fillRect(VIEW.w / 2 - 60, 80, 120 * Math.max(0, w.chainTimer / 3500), 5); }
}
export function drawWorld(ctx, w) {
  drawBackground(ctx, w.time);
  for (const p of w.pearls) drawPearl(ctx, p, false);
  for (const g of w.golds) drawPearl(ctx, g, true);
  for (const j of w.jellies) drawJelly(ctx, j);
  drawFish(ctx, w.fish);
  for (const pt of w.particles) { ctx.globalAlpha = Math.max(0, pt.life); ctx.fillStyle = pt.color; ctx.beginPath(); ctx.arc(pt.x, pt.y, 3, 0, 6.29); ctx.fill(); }
  ctx.globalAlpha = 1;
  ctx.font = 'bold 18px Arial'; ctx.textAlign = 'center';
  for (const fl of w.floaters) { ctx.globalAlpha = Math.min(1, fl.life); ctx.fillStyle = fl.color; ctx.fillText(fl.text, fl.x, fl.y); }
  ctx.globalAlpha = 1;
  if (w.hitFlash > 0) { ctx.fillStyle = 'rgba(255,40,80,' + (w.hitFlash * 0.45) + ')'; ctx.fillRect(0, 0, VIEW.w, VIEW.h); ctx.fillStyle = '#fff'; ctx.font = 'bold 26px Arial'; ctx.fillText(w.lastHitText, VIEW.w / 2, 120); }
  drawHud(ctx, w);
  if (w.mode === 'start') {
    ctx.fillStyle = 'rgba(2,20,40,0.72)'; ctx.fillRect(0, 54, VIEW.w, VIEW.h - 54);
    ctx.fillStyle = COLORS.glow; ctx.font = 'bold 58px Arial'; ctx.textAlign = 'center'; ctx.fillText('LANTERN REEF', VIEW.w / 2, 190);
    ctx.fillStyle = '#fff'; ctx.font = '22px Arial';
    ctx.fillText('Steer the lantern fish with MOUSE or WASD / ARROWS', VIEW.w / 2, 245);
    ctx.fillText('Collect pearls to build a CHAIN multiplier', VIEW.w / 2, 282);
    ctx.fillStyle = COLORS.gold; ctx.font = 'bold 22px Arial'; ctx.fillText('GOLDEN pearls = 5x points — but they hide near jellyfish!', VIEW.w / 2, 320);
    ctx.fillStyle = '#ff9ec4'; ctx.fillText('Avoid jellyfish: a sting costs 1 of 3 lives', VIEW.w / 2, 357);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 26px Arial'; ctx.fillText('CLICK or press SPACE to start', VIEW.w / 2, 425);
  }
  if (w.mode === 'over') {
    ctx.fillStyle = 'rgba(2,20,40,0.78)'; ctx.fillRect(0, 54, VIEW.w, VIEW.h - 54);
    ctx.fillStyle = '#ff5a5a'; ctx.font = 'bold 56px Arial'; ctx.textAlign = 'center'; ctx.fillText('GAME OVER', VIEW.w / 2, 200);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 34px Arial'; ctx.fillText('FINAL SCORE ' + w.score, VIEW.w / 2, 265);
    ctx.font = '24px Arial'; ctx.fillText('WAVE REACHED ' + w.wave, VIEW.w / 2, 310);
    ctx.fillStyle = COLORS.accent; ctx.font = 'bold 24px Arial'; ctx.fillText('Press R or CLICK to play again instantly', VIEW.w / 2, 375);
  }
}
