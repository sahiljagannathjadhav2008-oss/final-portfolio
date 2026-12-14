import { chromium } from 'playwright';
const base = process.env.URL || 'http://localhost:4173/my-portfolio/';
const out = process.argv[2] || '/tmp/shots';
const times = [1.2, 2.6, 5, 9, 14, 19, 26, 33, 40, 46, 52];
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
const errs = [];
p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
p.on('pageerror', (e) => errs.push('PAGEERR ' + e.message));
await p.goto(base + '?build=full');
const t0 = Date.now();
for (const t of times) {
  const wait = t * 1000 - (Date.now() - t0);
  if (wait > 0) await p.waitForTimeout(wait);
  const y = await p.evaluate(() => Math.round(scrollY));
  await p.screenshot({ path: `${out}/t${String(t).replace('.', '_')}.png` });
  console.log('t', t, 'scrollY', y);
}
console.log('errors', errs);
await b.close();
