import { describe, it, expect } from 'vitest';
import { Scheduler, CancelledError } from '../../src/agents/Scheduler.js';

const flush = async () => { for (let i = 0; i < 8; i++) await Promise.resolve(); };
async function advance(s, ms, step = 16) { for (let t = 0; t < ms; t += step) { s.tick(step); await flush(); } }

describe('Scheduler (virtual clock)', () => {
  it('resolves sleeps only when virtual time has passed', async () => {
    const s = new Scheduler({ raf: null });
    let done = false;
    s.sleep(100).then(() => (done = true));
    await advance(s, 80);
    expect(done).toBe(false);
    await advance(s, 48);
    expect(done).toBe(true);
  });
  it('pause freezes every timer and tween; resume continues', async () => {
    const s = new Scheduler({ raf: null });
    let v = 0, done = false;
    s.tween(200, (t) => (v = t)).then(() => (done = true));
    await advance(s, 96);
    s.pause();
    const frozen = v;
    await advance(s, 1000);
    expect(v).toBe(frozen);
    expect(done).toBe(false);
    s.resume();
    await advance(s, 200);
    expect(done).toBe(true);
    expect(v).toBe(1);
  });
  it('speed multiplier shortens real time', async () => {
    const s = new Scheduler({ raf: null });
    s.speed = 2;
    let done = false;
    s.sleep(200).then(() => (done = true));
    await advance(s, 112);
    expect(done).toBe(true);
  });
  it('cancelAll rejects pending waits with CancelledError', async () => {
    const s = new Scheduler({ raf: null });
    const p = s.sleep(1000);
    const q = s.tween(1000, () => {});
    s.cancelAll();
    await expect(p).rejects.toBeInstanceOf(CancelledError);
    await expect(q).rejects.toBeInstanceOf(CancelledError);
  });
  it('is deterministic: same steps → same tween values', async () => {
    const run = async () => {
      const s = new Scheduler({ raf: null });
      const out = [];
      s.tween(160, (t) => out.push(+t.toFixed(5)));
      await advance(s, 160);
      return out;
    };
    expect(await run()).toEqual(await run());
  });
});
