import { ease } from './Scheduler.js';

/**
 * Agent — an autonomous worker with an identity, a position, a target,
 * a speed, a status and an action queue.
 *
 * Positions are PAGE coordinates (document space) so a cursor stays glued to
 * the element it is working on while the page scrolls.
 */
export class Agent {
  constructor({ id, name, tag, color, speed = 900, scheduler }) {
    this.id = id;
    this.name = name;
    this.tag = tag;
    this.color = color;
    this.speed = speed; // px per second while travelling
    this.scheduler = scheduler;

    this.pos = { x: -200, y: -200 };
    this.target = { x: -200, y: -200 };
    this.task = null; // current task id
    this.label = ''; // short human-readable activity shown next to the cursor
    this.status = 'idle'; // idle | moving | working | waiting | done
    this.queue = []; // ordered list of task ids (set by TaskManager)
    this.visible = false;
    this.mode = 'build'; // build | ambient | human
    this.pressed = 0; // 0..1 click feedback intensity
    this.listeners = new Set();
  }

  onChange(cb) {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }
  _emit() {
    for (const l of this.listeners) l(this);
  }

  setStatus(status, label) {
    this.status = status;
    if (label !== undefined) this.label = label;
    this._emit();
  }

  place(x, y) {
    this.pos.x = x;
    this.pos.y = y;
    this.target.x = x;
    this.target.y = y;
  }

  /** Smooth, slightly curved travel with ease-in-out (never a straight robotic line). */
  async moveTo(x, y, { duration, arc = 0.12, easing = ease.inOutCubic } = {}) {
    const from = { x: this.pos.x, y: this.pos.y };
    this.target = { x, y };
    const dx = x - from.x;
    const dy = y - from.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 1) return;
    const dur = duration ?? Math.min(1300, Math.max(260, (dist / this.speed) * 1000));
    // Control point offset perpendicular to the travel direction.
    const nx = -dy / dist;
    const ny = dx / dist;
    const bend = Math.min(140, dist * arc) * (this._bendSign = -(this._bendSign || 1));
    const cx = (from.x + x) / 2 + nx * bend;
    const cy = (from.y + y) / 2 + ny * bend;
    const prev = this.status;
    this.setStatus('moving');
    await this.scheduler.tween(
      dur,
      (t) => {
        const u = 1 - t;
        this.pos.x = u * u * from.x + 2 * u * t * cx + t * t * x;
        this.pos.y = u * u * from.y + 2 * u * t * cy + t * t * y;
      },
      easing,
    );
    this.setStatus(prev === 'moving' ? 'working' : prev);
  }

  /** Click / tap feedback pulse (rendered by cursorRenderer). */
  click() {
    this.pressed = 1;
    this._emit();
    if (this.onClick) this.onClick(this);
  }
}
