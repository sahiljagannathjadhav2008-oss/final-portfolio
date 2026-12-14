import { describe, it, expect } from 'vitest';
import { Scheduler } from '../../src/agents/Scheduler.js';
import { Agent } from '../../src/agents/Agent.js';
import { TaskManager, validateTasks } from '../../src/agents/TaskManager.js';

const flush = async () => { for (let i = 0; i < 10; i++) await Promise.resolve(); };
const mk = (ids, s) => new Map(ids.map((id) => [id, new Agent({ id, name: id, color: '#fff', scheduler: s })]));

describe('validateTasks', () => {
  it('detects unknown owners, dependencies and duplicates', () => {
    const e = validateTasks([{ id: 'a', owner: 'x', requires: ['nope'] }, { id: 'a', owner: 'y' }], ['y']);
    expect(e.join('\n')).toMatch(/unknown owner x/);
    expect(e.join('\n')).toMatch(/duplicate task id: a/);
  });
  it('detects deadlocks', () => {
    const e = validateTasks(
      [
        { id: 'a1', owner: 'A', requires: ['b2'] },
        { id: 'b1', owner: 'B', requires: ['a1'] },
        { id: 'b2', owner: 'B', requires: [] },
      ],
      ['A', 'B'],
    );
    expect(e.join('\n')).toMatch(/deadlock/);
  });
});

describe('TaskManager', () => {
  it('runs tasks in dependency order across agents and fires hand-offs', async () => {
    const s = new Scheduler({ raf: null });
    const agents = mk(['D', 'T'], s);
    const log = [];
    const handoffs = [];
    const tasks = [
      { id: 'layout', phase: 'p', owner: 'D', label: 'l', requires: [], run: async () => { await s.sleep(100); log.push('layout'); } },
      { id: 'title', phase: 'p', owner: 'T', label: 't', requires: ['layout'], run: async () => { log.push('title'); } },
    ];
    const tm = new TaskManager({ tasks, agents, scheduler: s, hooks: { onHandoff: async (f, t) => handoffs.push([f.id, t.id]) } });
    const p = tm.run();
    for (let i = 0; i < 20; i++) { s.tick(16); await flush(); }
    await p;
    expect(log).toEqual(['layout', 'title']);
    expect(handoffs).toEqual([['D', 'T']]);
    expect(tm.complete).toBe(true);
    expect(tm.progress).toBe(1);
  });
  it('locks prevent two agents acting on one resource at the same time', async () => {
    const s = new Scheduler({ raf: null });
    const agents = mk(['A', 'B'], s);
    let inside = 0, max = 0;
    const run = async () => { inside++; max = Math.max(max, inside); await s.sleep(50); inside--; };
    const tasks = [
      { id: 'a', phase: 'p', owner: 'A', label: '', requires: [], locks: ['el'], run },
      { id: 'b', phase: 'p', owner: 'B', label: '', requires: [], locks: ['el'], run },
    ];
    const tm = new TaskManager({ tasks, agents, scheduler: s });
    const p = tm.run();
    for (let i = 0; i < 20; i++) { s.tick(16); await flush(); }
    await p;
    expect(max).toBe(1);
  });
  it('cancel stops the run without throwing', async () => {
    const s = new Scheduler({ raf: null });
    const agents = mk(['A'], s);
    const tasks = [{ id: 'a', phase: 'p', owner: 'A', label: '', requires: [], run: () => s.sleep(10000) }];
    const tm = new TaskManager({ tasks, agents, scheduler: s });
    const p = tm.run();
    await flush();
    tm.cancel();
    s.cancelAll();
    await expect(p).resolves.toBeUndefined();
  });
});

describe('Agent', () => {
  it('moves smoothly to its target and updates status', async () => {
    const s = new Scheduler({ raf: null });
    const a = new Agent({ id: 'x', name: 'x', color: '#fff', scheduler: s });
    a.place(0, 0);
    const p = a.moveTo(300, 200, { duration: 200 });
    const xs = [];
    for (let i = 0; i < 20; i++) { s.tick(16); xs.push(a.pos.x); await flush(); }
    await p;
    expect(a.pos.x).toBeCloseTo(300, 3);
    expect(a.pos.y).toBeCloseTo(200, 3);
    expect(xs.every((v, i) => i === 0 || v >= xs[i - 1] - 80)).toBe(true);
  });
});
