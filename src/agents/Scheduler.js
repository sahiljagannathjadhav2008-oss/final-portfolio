/**
 * Scheduler — one virtual clock drives every agent movement, tween and delay.
 *  • Pause freezes the clock, so every agent pauses at exactly the same instant.
 *  • Time only advances through tick(dt), so choreography is deterministic and
 *    can be unit-tested by feeding fixed time steps.
 *  • cancelAll() rejects every pending wait with CancelledError (skip / replay).
 */
export class CancelledError extends Error {
  constructor() {
    super('cancelled');
    this.name = 'CancelledError';
  }
}

export const ease = {
  linear: (t) => t,
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
};

export class Scheduler {
  constructor({ raf, caf, now } = {}) {
    this.raf = raf || (typeof requestAnimationFrame !== 'undefined' ? requestAnimationFrame.bind(globalThis) : null);
    this.caf = caf || (typeof cancelAnimationFrame !== 'undefined' ? cancelAnimationFrame.bind(globalThis) : null);
    this.now = now || (() => performance.now());
    this.time = 0; // virtual ms
    this.speed = 1;
    this.paused = false;
    this.timers = [];
    this.tweens = [];
    this.frameListeners = new Set();
    this._handle = null;
    this._last = 0;
    this.maxStep = 50; // ms — a background tab can never cause a time jump
  }

  start() {
    if (this._handle !== null || !this.raf) return;
    this._last = this.now();
    const loop = (t) => {
      const dt = Math.min(this.maxStep, Math.max(0, t - this._last));
      this._last = t;
      this.tick(dt);
      this._handle = this.raf(loop);
    };
    this._handle = this.raf(loop);
  }

  stop() {
    if (this._handle !== null && this.caf) this.caf(this._handle);
    this._handle = null;
  }

  pause() {
    this.paused = true;
  }
  resume() {
    this.paused = false;
  }

  /** Advance the virtual clock by dt real milliseconds (scaled by speed). */
  tick(dt) {
    // Frame listeners run even while paused (renderers need to keep painting).
    if (!this.paused) {
      const step = dt * this.speed;
      this.time += step;

      for (const tw of this.tweens.slice()) {
        tw.elapsed += step;
        const raw = tw.dur <= 0 ? 1 : Math.min(1, tw.elapsed / tw.dur);
        tw.fn(tw.ease(raw), raw);
        if (raw >= 1) {
          this.tweens.splice(this.tweens.indexOf(tw), 1);
          tw.resolve();
        }
      }
      if (this.timers.length) {
        const due = this.timers.filter((x) => x.at <= this.time).sort((a, b) => a.at - b.at);
        for (const x of due) {
          this.timers.splice(this.timers.indexOf(x), 1);
          x.resolve();
        }
      }
    }
    for (const l of this.frameListeners) l(dt, this.paused);
  }

  onFrame(cb) {
    this.frameListeners.add(cb);
    return () => this.frameListeners.delete(cb);
  }

  sleep(ms) {
    return new Promise((resolve, reject) => {
      this.timers.push({ at: this.time + ms, resolve, reject });
    });
  }

  /** Run fn(easedT, rawT) for `dur` virtual ms. Always calls fn(…,1) at the end. */
  tween(dur, fn, easing = ease.inOutCubic) {
    return new Promise((resolve, reject) => {
      this.tweens.push({ dur, fn, ease: easing, elapsed: 0, resolve, reject });
    });
  }

  cancelAll() {
    const err = () => new CancelledError();
    for (const t of this.timers.splice(0)) t.reject(err());
    for (const t of this.tweens.splice(0)) t.reject(err());
  }
}
