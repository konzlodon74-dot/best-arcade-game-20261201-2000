// Lantern Reef tuning: every number the game balances on lives here.
export const VIEW = { w: 960, h: 600 };
export const FISH = { radius: 16, speed: 330, startLives: 3, invulnMs: 1400 };
export const PEARL = { radius: 9, basePoints: 10, chainWindowMs: 3500, maxChain: 8 };
export const GOLD = { radius: 11, basePoints: 50 };
export const JELLY = { radius: 20, baseSpeed: 55, waveSpeedGain: 12 };
export const WAVE = { pearlsPerWave: 6, baseJellies: 3, jelliesPerWave: 1 };
export const COLORS = {
  deep: '#062a44', mid: '#0a4a6e', glow: '#ffe9a3', fish: '#ffd94d',
  pearl: '#ffffff', gold: '#ffb400', jelly: '#ff4d8d', jellyDark: '#c2185b',
  text: '#ffffff', accent: '#7fe7ff',
};
export function waveJellyCount(wave) { return WAVE.baseJellies + (wave - 1) * WAVE.jelliesPerWave; }
export function waveJellySpeed(wave) { return JELLY.baseSpeed + (wave - 1) * JELLY.waveSpeedGain; }
export function currentForWave(wave, t) { return Math.sin(t * 0.0004) * (8 + wave * 3); }
