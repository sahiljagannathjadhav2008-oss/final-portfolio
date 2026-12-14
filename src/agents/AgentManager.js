import { Scheduler, CancelledError, ease } from './Scheduler.js';
import { Agent } from './Agent.js';
import { TaskManager } from './TaskManager.js';
import { CursorRenderer } from './cursorRenderer.js';
import { Actions } from './actions.js';
import { buildChoreography, cameraKeys, phaseAt, TOTAL } from './choreography.js';
import { monotoneY } from './camera.js';
import { sound } from './sound.js';
import { isMobile, bx, pageRect } from './dom.js';

/* Where idle agents hover (fractions of the viewport) — they follow the camera. */
const HOME = [
  [0.08, 0.3], [0.2, 0.18], [0.34, 0.12], [0.5, 0.1], [0.66, 0.14], [0.8, 0.2], [0.92, 0.32], [0.94, 0.55],
  [0.9, 0.78], [0.78, 0.88], [0.62, 0.92], [0.46, 0.9], [0.3, 0.88], [0.15, 0.8], [0.06, 0.6], [0.12, 0.46],
];

export class AgentManager {
  constructor({ roster, speed = 1 }) {
    this.roster = roster;
    this.speed = speed;
    this.listeners = new Set();
    this.snapshot = { status: 'idle', phaseLabel: 'LOADING', progress: 0, loader: false, agentsHidden: false, mode: 'agents' };
    this.runId = 0;
  }

  subscribe = (cb) => {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  };
  getSnapshot = () => this.snapshot;
  _set(patch) {
    this.snapshot = { ...this.snapshot, ...patch };
    for (const l of this.listeners) l();
  }

  mount() {
    const mobile = isMobile();
    this.scheduler = new Scheduler();
    this.scheduler.speed = this.speed;
    this.renderer = new CursorRenderer({ scheduler: this.scheduler, maxTrail: mobile ? 10 : 20, dpr: mobile ? 1 : undefined });
    this.renderer.mount(document.body);
    this.actions = new Actions({ scheduler: this.scheduler, renderer: this.renderer });
    this.agents = new Map(
      this.roster.map((r, i) => {
        const a = new Agent({ id: r.id, name: r.role, tag: r.role, color: r.color, speed: mobile ? 800 : 1100, scheduler: this.scheduler });
        a.homeIdx = i;
        this.renderer.addAgent(a, { mini: mobile && i >= 6 });
        return [r.id, a];
      }),
    );
    this.scheduler.start();
    this.unframe = this.scheduler.onFrame((dt, paused) => this._frame(dt, paused));
  }

  destroy() {
    this.runId++;
    this.unframe?.();
    this.tm?.cancel();
    this.scheduler?.cancelAll();
    this.scheduler?.stop();
    this.renderer?.destroy();
    document.documentElement.classList.remove('building');
    this._clearSpacers(false);
  }

  _setSpacers(top, bot) {
    const st = this._root().style;
    this.spTop = top;
    this.spBot = bot;
    st.setProperty('--sp-top', top + 'px');
    st.setProperty('--sp-bot', bot + 'px');
  }

