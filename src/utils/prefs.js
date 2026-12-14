/* localStorage wrapper — every access is guarded (private windows, blocked storage). */
export const prefs = {
  get(key, fallback = null) {
    try {
      const v = localStorage.getItem('agp.' + key);
      return v === null ? fallback : v;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem('agp.' + key, String(value));
    } catch {
      /* ignore */
    }
  },
};
