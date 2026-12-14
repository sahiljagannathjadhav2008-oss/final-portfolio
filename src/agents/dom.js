/* Small DOM helpers shared by the agent actions. Everything is in PAGE coordinates. */
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
export const bx = (id) => $(`[data-bx="${id}"]`);
export const bxAll = (prefix) => $$(`[data-bx^="${prefix}"]`);

export function pageRect(el) {
  const r = el.getBoundingClientRect();
  return { x: r.left + window.scrollX, y: r.top + window.scrollY, w: r.width, h: r.height };
}

export function centerOf(el) {
  const r = pageRect(el);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

/** Point along an SVG geometry element (path/circle/…) at progress t∈[0,1], in page coords. */
export function pointOnPath(el, t, len = el.getTotalLength()) {
  const p = el.getPointAtLength(Math.max(0, Math.min(1, t)) * len);
  const svg = el.ownerSVGElement;
  const m = el.getScreenCTM();
  if (!svg || !m) return { x: 0, y: 0 };
  const pt = svg.createSVGPoint();
  pt.x = p.x;
  pt.y = p.y;
  const s = pt.matrixTransform(m);
  return { x: s.x + window.scrollX, y: s.y + window.scrollY };
}

export function docHeight() {
  // body.offsetHeight excludes the absolutely-positioned agent layer, so the layer can never grow the page.
  return Math.max(document.body.offsetHeight, window.innerHeight);
}

export const isMobile = () => window.matchMedia?.('(max-width: 720px)').matches ?? false;
export const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
