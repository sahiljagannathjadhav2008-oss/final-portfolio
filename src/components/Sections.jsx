import { useState } from 'react';
import { Headline, TypedText } from './Typed.jsx';
import Sphere from './Sphere.jsx';
import { asset } from '../utils/asset.js';
import { site, nav as navItems, ticker, hero, about, work, experience, credo, toolkit, contact } from '../data/content.js';

function CopyBtn({ text, label }) {
  const [done, setDone] = useState(false);
  const go = async () => {
    try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1600); } catch { /* clipboard blocked */ }
  };
  return <button type="button" className="btn" onClick={go}>{done ? 'Copied!' : label}</button>;
}

const Arrow = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7M8 7h9v9" /></svg>
);

export function Nav({ active, onGo }) {
  return (
    <nav className="nav bx" data-bx="nav" aria-label="Primary">
      <div className="nav-in">
        <a className="logo" href="#home" aria-label={site.name + ' — home'} onClick={(e) => onGo(e, 'home')}><i /></a>
        <ul>
          {navItems.map((n) => (
            <li key={n.id}>
              <a href={'#' + n.id} className={active === n.id ? 'act' : ''} aria-current={active === n.id ? 'true' : undefined} onClick={(e) => onGo(e, n.id)}>{n.label}</a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

export function Ticker({ id }) {
  const row = ticker.map((t) => (
    <span className="tk-item" key={t}>{t}<b aria-hidden="true">◆</b></span>
  ));
  return (
    <div className="ticker bx" data-bx={id} aria-label={'Technologies: ' + ticker.join(', ')}>
      <div className="tk-track" aria-hidden="true">{row}{row}{row}</div>
    </div>
  );
}

function Stat({ i, s }) {
  return (
    <div className="stat bx" data-bx={`hero-stat-${i}`}>
      <div className="stat-in">
        <b className="stat-n"><span data-count={s.value} data-decimals={s.decimals || 0} data-suffix={s.suffix}>{s.decimals ? s.value.toFixed(s.decimals) + s.suffix : s.value + s.suffix}</span></b>
        <span className="stat-l">{s.label}</span>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section id="home" className="hero">
      <div className="hero-grid bx" data-bx="hero-grid" aria-hidden="true"><i /></div>
      <div className="hero-in">
        <h1 className="giant bx" data-bx="hero-giant" aria-label={hero.giant}>
          <span className="g-out" aria-hidden="true">{hero.giant}</span>
          <span className="g-fill" aria-hidden="true">{hero.giant}</span>
        </h1>
        <div className="hero-left">
          <TypedText as="p" className="hello bx" data-bx="hero-hello" text={hero.hello} />
          <Headline as="div" lines={hero.nameLines} className="hname bx" data-bx="hero-name" />
          <TypedText as="p" className="role bx" data-bx="hero-role" text={hero.role} />
          <TypedText as="p" className="hdesc bx" data-bx="hero-desc" text={hero.desc} />
          <div className="cta bx" data-bx="hero-cta">
            <div className="cta-in">
              <a className="btn" href={hero.cta.href}>{hero.cta.label}</a>
              <a className="ghost" href={hero.ctaLink.href}>{hero.ctaLink.label}</a>
            </div>
          </div>
        </div>
        <div className="hero-right">
          <div className="hcard bx" data-bx="hero-card">
            <div className="hcard-in">
              <div className="hc-top"><span>{hero.card.kicker}</span><span>{hero.card.place}</span></div>
              <h2>{hero.card.title}</h2>
              <p>{hero.card.sub}</p>
            </div>
          </div>
          <div className="stats">
            {hero.stats.map((s, i) => <Stat key={i} i={i + 1} s={s} />)}
          </div>
        </div>
      </div>
      <Ticker id="ticker-1" />
    </section>
  );
}

export function About() {
  return (
    <section id="about" className="sec about">
      <div className="wrap about-grid">
        <div className="about-l">
          <div className="bx about-head" data-bx="about-head">
            <div className="ah-in">
              <span className="kick">{about.kicker}</span>
              <Headline as="h2" lines={about.title.split(' & ').map((p, i) => (i ? p : p + ' &'))} className="h-sans" />
            </div>
          </div>
          <dl className="meta bx" data-bx="about-meta" data-amb>
            <div className="meta-in">
              {about.meta.map(([k, v]) => (
                <div className="meta-row" key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </div>
          </dl>
        </div>
        <TypedText as="p" className="bigp bx" data-bx="about-para" text={about.paragraph} data-amb />
      </div>
      <div className="wrap cards3">
        {about.cards.map((c, i) => (
          <article className="card bx" data-bx={`about-card-${i + 1}`} key={c.n} data-amb>
            <div className="card-in">
              <span className="card-n">{c.n}</span>
              <h3>{c.t}</h3>
              <p>{c.d}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Work() {
  return (
    <section id="work" className="sec work">
      <div className="wrap">
        <div className="work-top">
          <div className="bx" data-bx="work-head" data-amb>
            <div className="wh-in">
              <span className="kick">{work.kicker}</span>
              <Headline as="h2" lines={work.headline} className="disp" />
            </div>
          </div>
          <TypedText as="p" className="intro bx" data-bx="work-intro" text={work.intro} />
        </div>
        <div className="rows">
          {work.projects.map((p, i) => (
            <article className="wrow bx" data-bx={`work-row-${i + 1}`} key={p.title} data-amb>
              <div className="wrow-in">
                <h3 className="wtitle">{p.title}</h3>
                <div className="wmid">
                  <p>{p.desc}</p>
                  <ul className="tags">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
                </div>
                <div className="wmetric"><b>{p.metric}</b><span>{p.metricLabel}</span></div>
                <div className="wyear"><span>{p.year}</span><i className="circ"><Arrow /></i></div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Experience() {
  return (
    <section id="experience" className="sec exp">
      <div className="wrap">
        <div className="exp-top">
          <div className="bx" data-bx="exp-head" data-amb>
            <div className="wh-in">
              <span className="kick">{experience.kicker}</span>
              <Headline as="h2" lines={experience.headline} className="disp" />
            </div>
          </div>
          <div className="bx exp-stat" data-bx="exp-stat" data-amb>
            <div className="es-in">
              <b className="es-n"><span data-count={experience.stat.value} data-suffix={experience.stat.suffix}>{experience.stat.value + experience.stat.suffix}</span></b>
              <span className="es-c">{experience.caption}</span>
            </div>
          </div>
        </div>
        <div className="exp-list">
          {experience.rows.map((r, i) => (
            <div className="erow bx" data-bx={`exp-row-${i + 1}`} key={r.t} data-amb>
              <div className="erow-in">
                <span className="ey">{r.y}</span>
                <div className="et"><h3>{r.t}</h3><p>{r.s}</p></div>
                {r.now ? <span className="now"><i />NOW</span> : <i className="circ"><Arrow /></i>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Credo() {
  return (
    <section id="credo" className="sec credo">
      <div className="wrap credo-grid">
        <div className="credo-l">
          <div className="bx" data-bx="credo-head" data-amb>
            <div className="wh-in"><Headline as="h2" lines={credo.headline} className="disp" /></div>
          </div>
          <TypedText as="p" className="intro bx" data-bx="credo-para" text={credo.para} />
        </div>
        <div className="credo-r bx" data-bx="credo-card" data-amb>
          <div className="redcard">
            <span className="rc-top">{credo.card.top}</span>
            <p>{credo.card.text}</p>
            <span className="rc-bot">{credo.card.bottom}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Toolkit() {
  return (
    <section id="stack" className="sec tk">
      <div className="wrap">
        <div className="tk-top">
          <div className="bx" data-bx="tk-head" data-amb>
            <div className="wh-in">
              <span className="kick">{toolkit.kicker}</span>
              <Headline as="h2" lines={toolkit.headline} className="disp" />
            </div>
          </div>
          <TypedText as="p" className="intro bx" data-bx="tk-intro" text={toolkit.intro} />
        </div>
        <div className="tk-grid">
          {toolkit.cards.map((c, i) => (
            <article className="card tkc bx" data-bx={`tk-card-${i + 1}`} key={c.t} data-amb>
              <div className="card-in">
                <span className="card-n">{String(i + 1).padStart(2, '0')}</span>
                <h3>{c.t}</h3>
                <p>{c.d}</p>
                <ul className="tags">{c.tags.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
            </article>
          ))}
        </div>
      </div>
      <Ticker id="ticker-2" />
    </section>
  );
}

export function Contact({ reduced }) {
  return (
    <section id="contact" className="sec contact">
      <div className="wrap ct-grid">
        <div className="ct-l">
          <div className="bx" data-bx="ct-head" data-amb>
            <div className="wh-in">
              <span className="kick">{contact.kicker}</span>
              <Headline as="h2" lines={contact.headline} className="disp ct-h" />
            </div>
          </div>
          <TypedText as="p" className="intro bx" data-bx="ct-text" text={contact.text} />
          <div className="bx" data-bx="ct-actions" data-amb>
            <div className="ct-act">
              <span className="mail">{contact.email}</span>
              <CopyBtn text={contact.email} label={contact.button} />
            </div>
          </div>
          <div className="bx" data-bx="ct-links">
            <ul className="links">
              {contact.links.map((l) => (
                <li key={l.label}>
                  {l.href ? <a href={l.href} target="_blank" rel="noreferrer noopener"><b>{l.label}</b><span>{l.value}</span></a> : <span className="chip"><b>{l.label}</b><span>{l.value}</span></span>}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="ct-r bx" data-bx="ct-sphere">
          <div className="sphere">
            <Sphere reduced={reduced} />
            <span className="sph-cap">{contact.sphereCaption}</span>
          </div>
        </div>
      </div>
      <div className="wrap">
        <TypedText as="div" className="bigname bx" data-bx="ct-name" text={site.name} />
        <footer className="foot bx" data-bx="ct-foot">
          <div className="foot-in">
            <span>{contact.footerLeft}</span>
            <span>{site.builtBy}</span>
            <span>{contact.footerRight}</span>
          </div>
        </footer>
      </div>
    </section>
  );
}
