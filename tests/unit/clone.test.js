// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { monotoneY, monotoneKeys } from '../../src/agents/camera.js';
import { validateTasks } from '../../src/agents/TaskManager.js';
import { buildChoreography, phaseAt, TOTAL } from '../../src/agents/choreography.js';
import { fmtCount } from '../../src/agents/actions.js';
import { agents, hero, about, work, experience, toolkit, contact, site } from '../../src/data/content.js';

const noop = new Proxy({}, { get: () => async () => {} });

describe('camera', () => {
  it('never decreases and hits keyframes', () => {
    const keys = monotoneKeys([{ t: 0, y: 0 }, { t: 1000, y: 500 }, { t: 2000, y: 300 }, { t: 5000, y: 2000 }]);
    let prev = -1;
    for (let t = 0; t <= 5000; t += 25) {
      const y = monotoneY(keys, t);
      expect(y).toBeGreaterThanOrEqual(prev - 1e-6);
      prev = y;
    }
    expect(monotoneY(keys, 1000)).toBeCloseTo(500, 3);
    expect(monotoneY(keys, 9999)).toBe(2000);
  });
});

describe('choreography', () => {
  const tasks = buildChoreography(noop);
  it('has 16 agents and a valid, deadlock-free task graph', () => {
    expect(agents).toHaveLength(16);
    expect(validateTasks(tasks, agents.map((a) => a.id))).toEqual([]);
  });
  it('finishes inside the total timeline and phases are ordered', () => {
    expect(Math.max(...tasks.map((t) => t.at))).toBeLessThan(TOTAL);
    expect(phaseAt(0)).toBe('LOADING');
    expect(phaseAt(TOTAL)).toBe('FINALISING');
  });
  it('every task owner works chronologically', () => {
    for (const a of agents) {
      const own = tasks.filter((t) => t.owner === a.id).map((t) => t.at);
      expect([...own].sort((x, y) => x - y)).toEqual(own);
    }
  });
});

describe('content & counters', () => {
  it('formats decimals, pads and suffixes', () => {
    const el = document.createElement('span');
    el.dataset.decimals = '1'; el.dataset.suffix = 'M';
    expect(fmtCount(el, 1.2)).toBe('1.2M');
    const e2 = document.createElement('span'); e2.dataset.suffix = '%';
    expect(fmtCount(e2, 39.6)).toBe('40%');
  });
  it('has the expected content shape', () => {
    expect(site.builtBy).toMatch(/Sahil Jadhav/);
    expect(hero.stats).toHaveLength(3);
    expect(about.cards).toHaveLength(3);
    expect(work.projects).toHaveLength(5);
    expect(experience.rows).toHaveLength(5);
    expect(toolkit.cards).toHaveLength(6);
    expect(contact.links).toHaveLength(2);
    expect(site.name).toBe('SAHIL JADHAV');
    expect(contact.location ?? hero.card.place).toMatch(/NASHIK, MAHARASHTRA, INDIA/);
  });
});
