import { useEffect, useSyncExternalStore } from 'react';
import { prefs } from '../utils/prefs.js';
import { sound } from '../agents/sound.js';

const Ico = ({ d }) => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {d}
  </svg>
);
const icons = {
  pause: <Ico d={<><path d="M8 5v14M16 5v14" /></>} />,
  play: <Ico d={<path d="M7 4l13 8-13 8z" />} />,
  skip: <Ico d={<><path d="M5 5l9 7-9 7zM18 5v14" /></>} />,
  replay: <Ico d={<><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></>} />,
  agents: <Ico d={<><path d="M5 3l14 8-6 1.5L10 19z" /></>} />,
  sound: <Ico d={<><path d="M4 9v6h4l5 4V5L8 9z" /><path d="M16.5 8.5a5 5 0 0 1 0 7" /></>} />,
  mute: <Ico d={<><path d="M4 9v6h4l5 4V5L8 9z" /><path d="M17 9l5 6M22 9l-5 6" /></>} />,
};

export default function BuildDock({ mgr, soundOn, setSoundOn, autoBuild, setAutoBuild }) {
  const snap = useSyncExternalStore(mgr.subscribe, mgr.getSnapshot);
  const running = snap.status === 'running' || snap.status === 'paused';

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && (mgr.getSnapshot().status === 'running' || mgr.getSnapshot().status === 'paused')) mgr.skip();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mgr]);

  const pct = Math.round(snap.progress * 100);
  return (
    <div className={'dock' + (running ? ' dock-run' : '')} role="region" aria-label="Build controls">
      <div className="dock-status" aria-live="polite">
        <i className={'led ' + (snap.status === 'paused' ? 'paused' : running ? 'run' : 'ok')} />
        <span className="dock-phase">{snap.status === 'paused' ? 'PAUSED' : running ? snap.phaseLabel : snap.mode === 'static' ? 'STATIC BUILD' : 'BUILD COMPLETE'}</span>
        <span className="dock-pct">{String(pct).padStart(3, '0')}%</span>
      </div>
      <div className="dock-bar" role="progressbar" aria-label="Build progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow={pct}>
        <b style={{ width: pct + '%' }} />
      </div>
      <div className="dock-btns">
        {running && (
          <>
            <button onClick={() => mgr.togglePause()} aria-label={snap.status === 'paused' ? 'Resume agent build' : 'Pause agent build'} title={snap.status === 'paused' ? 'Resume' : 'Pause'}>
              {snap.status === 'paused' ? icons.play : icons.pause}
            </button>
            <button onClick={() => mgr.skip()} aria-label="Skip build animation (Esc)" title="Skip (Esc)">
              {icons.skip}<span>SKIP</span>
            </button>
          </>
        )}
        {!running && (
          <button onClick={() => mgr.replay()} aria-label="Replay the build animation" title="Replay build">
            {icons.replay}<span>REPLAY BUILD</span>
          </button>
        )}
        <button
          className={snap.agentsHidden ? 'off' : ''}
          aria-pressed={!snap.agentsHidden}
          onClick={() => mgr.setAgentsHidden(!snap.agentsHidden)}
          aria-label={snap.agentsHidden ? 'Show agent cursors' : 'Hide agent cursors'}
          title="Agent cursors"
        >
          {icons.agents}
        </button>
        <button
          className={soundOn ? '' : 'off'}
          aria-pressed={soundOn}
          onClick={() => { const v = !soundOn; sound.setEnabled(v); setSoundOn(v); }}
          aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}
          title="Sound (off by default)"
        >
          {soundOn ? icons.sound : icons.mute}
        </button>
        {!running && (
          <button
            className={'toggle ' + (autoBuild ? '' : 'off')}
            aria-pressed={autoBuild}
            onClick={() => { const v = !autoBuild; setAutoBuild(v); prefs.set('autobuild', v ? 'on' : 'off'); }}
            aria-label="Play the build animation automatically on load"
            title="Remember: auto-play build on load"
          >
            <span>AUTO</span>
          </button>
        )}
      </div>
          </div>
  );
}
