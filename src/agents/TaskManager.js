import { CancelledError } from './Scheduler.js';

/**
 * Task shape:
 *  { id, phase, owner, label, requires: [taskId], locks: [key], weight, run(ctx) }
 *
 *  start state : pending  → (all `requires` done) → active
 *  end state   : done     (emits 'done' so dependants may start)
 *
 * Each agent owns an ordered queue of tasks. A task only starts when every task
 * it `requires` has finished — that is the visible hand-off between agents.
 * `locks` are exclusive resources (e.g. an element) so two agents can never act
 * on the same thing at once.
 */

/** Static check: unknown owners/dependencies and deadlocks (pure — used in tests). */
export function validateTasks(tasks, agentIds) {
  const errors = [];
  const ids = new Set();
  for (const t of tasks) {
    if (ids.has(t.id)) errors.push(`duplicate task id: ${t.id}`);
    ids.add(t.id);
    if (!agentIds.includes(t.owner)) errors.push(`task ${t.id}: unknown owner ${t.owner}`);
  }
  for (const t of tasks) for (const r of t.requires || []) if (!ids.has(r)) errors.push(`task ${t.id}: unknown requirement ${r}`);
  if (errors.length) return errors;

  // Simulate completion order respecting per-agent ordering to detect deadlocks.
  const queues = new Map(agentIds.map((a) => [a, tasks.filter((t) => t.owner === a)]));
  const done = new Set();
  let progressed = true;
  while (progressed) {
    progressed = false;
    for (const [, q] of queues) {
      while (q.length && (q[0].requires || []).every((r) => done.has(r))) {
        done.add(q.shift().id);
        progressed = true;
      }
    }
  }
  for (const [a, q] of queues) if (q.length) errors.push(`deadlock: agent ${a} is stuck at task ${q[0].id}`);
  return errors;
}

class Deferred {
  constructor() {
    this.done = false;
    this.promise = new Promise((res, rej) => {
      this._res = res;
      this._rej = rej;
    });
    this.promise.catch(() => {});
  }
  resolve() {
    this.done = true;
    this._res();
  }
  reject(e) {
    this._rej(e);
  }
}

export class TaskManager {
  constructor({ tasks, agents, scheduler, hooks = {} }) {
    this.tasks = tasks;
    this.agents = agents; // Map id -> Agent
    this.scheduler = scheduler;
    this.hooks = hooks; // { onStart(task, agent), onDone(task, agent), onHandoff(from, to, task), onProgress() }
    this.state = new Map(tasks.map((t) => [t.id, 'pending']));
    this.deferred = new Map(tasks.map((t) => [t.id, new Deferred()]));
    this.locks = new Map(); // key -> Promise chain tail
    this.cancelled = false;
    this.totalWeight = tasks.reduce((s, t) => s + (t.weight ?? 1), 0);
    this.phase = tasks[0]?.phase ?? '';
  }

  get progress() {
    let d = 0;
    for (const t of this.tasks) if (this.state.get(t.id) === 'done') d += t.weight ?? 1;
    return this.totalWeight ? d / this.totalWeight : 1;
  }

  get complete() {
    return [...this.state.values()].every((s) => s === 'done');
  }

  queueFor(agentId) {
    return this.tasks.filter((t) => t.owner === agentId).map((t) => t.id);
  }

  cancel() {
    this.cancelled = true;
    for (const d of this.deferred.values()) if (!d.done) d.reject(new CancelledError());
  }

  async _acquire(keys) {
    // Acquire in sorted order → no lock-order deadlocks.
    const sorted = [...keys].sort();
    const releases = [];
    for (const k of sorted) {
      const prev = this.locks.get(k) || Promise.resolve();
      let release;
      const next = new Promise((r) => (release = r));
      this.locks.set(k, prev.then(() => next));
      await prev;
      releases.push(release);
    }
    return () => releases.forEach((r) => r());
  }

  async _runAgent(agentId) {
    const agent = this.agents.get(agentId);
    const myTasks = this.tasks.filter((t) => t.owner === agentId);
    agent.queue = myTasks.map((t) => t.id);
    for (const task of myTasks) {
      if (this.cancelled) return;
      const reqs = task.requires || [];
      if (reqs.some((r) => !this.deferred.get(r).done)) {
        agent.setStatus('waiting', '');
        await Promise.all(reqs.map((r) => this.deferred.get(r).promise));
      }
      // Hand-off: dependency finished by a different agent.
      const from = reqs
        .map((r) => this.tasks.find((t) => t.id === r))
        .filter((t) => t.owner !== agentId)
        .map((t) => this.agents.get(t.owner))
        .pop();
      const release = task.locks?.length ? await this._acquire(task.locks) : () => {};
      this.state.set(task.id, 'active');
      this.phase = task.phase;
      agent.task = task.id;
      agent.setStatus('working', task.label);
      this.hooks.onStart?.(task, agent);
      try {
        if (from && this.hooks.onHandoff) await this.hooks.onHandoff(from, agent, task);
        await task.run({ agent, task });
      } finally {
        release();
      }
      this.state.set(task.id, 'done');
      agent.queue.shift();
      this.hooks.onDone?.(task, agent);
      this.hooks.onProgress?.(this.progress);
      this.deferred.get(task.id).resolve();
    }
    agent.task = null;
    agent.setStatus('done', 'idle');
  }

  /** Runs every agent concurrently; resolves when the whole choreography is finished. */
  async run() {
    const errors = validateTasks(this.tasks, [...this.agents.keys()]);
    if (errors.length) throw new Error('Invalid choreography:\n' + errors.join('\n'));
    const runners = [...this.agents.keys()].map((id) =>
      this._runAgent(id).catch((e) => {
        if (!(e instanceof CancelledError)) throw e;
      }),
    );
    await Promise.all(runners);
  }
}
