import { $, $$, bx, pageRect } from './dom.js';
import { monotoneKeys } from './camera.js';

/**
 * The deterministic ~49 s build, as data.
 * Times are virtual milliseconds. Every box job has:  sel (when the agent starts dragging the
 * glass wireframe) and res (when the wireframe resolves into real content). The camera
 * (camera keys below) scrolls continuously so each section is on screen before its first `sel`.
 */
export const TOTAL = 49000;

export const PHASES = [
  [0, 'LOADING'],
  [1500, 'WIREFRAMING'],
  [3500, 'BUILDING HERO'],
  [6900, 'ABOUT'],
  [14200, 'PROJECTS'],
  [24300, 'EXPERIENCE'],
  [30900, 'PHILOSOPHY'],
  [35800, 'TOOLKIT'],
  [41900, 'CONTACT'],
  [47500, 'FINALISING'],
];
export const phaseAt = (t) => PHASES.reduce((p, [ts, l]) => (t >= ts ? l : p), PHASES[0][1]);

export function buildChoreography(A) {
  const tasks = [];
  const nth = (id, n) => bx(`${id}-${n}`);
  const typeMs = (el, cps) => ((el?.querySelectorAll('.ch').length || 10) / cps) * 1000;

  /** A box job: drag a wireframe at `sel`, resolve it at `res`, then run `after`. */
  const job = (agent, id, sel, res, bxId, name, label, after, requires = []) =>
    tasks.push({
      id,
      phase: 'build',
      owner: agent,
      at: sel,
      res,
      bxId,
      label,
      requires,
      weight: 1,
      locks: [`el:${bxId}`],
      run: async ({ agent: ag }) => {
        await A.until(ag, sel);
        const el = bx(bxId);
        if (!el) return;
        const box = await A.select(ag, el, name, label);
        await A.until(ag, res);
        A.commit(ag, el, box);
        if (after) await after(ag, el);
      },
    });

  const typeThenHl = (cps, hl = true) => async (ag, el) => {
    await A.type(ag, el, { ms: typeMs(el, cps) });
    if (hl) await A.highlight(ag, el);
  };
  const typeOnly = (cps) => async (ag, el) => A.type(ag, el, { ms: typeMs(el, cps) });

  /* ----------------------------- HERO ----------------------------- */
  job('a01', 'hero-giant', 1700, 2700, 'hero-giant', 'Heading', 'sizing title', async (ag, el) => {
    A.say(ag, 'filling gradient');
    await A.fill(ag, el, 1300);
  });
  job('a03', 'hero-name', 3100, 4600, 'hero-name', 'Name', 'setting name', typeOnly(18));
  job('a04', 'hero-hello', 3000, 4200, 'hero-hello', 'Text', 'writing', typeOnly(12));
  job('a05', 'hero-role', 3400, 4800, 'hero-role', 'Text', 'role line', typeOnly(30));
  job('a06', 'hero-desc', 3700, 5000, 'hero-desc', 'Paragraph', 'copy', typeOnly(90));
  job('a07', 'hero-cta', 4000, 5500, 'hero-cta', 'Button', 'wiring button');
  job('a08', 'hero-card', 3600, 5100, 'hero-card', 'Card', 'styling card');
  job('a09', 'hero-stat-1', 4000, 5800, 'hero-stat-1', 'Stat', 'data', async (ag, el) => A.countUp(ag, $$('[data-count]', el), 1400));
  job('a10', 'hero-stat-2', 4100, 5900, 'hero-stat-2', 'Stat', 'data', async (ag, el) => A.countUp(ag, $$('[data-count]', el), 1400));
  job('a11', 'hero-stat-3', 4200, 6000, 'hero-stat-3', 'Stat', 'data', async (ag, el) => A.countUp(ag, $$('[data-count]', el), 1400));
  job('a12', 'hero-grid', 1800, 3000, 'hero-grid', 'Grid', 'drawing grid floor');
  job('a13', 'nav', 4800, 6000, 'nav', 'Nav', 'building nav');
  job('a15', 'ticker-1', 5300, 6500, 'ticker-1', 'Ticker', 'starting ticker');

  /* ----------------------------- ABOUT ----------------------------- */
  job('a03', 'about-head', 7200, 8200, 'about-head', 'Heading', 'writing title', typeOnly(24));
  job('a05', 'about-meta', 7600, 8800, 'about-meta', 'List', 'meta rows');
  job('a04', 'about-para', 8000, 9000, 'about-para', 'Paragraph', 'writing story', typeThenHl(120));
  job('a06', 'about-card-1', 11300, 12400, 'about-card-1', 'Card', 'building card');
  job('a07', 'about-card-2', 11600, 12800, 'about-card-2', 'Card', 'building card');
  job('a08', 'about-card-3', 11900, 13200, 'about-card-3', 'Card', 'building card');

  /* ----------------------------- WORK ------------------------------ */
  job('a09', 'work-head', 14800, 15800, 'work-head', 'Heading', 'writing title', typeThenHl(26));
  job('a10', 'work-intro', 15200, 16300, 'work-intro', 'Text', 'copy', typeOnly(70));
  ['a11', 'a12', 'a13', 'a14', 'a15'].forEach((agent, k) => {
    const sel = 17000 + k * 1250;
    job(agent, `work-row-${k + 1}`, sel, sel + 1500, `work-row-${k + 1}`, 'Row', 'project row');
  });

  /* --------------------------- EXPERIENCE -------------------------- */
  job('a01', 'exp-head', 24800, 25800, 'exp-head', 'Heading', 'writing title', typeThenHl(26));
  job('a02', 'exp-stat', 25200, 26200, 'exp-stat', 'Stat', 'counting', async (ag, el) => A.countUp(ag, $$('[data-count]', el), 3600));
  for (let i = 1; i <= 5; i++) {
    const agent = ['a03', 'a04', 'a05', 'a06', 'a07'][i - 1];
    job(agent, `exp-row-${i}`, 26000 + (i - 1) * 650, 27100 + (i - 1) * 650, `exp-row-${i}`, 'Row', 'timeline');
  }

  /* ----------------------------- CREDO ----------------------------- */
  job('a09', 'credo-head', 31200, 32200, 'credo-head', 'Heading', 'writing title', typeThenHl(24));
  job('a10', 'credo-card', 31600, 33000, 'credo-card', 'Card', 'red card', async (ag, el) => A.activate(ag, el, 'adding glow'));
  job('a11', 'credo-para', 33200, 34200, 'credo-para', 'Paragraph', 'copy', typeOnly(80));

  /* ---------------------------- TOOLKIT ---------------------------- */
  job('a12', 'tk-head', 36300, 37300, 'tk-head', 'Heading', 'writing title', typeThenHl(24));
  job('a13', 'tk-intro', 36700, 37800, 'tk-intro', 'Text', 'copy', typeOnly(70));
  const tkAgents = ['a14', 'a15', 'a16', 'a01', 'a02', 'a03'];
  for (let i = 1; i <= 6; i++) job(tkAgents[i - 1], `tk-card-${i}`, 37300 + (i - 1) * 450, 38200 + (i - 1) * 450, `tk-card-${i}`, 'Card', 'stack card');
  job('a04', 'ticker-2', 40800, 42000, 'ticker-2', 'Ticker', 'starting ticker');

  /* ---------------------------- CONTACT ---------------------------- */
  job('a05', 'ct-head', 42400, 43500, 'ct-head', 'Heading', 'writing title', typeThenHl(22));
  job('a06', 'ct-sphere', 42800, 44000, 'ct-sphere', 'Canvas', 'spinning team', async (ag, el) => A.activate(ag, el, 'spawning cursors'));
  job('a07', 'ct-text', 43800, 44800, 'ct-text', 'Paragraph', 'copy', typeOnly(90));
  job('a08', 'ct-actions', 44400, 45400, 'ct-actions', 'Buttons', 'wiring mailto');
  job('a09', 'ct-links', 44700, 45700, 'ct-links', 'Links', 'adding links');
  job('a10', 'ct-name', 45600, 46600, 'ct-name', 'Footer', 'outlining name', typeOnly(11));
  job('a11', 'ct-foot', 46500, 47300, 'ct-foot', 'Footer', 'footer line');

  // Chronological per-agent order (TaskManager runs each agent's tasks in array order).
  tasks.sort((a, b) => a.at - b.at);
  return tasks;
}

