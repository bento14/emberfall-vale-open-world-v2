// audio.js — tiny WebAudio chimes, made in code. No audio files, no network.
// The context is created on the first key press or click (browser autoplay rules).

let ctx = null;
export function wakeAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
function tone(freq, at, dur, gain = 0.08, type = 'sine') {
  if (!ctx) return;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ctx.currentTime + at);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(ctx.currentTime + at); osc.stop(ctx.currentTime + at + dur + 0.02);
}
export const sfxPickup = () => { tone(660, 0, 0.16); tone(880, 0.09, 0.2); };
export const sfxDeliver = () => { tone(523, 0, 0.18); tone(659, 0.1, 0.18); tone(784, 0.2, 0.3); };
export const sfxShard = () => tone(1320, 0, 0.22, 0.05, 'triangle');
export const sfxHorn = () => tone(196, 0, 0.35, 0.09, 'square');
export const sfxSplash = () => tone(240, 0, 0.25, 0.04, 'triangle');
