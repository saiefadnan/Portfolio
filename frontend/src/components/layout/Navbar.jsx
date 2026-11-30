import { useEffect, useState } from 'react';
import { FiGrid, FiX, FiGithub, FiLinkedin } from 'react-icons/fi';
import { Link, useLocation } from 'react-router-dom';
import { personal } from '../../data/personal';
import { audioEngine } from '../../utils/audioEngine';
import ScrambleText from '../ui/ScrambleText';
import './Navbar.css';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Contact', to: '/contact' },
  { label: 'Blog', to: '/blog' },
  { label: 'Projects', to: '/projects' },
  { label: 'About', to: '/about' },
];
const designs = ['HOME PARTICLES', 'HOME CRT', 'HOME GLOBE', 'HOME ORBIT'];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [clock, setClock] = useState('');
  const [design, setDesign] = useState('HOME PARTICLES');
  const [soundOn, setSoundOn] = useState(() => audioEngine.isEnabled());
  const [userMuted, setUserMuted] = useState(() => audioEngine.isUserMuted());
  const [navHoverKey, setNavHoverKey] = useState(0);
  const location = useLocation();
  const home = location.pathname === '/';
  const current = location.pathname.startsWith('/projects') ? (location.pathname === '/projects' ? 'PROJECTS' : 'CASE STUDY') : location.pathname === '/blog' ? 'BLOG' : location.pathname === '/contact' || location.hash === '#contact' ? 'CONTACT' : location.pathname === '/about' || location.hash === '#about' ? 'ABOUT' : 'HOME';
  const index = current === 'HOME' ? '1' : current === 'ABOUT' ? '2' : current === 'PROJECTS' || current === 'CASE STUDY' ? '3' : current === 'BLOG' ? '4' : '5';

  const visibleLinks = NAV_ITEMS.filter((item) => {
    if (home) return item.to !== '/';
    return item.label.toUpperCase() !== current;
  }).map((item, idx) => ({
    ...item,
    number: String(idx + 1).padStart(2, '0'),
  }));

  useEffect(() => {
    const unsubscribe = audioEngine.subscribe((enabled, status) => {
      setSoundOn(enabled);
      setUserMuted(Boolean(status?.userMuted));
    });
    audioEngine.initDefaultPlayback();
    return () => {
      unsubscribe();
      audioEngine.disarmAutoplay();
    };
  }, []);

  useEffect(() => {
    const update = () => setClock(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Dhaka', hour: 'numeric', minute: '2-digit' }).format(new Date()));
    update();
    const timer = setInterval(update, 30000);
    return () => clearInterval(timer);
  }, []);

  const chooseDesign = (name) => {
    audioEngine.playClick();
    setDesign(name);
    window.dispatchEvent(new CustomEvent('portfolio-design-change', { detail: name }));
  };

  return (
    <>
      <Link to="/" className="site-mark" aria-label={`${personal.displayName} home`} onClick={() => audioEngine.playClick()}>Adnan</Link>
      <aside className={`site-contact${home ? ' site-contact--home' : ''}`}>
        <span>Wanna say hello?</span>
        <a href={`mailto:${personal.email}`} onMouseEnter={() => audioEngine.playHover()} onClick={() => audioEngine.playClick()}>{personal.email}</a>
        <span className="site-contact__time-label">Local time</span>
        <span>Your City&nbsp; {clock}</span>
      </aside>
      <div className={`site-nav${home ? ' site-nav--home' : ' site-nav--page'}`}>
        <button
          type="button"
          className={`site-nav__pulse${soundOn ? ' is-playing' : (!userMuted ? ' is-waiting' : '')}`}
          aria-label={soundOn ? 'Mute ambient audio' : (!userMuted ? 'Resume ambient audio (click anywhere)' : 'Play ambient audio')}
          aria-pressed={soundOn}
          title={soundOn ? 'Sound: ON' : (!userMuted ? 'Sound waiting on browser autoplay — click anywhere to resume' : 'Sound: OFF')}
          onClick={() => audioEngine.toggle()}
        >
          <svg viewBox="0 0 38 24" aria-hidden="true">
            {soundOn ? (
              <path
                className="site-nav__pulse-wave"
                d="M0 12 L8 12 L11 7 L14 18 L18 3 L22 16 L25 12 L38 12 L46 12 L49 7 L52 18 L56 3 L60 16 L63 12 L76 12"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : (
              <path
                className="site-nav__pulse-flat"
                d="M3 12 L35 12"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
              />
            )}
          </svg>
        </button>
        <button
          className="site-nav__trigger"
          type="button"
          onClick={() => {
            audioEngine.playClick();
            setOpen((value) => !value);
          }}
          onMouseEnter={() => {
            audioEngine.playHover();
            setNavHoverKey((k) => k + 1);
          }}
          aria-expanded={open}
          aria-label={open ? 'Close navigation' : 'Open navigation'}
        >
          <span className="site-nav__current">
            <small>[{index}]</small>
            <ScrambleText key={`${current}-${navHoverKey}`} text={current} triggerOnMount={navHoverKey > 0} duration={420} />
          </span>
          <span className="site-nav__icon">{open ? <FiX /> : <FiGrid />}</span>
        </button>
        {open && <div className="site-nav__panel">
          <header><strong>Menu</strong><small>NAVIGATION</small></header>
          <nav aria-label="Main navigation">
            {visibleLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onMouseEnter={() => audioEngine.playHover()}
                onClick={() => {
                  audioEngine.playClick();
                  setOpen(false);
                }}
              >
                <small>[{item.number}]</small>
                <b><ScrambleText text={item.label.toUpperCase()} duration={340} /></b>
                <i />
              </Link>
            ))}
          </nav>
          <div className="site-nav__designs"><span>DESIGNS <small>04</small></span><div>{designs.map((name, idx) => <button key={name} type="button" className={design === name ? 'is-selected' : ''} onMouseEnter={() => audioEngine.playHover()} onClick={() => chooseDesign(name)}><small>0{idx + 1}</small>{name}<i /></button>)}</div></div>
          <footer>
            <a href={personal.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" onClick={() => audioEngine.playClick()}><FiLinkedin /></a>
            <a href={personal.github} target="_blank" rel="noreferrer" aria-label="GitHub" onClick={() => audioEngine.playClick()}><FiGithub /></a>
            <a href={`mailto:${personal.email}`} aria-label="Email" onClick={() => audioEngine.playClick()}>@</a>
          </footer>
        </div>}
      </div>
      {!home && <div className="site-page-title" aria-hidden="true">{current}</div>}
      {open && <button className="site-nav__scrim" type="button" aria-label="Close navigation" onClick={() => setOpen(false)} />}
    </>
  );
};

export default Navbar;
