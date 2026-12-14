import { useEffect, useMemo, useRef, useState } from 'react';
import { AgentManager } from './agents/AgentManager.js';
import { sound } from './agents/sound.js';
import { prefs } from './utils/prefs.js';
import { agents as roster } from './data/content.js';
import BuildDock from './components/BuildDock.jsx';
import Loader from './components/Loader.jsx';
import { Nav, Hero, About, Work, Experience, Credo, Toolkit, Contact } from './components/Sections.jsx';

const SPY = [
  ['home', 'home'], ['about', 'about'], ['work', 'work'], ['experience', 'work'], ['credo', 'work'], ['stack', 'stack'], ['contact', 'contact'],
];

export default function App() {
  const mgr = useMemo(() => new AgentManager({ roster, speed: 1 }), []);
  const [soundOn, setSoundOn] = useState(false);
  const [autoBuild, setAutoBuild] = useState(prefs.get('autobuild', 'on') !== 'off');
  const [active, setActive] = useState('home');
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return undefined;
    started.current = true;
    mgr.mount();
    window.__agp = mgr;
    window.__agpReady = true;
    if (document.documentElement.getAttribute('data-build') === 'running') mgr.play();
    else mgr.settle();
    return undefined;
  }, [mgr]);

  useEffect(() => {
    let raf = 0;
    const spy = () => {
      raf = 0;
      const probe = window.scrollY + window.innerHeight * 0.4;
      let cur = 'home';
      for (const [id, nav] of SPY) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top + window.scrollY <= probe) cur = nav;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) cur = 'contact';
      setActive(cur);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(spy); };
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    spy();
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); if (raf) cancelAnimationFrame(raf); };
  }, []);

  const go = (e, id) => {
    e.preventDefault();
    const st = mgr.getSnapshot().status;
    if (st === 'running' || st === 'paused') return;
    const el = document.getElementById(id);
    if (!el) return;
    const y = id === 'home' ? 0 : Math.max(0, el.getBoundingClientRect().top + window.scrollY - 56);
    window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
    history.replaceState(null, '', '#' + id);
  };

  return (
    <>
      <Loader mgr={mgr} />
      <Nav active={active} onGo={go} />
      <main>
        <Hero />
        <About />
        <Work />
        <Experience />
        <Credo />
        <Toolkit />
        <Contact reduced={reduced} />
      </main>
      <BuildDock mgr={mgr} soundOn={soundOn} setSoundOn={setSoundOn} autoBuild={autoBuild} setAutoBuild={setAutoBuild} />
    </>
  );
}
