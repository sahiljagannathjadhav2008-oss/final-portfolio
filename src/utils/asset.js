/** Resolve a file from /public so it works under any GitHub Pages sub-path. */
export function asset(path = '') {
  const base = import.meta.env?.BASE_URL ?? '/';
  return base + String(path).replace(/^\/+/, '');
}
