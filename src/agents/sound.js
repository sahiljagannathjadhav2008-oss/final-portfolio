/* Tiny synthesized UI sounds (no audio files). OFF by default; only created after a user gesture. */
class Sound {
  constructor() {
    this.enabled = false;
    this.ctx = null;
  }
  setEnabled(on) {
    this.enabled = on;
    if (on && !this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = AC ? new AC() : null;
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx?.state === 'suspended') this.ctx.resume?.();
    if (on) this.blip(660, 0.08);
  }
  blip(freq = 440, dur = 0.05, type = 'sine', vol = 0.035) {
    if (!this.enabled || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(this.ctx.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    } catch {
      /* ignore */
    }
  }
  tick() { this.blip(1200 + Math.random() * 300, 0.018, 'square', 0.012); }
  click() { this.blip(520, 0.06, 'triangle', 0.03); }
  handoff() { this.blip(380, 0.09, 'sine', 0.04); setTimeout(() => this.blip(760, 0.1, 'sine', 0.035), 90); }
  done() { [523, 659, 784].forEach((f, i) => setTimeout(() => this.blip(f, 0.14, 'sine', 0.04), i * 110)); }
}
export const sound = new Sound();
