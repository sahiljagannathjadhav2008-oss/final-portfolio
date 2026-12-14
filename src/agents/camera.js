/**
 * Camera — the continuous, slow, upward-drifting page scroll of the intro.
 * Keyframes (virtual ms → scrollY) are joined with a monotone cubic
 * (Fritsch–Carlson) curve: no overshoot, no stops, speed changes smoothly.
 */
export function monotoneY(keys, t) {
  const n = keys.length;
  if (!n) return 0;
  if (t <= keys[0].t) return keys[0].y;
  if (t >= keys[n - 1].t) return keys[n - 1].y;
  const d = [];
  const m = [];
  for (let i = 0; i < n - 1; i++) d.push((keys[i + 1].y - keys[i].y) / Math.max(1, keys[i + 1].t - keys[i].t));
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const s = a * a + b * b;
    if (s > 9) {
      const k = 3 / Math.sqrt(s);
      m[i] = k * a * d[i];
      m[i + 1] = k * b * d[i];
    }
  }
  let i = 0;
  while (t > keys[i + 1].t) i++;
  const h = keys[i + 1].t - keys[i].t;
  const u = (t - keys[i].t) / h;
  const u2 = u * u;
  const u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * keys[i].y + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * keys[i + 1].y + (u3 - u2) * h * m[i + 1];
}

/** Make y non-decreasing so the page only ever drifts down the document. */
export function monotoneKeys(keys) {
  let max = 0;
  return keys.map((k) => ({ t: k.t, y: (max = Math.max(max, k.y)) }));
}
