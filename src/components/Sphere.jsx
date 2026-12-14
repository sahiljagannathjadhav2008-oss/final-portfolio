import { useEffect, useRef } from 'react';
import { agents as roster } from '../data/content.js';

/* A rotating sphere of ~70 glowing cursor arrows ("the whole team is already here"). */
const N = 70;
export default function Sphere({ reduced = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return undefined;
    const ctx = cv.getContext('2d');
    const pts = [];
    const ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = ga * i;
      pts.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r, c: roster[i % roster.length].color });
    }
    let w = 0, h = 0, dpr = 1, raf = 0, visible = true, ang = 0, last = 0;
    const size = () => {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width; h = r.height;
      cv.width = Math.max(1, Math.floor(w * dpr));
      cv.height = Math.max(1, Math.floor(h * dpr));
    };
    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const R = Math.min(w, h) * 0.4;
      const cx = w / 2, cy = h / 2;
      const ca = Math.cos(ang), sa = Math.sin(ang), tilt = 0.35, ct = Math.cos(tilt), st = Math.sin(tilt);
      const proj = pts.map((p) => {
        const x1 = p.x * ca + p.z * sa;
        const z1 = -p.x * sa + p.z * ca;
        const y2 = p.y * ct - z1 * st;
        const z2 = p.y * st + z1 * ct;
        return { x: cx + x1 * R, y: cy + y2 * R, z: z2, c: p.c };
      }).sort((a, b) => a.z - b.z);
      for (const p of proj) {
        const k = (p.z + 1) / 2; // 0 back .. 1 front
        const s = 5 + k * 9;
        const a = Math.atan2(p.y - cy, p.x - cx) + Math.PI / 2 + 0.4;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(a);
        ctx.globalAlpha = 0.25 + k * 0.75;
        ctx.shadowColor = p.c;
        ctx.shadowBlur = k > 0.5 ? 10 : 0;
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.62, s * 0.7);
        ctx.lineTo(0, s * 0.32);
        ctx.lineTo(-s * 0.62, s * 0.7);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    };
    const loop = (t) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(50, t - last || 16);
      last = t;
      if (!visible) return;
      ang += dt * 0.00032;
      draw();
    };
    size();
    draw();
    const ro = new ResizeObserver(() => { size(); draw(); });
    ro.observe(cv);
    const io = new IntersectionObserver((e) => { visible = e[0].isIntersecting; });
    io.observe(cv);
    if (!reduced) raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [reduced]);
  return <canvas ref={ref} className="sphere-cv" aria-hidden="true" />;
}
