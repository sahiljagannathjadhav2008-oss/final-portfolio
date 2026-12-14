import { useSyncExternalStore } from 'react';
import { site } from '../data/content.js';

/* The red "AS" badge shown at the very start; the agent cursors burst out of it. */
export default function Loader({ mgr }) {
  const snap = useSyncExternalStore(mgr.subscribe, mgr.getSnapshot);
  if (snap.status !== 'running' && snap.status !== 'paused') return null;
  return (
    <div className={'loader' + (snap.loader ? '' : ' gone')} aria-hidden="true">
      <div className="loader-glow" />
      <div className="loader-dot">{site.initials}</div>
    </div>
  );
}
