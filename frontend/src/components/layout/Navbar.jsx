import { useEffect, useState } from 'react';
import { FiActivity, FiGrid, FiX, FiGithub, FiLinkedin } from 'react-icons/fi';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { personal } from '../../data/personal';
import './Navbar.css';

const links = [
  { number: '05', label: 'Contact', to: '/contact' },
  { number: '04', label: 'Blog', to: '/blog' },
  { number: '03', label: 'Projects', to: '/projects' },
  { number: '02', label: 'About', to: '/about' },
];
const designs = ['HOME PARTICLES', 'HOME CRT', 'HOME GLOBE', 'HOME ORBIT'];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [clock, setClock] = useState('');
  const [design, setDesign] = useState('HOME PARTICLES');
  const location = useLocation();
  const navigate = useNavigate();
  const home = location.pathname === '/';
  const current = location.pathname.startsWith('/projects') ? (location.pathname === '/projects' ? 'PROJECTS' : 'CASE STUDY') : location.pathname === '/blog' ? 'BLOG' : location.pathname === '/contact' || location.hash === '#contact' ? 'CONTACT' : location.pathname === '/about' || location.hash === '#about' ? 'ABOUT' : 'HOME';
  const index = current === 'HOME' ? '1' : current === 'ABOUT' ? '2' : current === 'PROJECTS' || current === 'CASE STUDY' ? '3' : current === 'BLOG' ? '4' : '5';

  useEffect(() => {
    const update = () => setClock(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Dhaka', hour: 'numeric', minute: '2-digit' }).format(new Date()));
    update();
    const timer = setInterval(update, 30000);
    return () => clearInterval(timer);
  }, []);

  const go = (event, to) => {
    setOpen(false);
    if (!to.includes('#')) return;
    event.preventDefault();
    const hash = to.split('#')[1];
    if (location.pathname !== '/') {
      navigate(`/#${hash}`);
      setTimeout(() => document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' }), 100);
    } else {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      window.history.replaceState(null, '', `/#${hash}`);
    }
  };

  const chooseDesign = (name) => {
    setDesign(name);
    window.dispatchEvent(new CustomEvent('portfolio-design-change', { detail: name }));
  };

  return (
    <>
      <Link to="/" className="site-mark" aria-label={`${personal.displayName} home`}>Adnan</Link>
      <aside className={`site-contact${home ? ' site-contact--home' : ''}`}>
        <span>Wanna say hello?</span>
        <a href={`mailto:${personal.email}`}>{personal.email}</a>
        <span className="site-contact__time-label">Local time</span>
        <span>Your City&nbsp; {clock}</span>
      </aside>
      <div className={`site-nav${home ? ' site-nav--home' : ' site-nav--page'}`}>
        <FiActivity className="site-nav__pulse" aria-hidden="true" />
        <button className="site-nav__trigger" type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={open ? 'Close navigation' : 'Open navigation'}>
          <span className="site-nav__current"><small>[{index}]</small>{current}</span>
          <span className="site-nav__icon">{open ? <FiX /> : <FiGrid />}</span>
        </button>
        {open && <div className="site-nav__panel">
          <header><strong>Menu</strong><small>NAVIGATION</small></header>
          <nav aria-label="Main navigation">
            {links.map((item) => <Link key={item.number} to={item.to} onClick={(event) => go(event, item.to)}><small>[{item.number}]</small><b>{item.label}</b><i /></Link>)}
          </nav>
          <div className="site-nav__designs"><span>DESIGNS <small>04</small></span><div>{designs.map((name, index) => <button key={name} type="button" className={design === name ? 'is-selected' : ''} onClick={() => chooseDesign(name)}><small>0{index + 1}</small>{name}<i /></button>)}</div></div>
          <footer>
            <a href={personal.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><FiLinkedin /></a>
            <a href={personal.github} target="_blank" rel="noreferrer" aria-label="GitHub"><FiGithub /></a>
            <a href={`mailto:${personal.email}`} aria-label="Email">@</a>
          </footer>
        </div>}
      </div>
      {!home && <div className="site-page-title" aria-hidden="true">{current}</div>}
      {open && <button className="site-nav__scrim" type="button" aria-label="Close navigation" onClick={() => setOpen(false)} />}
    </>
  );
};

export default Navbar;