  /** Remove the build-time blank space above/below the page without any visible jump. */
  _clearSpacers(animate) {
    const top = this.spTop || 0;
    const bot = this.spBot || 0;
    if (!top && !bot) return;
    const y = window.scrollY;
    this._setSpacers(0, bot);
    window.scrollTo({ top: Math.max(0, y - top), left: 0, behavior: 'instant' });
    if (!animate || !bot) { this._setSpacers(0, 0); this.renderer?.syncHeight(); return; }
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / 700);
      this._setSpacers(0, bot * (1 - ease.inOutCubic(k)));
      if (k < 1) requestAnimationFrame(step);
      else { this._setSpacers(0, 0); this.renderer?.syncHeight(); }
    };
    requestAnimationFrame(step);
  }

  _root() { return document.documentElement; }
  _lockScroll(on) { this._root().classList.toggle('building', on); }

  /** per-frame: camera drift + idle agents follow the viewport */
  _frame(dt, paused) {
    if (this.snapshot.status !== 'running' && this.snapshot.status !== 'paused') return;
    if (paused) return;
    const t = this.scheduler.time;
    if (this.keys) {
      const y = monotoneY(this.keys, t);
      window.scrollTo({ top: y, left: 0, behavior: 'instant' });
    }
    if (this.following) {
      const k = 1 - Math.exp(-dt / 380);
      const mobile = isMobile();
      for (const a of this.agents.values()) {
        if (a.status !== 'waiting' || !a.visible) continue;
        const [fx, fy] = HOME[a.homeIdx % HOME.length];
        const tx = window.scrollX + window.innerWidth * fx;
        const ty = window.scrollY + window.innerHeight * (0.52 + fy * 0.44);
        a.pos.x += (tx - a.pos.x) * k;
        a.pos.y += (ty - a.pos.y) * k;
      }
    }
    if (this.absorbing) return;
    const s = this.snapshot;
    const label = phaseAt(t);
    const progress = Math.min(0.99, t / TOTAL);
    if (label !== s.phaseLabel || Math.abs(progress - s.progress) > 0.004) this._set({ phaseLabel: label, progress });
    const loader = t < 1700;
    if (loader !== s.loader) this._set({ loader });
  }

  async play({ speed } = {}) {
    const myRun = ++this.runId;
    this.tm?.cancel();
    this.scheduler.cancelAll();
    this.scheduler.resume();
    this.scheduler.time = 0;
    this.absorbing = false;
    this.scheduler.speed = speed || this.speed;
    this.following = false;

    this.actions.resetDom();
    this._root().setAttribute('data-build', 'running');
    this._setSpacers(window.innerHeight * 0.62, window.innerHeight * 0.62);
    this._lockScroll(true);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    this.renderer.setHidden(false);
    this.renderer.syncHeight();
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    this.agents.forEach((a) => {
      a.visible = false;
      a.mode = 'build';
      a.label = '';
      a.place(cx, cy);
      a.scale = 1;
      a.alpha = undefined;
      this.renderer.items.get(a).trail.length = 0;
    });
    this._set({ status: 'running', phaseLabel: 'LOADING', progress: 0, loader: true, mode: 'agents' });

    const tasks = buildChoreography(this.actions);
    // keys depend on layout (hidden content keeps its box); computed once, after the spacers exist
    this.renderer.syncHeight();
    this.keys = cameraKeys(tasks);
    this.tm = new TaskManager({
      tasks,
      agents: this.agents,
      scheduler: this.scheduler,
      hooks: {},
    });

    // Loader burst: all cursors fly out of the "AS" badge to their posts.
    (async () => {
      try {
        await this.scheduler.sleep(1000);
        if (this.runId !== myRun) return;
        const mobile = isMobile();
        const moves = [...this.agents.values()].map((a) => {
          a.visible = true;
          const [fx, fy] = HOME[a.homeIdx % HOME.length];
          const tx = window.innerWidth * fx;
          const ty = window.innerHeight * (0.52 + fy * 0.44);
          const sx = a.pos.x, sy = a.pos.y;
          return this.scheduler.tween(620, (t) => {
            a.pos.x = sx + (tx - sx) * t;
            a.pos.y = sy + (ty - sy) * t + Math.sin(t * Math.PI) * -40 * (a.homeIdx % 2 ? 1 : -1);
          }, ease.outCubic);
        });
        await Promise.all(moves);
        this.following = true;
      } catch (e) {
        if (!(e instanceof CancelledError)) throw e;
      }
    })();

    try {
      await Promise.all([this.tm.run(), this.scheduler.sleep(TOTAL)]);
    } catch (e) {
      if (!(e instanceof CancelledError)) {
        console.error('[agents] choreography error', e);
        if (this.runId === myRun) this._finish(true);
        return;
      }
    }
    if (this.runId !== myRun) return;
    try {
      await this._absorb(myRun);
    } catch (e) {
      if (!(e instanceof CancelledError)) throw e;
    }
    if (this.runId !== myRun) return;
    this._finish(false);
  }

  /** All cursors fly into the contact sphere and become part of it (no cursor leaves it again). */
  async _absorb(myRun) {
    const el = bx('ct-sphere');
    if (!el) return;
    const sph = el.querySelector('.sphere') || el;
    const sr = pageRect(sph);
    const cx = sr.x + sr.w / 2;
    const cy = sr.y + sr.h / 2;
    this.following = false;
    this.absorbing = true;
    this._set({ phaseLabel: 'TEAM JOINED', progress: 0.99 });
    this.keys = null;
    // bring the sphere to the middle of the screen so the cursors visibly fly into it
    const y0 = window.scrollY;
    const y1 = Math.max(0, Math.min(document.documentElement.scrollHeight - window.innerHeight, cy - window.innerHeight * 0.48));
    await this.scheduler.tween(800, (t) => window.scrollTo({ top: y0 + (y1 - y0) * t, left: 0, behavior: 'instant' }));
    this._set({ phaseLabel: 'TEAM JOINED', progress: 0.99 });
    const list = [...this.agents.values()].filter((a) => a.visible);
    await Promise.all(
      list.map(async (a, i) => {
        a.setStatus('working', '');
        await this.scheduler.sleep(i * 50);
        if (this.runId !== myRun) return;
        const sx = a.pos.x, sy = a.pos.y;
        const bend = (i % 2 ? 1 : -1) * 70;
        await this.scheduler.tween(950, (t) => {
          a.pos.x = sx + (cx - sx) * t + Math.sin(t * Math.PI) * bend;
          a.pos.y = sy + (cy - sy) * t - Math.sin(t * Math.PI) * 30;
          a.scale = 1 - 0.85 * t;
          a.alpha = t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1;
        }, ease.inOutCubic);
        a.visible = false;
      }),
    );
    this.renderer.pulse(cx, cy, '#ff2a1f', Math.min(380, sr.w * 0.8));
    await this.scheduler.sleep(500);
  }

  _finish(skipped) {
    this.absorbing = false;
    this.tm?.cancel();
    this.scheduler.cancelAll();
    this.scheduler.resume();
    this.following = false;
    this.keys = null;
    this.actions.finalizeDom();
    this._root().removeAttribute('data-build');
    this._lockScroll(false);
    this._clearSpacers(!skipped);
    this.runId++;
    this.agents.forEach((a) => {
      a.mode = 'done';
      a.setStatus('idle', '');
      a.visible = false;
      a.scale = 1;
      a.alpha = undefined;
    });
    this._set({ status: 'complete', progress: 1, phaseLabel: 'BUILD COMPLETE', loader: false });
    sound.done();
  }

  settle() {
    this._root().removeAttribute('data-build');
    this.actions.finalizeDom();
    this._set({ status: 'complete', progress: 1, phaseLabel: 'BUILD COMPLETE', mode: 'static', loader: false });
  }

  pause() {
    if (this.snapshot.status !== 'running') return;
    this.scheduler.pause();
    this._set({ status: 'paused' });
  }
  resume() {
    if (this.snapshot.status !== 'paused') return;
    this.scheduler.resume();
    this._set({ status: 'running' });
  }
  togglePause() { this.snapshot.status === 'paused' ? this.resume() : this.pause(); }

  skip() {
    if (this.snapshot.status !== 'running' && this.snapshot.status !== 'paused') return;
    this._finish(true);
  }
  replay() { this.play(); }

  setAgentsHidden(hidden) {
    this._set({ agentsHidden: hidden });
    this.renderer.setHidden(hidden);
  }
}