/** Share of the viewport height at which the thing being built should sit (top edge). Never above the middle. */
export const FOCUS = 0.58;
const SKIP_CAMERA = new Set(['hero-grid', 'nav']);

/**
 * Camera keyframes derived from the choreography itself, so whatever the agents are building
 * at time t sits in the middle / lower half of the screen (never the top half).
 * Extra blank space (spacers) is added above and below the page while building to make that
 * possible for the first and last elements; it is removed again when the build finishes.
 */
export function cameraKeys(tasks) {
  const vh = window.innerHeight;
  const max = Math.max(0, document.documentElement.scrollHeight - vh);
  const want = tasks
    .filter((t) => t.bxId && !SKIP_CAMERA.has(t.bxId))
    .map((t) => {
      const el = bx(t.bxId);
      if (!el) return null;
      const r = pageRect(el);
      let y = r.y - vh * FOCUS;
      if (r.y + r.h - y > vh * 0.97) y = r.y + r.h - vh * 0.97; // very tall: keep its bottom in view
      return { from: t.at - 500, to: t.res + 1600, at: t.at, y };
    })
    .filter(Boolean)
    .sort((a, b) => a.at - b.at);
  const STEP = 350;
  const raw = [];
  for (let t = 0; t <= TOTAL; t += STEP) {
    const live = want.filter((w) => w.from <= t && t <= w.to);
    let y;
    if (live.length) y = Math.min(...live.map((w) => w.y));
    else {
      const next = want.find((w) => w.at > t);
      y = next ? next.y : max;
    }
    raw.push(y);
  }
  // never scroll back up, then smooth so the drift stays slow and continuous
  for (let i = 1; i < raw.length; i++) raw[i] = Math.max(raw[i], raw[i - 1]);
  const sm = raw.map((_, i) => {
    let sum = 0, n = 0;
    for (let k = -3; k <= 3; k++) { const v = raw[i + k]; if (v != null) { sum += v; n++; } }
    return sum / n;
  });
  const tail = Math.round(TOTAL / STEP);
  const keys = sm.map((y, i) => ({ t: Math.min(TOTAL, i * STEP), y: Math.min(max, Math.max(0, y)) }));
  keys[0].y = 0;
  keys.push({ t: TOTAL + 1500, y: keys[keys.length - 1].y });
  void tail;
  return monotoneKeys(keys);
}
