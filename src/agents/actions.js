import { ease } from './Scheduler.js';
import { pageRect, centerOf } from './dom.js';
import { sound } from './sound.js';

/** Verbs an agent can perform on the real page. Every verb leaves its result on the page. */
export class Actions {
  constructor({ scheduler, renderer }) {
    this.s = scheduler;
    this.r = renderer;
  }

  /** Wait (idle, drifting) until the virtual clock reaches `ms`. */
  async until(agent, ms) {
    const d = ms - this.s.time;
    if (d <= 0) return;
    agent.setStatus('waiting', '');
    await this.s.sleep(d);
    agent.setStatus('working');
  }

  wait(ms) {
    return this.s.sleep(ms);
  }

  say(agent, text) {
    agent.setStatus(agent.status, text);
  }

  click(agent) {
    agent.click();
    this.r.ripple(agent.pos.x, agent.pos.y, agent.color);
    sound.click();
  }

  /** Drag a glass wireframe box over an element; the element becomes an empty placeholder. */
  async select(agent, el, name = 'Frame', label = '') {
    if (!el) return null;
    const r = pageRect(el);
    if (label) this.say(agent, label);
    await agent.moveTo(r.x - 2, r.y - 2);
    const sel = this.r.selection(name);
    sel.set(r.x, r.y, 0, 0);
    this.click(agent);
    const dur = Math.min(760, 320 + (r.w + r.h) * 0.18);
    await this.s.tween(
      dur,
      (t) => {
        const w = r.w * t;
        const h = r.h * t;
        sel.set(r.x, r.y, w, h);
        agent.pos.x = r.x + w;
        agent.pos.y = r.y + h;
      },
      ease.inOutCubic,
    );
    el.dataset.s = 'wire';
    return sel;
  }

  /** The wireframe dissolves into the real content. */
  commit(agent, el, sel) {
    if (!el) return;
    this.click(agent);
    el.dataset.s = 'built';
    sel?.done();
  }

  /** Reveal characters one by one while the cursor rides the caret. */
  async type(agent, el, { ms = 900 } = {}) {
    if (!el) return;
    const chars = Array.from(el.querySelectorAll('.ch'));
    el.classList.add('typing');
    const n = chars.length;
    if (!n) return;
    let shown = 0;
    await this.s.tween(
      Math.max(250, ms),
      (t) => {
        const target = Math.floor(t * n + (t >= 1 ? 1 : 0));
        while (shown < Math.min(n, target)) {
          chars[shown].classList.add('on');
          shown++;
          if (shown % 4 === 0) sound.tick();
        }
        const c = chars[Math.max(0, shown - 1)];
        const cr = c.getBoundingClientRect();
        const tx = cr.right + window.scrollX + 6;
        const ty = cr.bottom + window.scrollY - 2;
        agent.pos.x += (tx - agent.pos.x) * 0.4;
        agent.pos.y += (ty - agent.pos.y) * 0.4;
      },
      ease.linear,
    );
    chars.forEach((c) => c.classList.add('on'));
    el.classList.remove('typing');
  }

  /** Turn the key phrases red, one by one. */
  async highlight(agent, el) {
    if (!el) return;
    for (const w of Array.from(el.querySelectorAll('.hl'))) {
      const r = pageRect(w);
      await agent.moveTo(r.x + r.w * 0.5, r.y + r.h * 0.9, { duration: 240 });
      this.click(agent);
      w.classList.add('on');
      await this.s.sleep(60);
    }
  }

  /** Giant outline word is filled left → right with the red gradient. */
  async fill(agent, el, ms = 1400) {
    if (!el) return;
    const r = pageRect(el);
    await this.s.tween(
      ms,
      (t) => {
        el.style.setProperty('--p', (t * 100).toFixed(1) + '%');
        agent.pos.x = r.x + r.w * t;
        agent.pos.y = r.y + r.h * 0.62;
      },
      ease.inOutSine,
    );
    el.style.setProperty('--p', '100%');
  }

  /** Counters (supports decimals). */
  async countUp(agent, els, ms = 1100) {
    const list = els.filter(Boolean);
    if (!list.length) return;
    this.click(agent);
    await this.s.tween(
      ms,
      (t) => {
        for (const el of list) el.textContent = fmtCount(el, Number(el.dataset.count) * t);
      },
      ease.outCubic,
    );
    for (const el of list) el.textContent = fmtCount(el, Number(el.dataset.count));
  }

  async activate(agent, el, label) {
    if (!el) return;
    const c = centerOf(el);
    await agent.moveTo(c.x, c.y, { duration: 420 });
    this.r.pulse(c.x, c.y, agent.color, Math.min(300, Math.max(120, pageRect(el).w * 0.5)));
    this.click(agent);
    el.classList.add('live');
    if (label) this.say(agent, label);
    await this.s.sleep(200);
  }

  resetDom() {
    document.querySelectorAll('[data-s]').forEach((e) => e.removeAttribute('data-s'));
    document.querySelectorAll('.typing').forEach((e) => e.classList.remove('typing'));
    document.querySelectorAll('.ch.on, .hl.on, .live, .amb-hover').forEach((e) => e.classList.remove('on', 'live', 'amb-hover'));
    document.querySelectorAll('[style*="--p"]').forEach((e) => e.style.removeProperty('--p'));
    document.querySelectorAll('[data-count]').forEach((e) => (e.textContent = fmtCount(e, Number(e.dataset.count))));
    this.r?.clearTemp();
  }

  finalizeDom() {
    document.querySelectorAll('.typing').forEach((e) => e.classList.remove('typing'));
    document.querySelectorAll('[style*="--p"]').forEach((e) => e.style.removeProperty('--p'));
    document.querySelectorAll('[data-count]').forEach((e) => (e.textContent = fmtCount(e, Number(e.dataset.count))));
    document.querySelectorAll('.lv').forEach((e) => e.classList.add('live'));
    this.r?.clearTemp();
  }
}

export function fmtCount(el, v) {
  const dec = Number(el.dataset.decimals || 0);
  const pad = Number(el.dataset.pad || 0);
  const suffix = el.dataset.suffix || '';
  const body = dec ? v.toFixed(dec) : String(Math.round(v)).padStart(pad, '0');
  return body + suffix;
}
