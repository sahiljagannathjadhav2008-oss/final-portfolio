import { docHeight } from './dom.js';

/**
 * CursorRenderer — agent cursors (small glowing arrows + one tiny role pill),
 * canvas trails, glass wireframe selection boxes (blue handles + chips),
 * click ripples, pulses. The overlay layer is pointer-events:none.
 */
const ARROW = '<svg class="cur-arrow" viewBox="0 0 24 28" width="17" height="20" aria-hidden="true"><path d="M2 1.5l18 11.2-7.6 1.6-3.6 8.2z" fill="var(--c)" stroke="rgba(0,0,0,.85)" stroke-width="1.4" stroke-linejoin="round"/></svg>';

export class CursorRenderer {
  constructor({ scheduler, maxTrail = 18, dpr = Math.min(2, window.devicePixelRatio || 1) }) {
    this.scheduler = scheduler;
    this.maxTrail = maxTrail;
    this.dpr = dpr;
    this.items = new Map();
    this.temp = new Set();
    this.hidden = false;
  }

  mount(parent = document.body) {
    this.layer = document.createElement('div');
    this.layer.className = 'agp-layer';
    this.layer.setAttribute('aria-hidden', 'true');
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'agp-trails';
    this.canvas.setAttribute('aria-hidden', 'true');
    parent.append(this.layer, this.canvas);
    this.ctx = this.canvas.getContext('2d');
    this._resize = () => {
      this.canvas.width = Math.floor(window.innerWidth * this.dpr);
      this.canvas.height = Math.floor(window.innerHeight * this.dpr);
      this.canvas.style.width = window.innerWidth + 'px';
      this.canvas.style.height = window.innerHeight + 'px';
      this.syncHeight();
    };
    this._resize();
    window.addEventListener('resize', this._resize);
    if (typeof ResizeObserver !== 'undefined') {
      this.ro = new ResizeObserver(() => this.syncHeight());
      this.ro.observe(document.body);
    }
    this.unsub = this.scheduler.onFrame(() => this.render());
  }

  syncHeight() {
    if (this.layer) this.layer.style.height = docHeight() + 'px';
  }

  destroy() {
    this.unsub?.();
    window.removeEventListener('resize', this._resize);
    this.ro?.disconnect();
    this.layer?.remove();
    this.canvas?.remove();
    this.items.clear();
  }

  addAgent(agent, { mini = false } = {}) {
    const el = document.createElement('div');
    el.className = 'cur' + (mini ? ' mini' : '');
    el.dataset.agent = agent.id;
    el.style.setProperty('--c', agent.color);
    el.innerHTML = `${ARROW}<div class="cur-tag"><b>${agent.tag || agent.name}</b><span class="act"></span></div>`;
    this.layer.append(el);
    this.items.set(agent, { el, actEl: el.querySelector('.act'), lastLabel: null, trail: [], lastVisible: false, seed: this.items.size });
  }

  setHidden(h) {
    this.hidden = h;
    this.layer?.classList.toggle('agp-hidden', h);
    if (this.canvas) this.canvas.style.display = h ? 'none' : '';
  }

  render() {
    if (!this.layer) return;
    const sx = window.scrollX;
    const sy = window.scrollY;
    const ctx = this.ctx;
    const now = this.scheduler.time;
    if (!this.hidden) ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    for (const [agent, it] of this.items) {
      const { el } = it;
      if (agent.visible !== it.lastVisible) {
        el.classList.toggle('on', agent.visible);
        it.lastVisible = agent.visible;
      }
      if (!agent.visible) continue;
      // gentle idle drift (visual only) while an agent is waiting for its next task
      let ox = 0;
      let oy = 0;
      if (agent.status === 'waiting') {
        ox = Math.sin(now * 0.0011 + it.seed * 1.7) * 9;
        oy = Math.cos(now * 0.0009 + it.seed * 2.3) * 7;
      }
      const x = agent.pos.x + ox;
      const y = agent.pos.y + oy;
      el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)` + (agent.scale != null && agent.scale !== 1 ? ` scale(${agent.scale.toFixed(3)})` : '');
      el.style.opacity = agent.alpha != null && agent.alpha < 1 ? agent.alpha.toFixed(3) : '';
      el.dataset.status = agent.status;
      if (it.lastLabel !== agent.label) {
        it.actEl.textContent = agent.label ? ' · ' + agent.label : '';
        it.lastLabel = agent.label;
      }
      if (agent.pressed > 0) {
        agent.pressed = Math.max(0, agent.pressed - 0.08);
        el.style.setProperty('--press', agent.pressed.toFixed(2));
      }
      const trail = it.trail;
      while (agent.status === 'waiting' && trail.length > 5) trail.shift();
      const last = trail[trail.length - 1];
      if (!last || Math.hypot(x - last.x, y - last.y) > 2.4) {
        trail.push({ x, y });
        if (trail.length > this.maxTrail) trail.shift();
      } else if (trail.length) trail.shift();
      if (!this.hidden && trail.length > 1) {
        ctx.save();
        ctx.scale(this.dpr, this.dpr);
        ctx.lineCap = 'round';
        ctx.strokeStyle = agent.color;
        for (let i = 1; i < trail.length; i++) {
          const k = i / trail.length;
          ctx.globalAlpha = k * 0.5;
          ctx.lineWidth = 0.5 + k * 2.2;
          ctx.beginPath();
          ctx.moveTo(trail[i - 1].x - sx, trail[i - 1].y - sy);
          ctx.lineTo(trail[i].x - sx, trail[i].y - sy);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }

  _temp(el, ttl) {
    this.layer.append(el);
    this.temp.add(el);
    if (ttl) setTimeout(() => this.drop(el), ttl);
    return el;
  }
  drop(el) {
    el.remove();
    this.temp.delete(el);
  }
  clearTemp() {
    for (const el of this.temp) el.remove();
    this.temp.clear();
  }

  /** Glass wireframe box: translucent fill, thin border, blue handles, blue name + size chips. */
  selection(name = 'Frame') {
    const el = document.createElement('div');
    el.className = 'sel';
    el.innerHTML = `<i class="chip tl">${name}</i><i class="chip bm"></i>${'<b class="hd"></b>'.repeat(8)}`;
    const size = el.querySelector('.bm');
    this._temp(el);
    return {
      el,
      set: (x, y, w, h) => {
        el.style.transform = `translate3d(${x}px,${y}px,0)`;
        el.style.width = Math.max(0, w) + 'px';
        el.style.height = Math.max(0, h) + 'px';
        size.textContent = `${Math.round(w)} × ${Math.round(h)}`;
      },
      done: (ttl = 420) => {
        el.classList.add('sel-done');
        setTimeout(() => this.drop(el), ttl);
      },
    };
  }

  ripple(x, y, color) {
    const el = document.createElement('div');
    el.className = 'ripple';
    el.style.setProperty('--c', color);
    el.style.transform = `translate3d(${x}px,${y}px,0)`;
    this._temp(el, 700);
  }

  pulse(x, y, color, size = 120) {
    const el = document.createElement('div');
    el.className = 'pulse';
    el.style.setProperty('--c', color);
    el.style.setProperty('--s', size + 'px');
    el.style.transform = `translate3d(${x}px,${y}px,0)`;
    this._temp(el, 1100);
  }
}
