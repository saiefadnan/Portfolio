import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { FiMenu, FiX, FiGithub } from 'react-icons/fi';
import { useScrollPosition } from '../../hooks/useScrollPosition';
import { personal } from '../../data/personal';
import { scrollToId } from './ScrollToHash';
import './Navbar.css';

const navLinks = [
  { to: '/#work', label: 'Work' },
  { to: '/#about', label: 'About' },
  { to: '/#skills', label: 'Skills' },
  { to: '/projects', label: 'All Projects' },
  { to: '/#contact', label: 'Contact' },
];

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const scrollY = useScrollPosition();
  const isScrolled = scrollY > 60;
  const menuRef = useRef(null);
  const hamburgerRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    hamburgerRef.current?.focus();
  }, []);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && menuOpen) closeMenu();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen, closeMenu]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  // Close menu on route navigation for hash links
  const handleNavClick = useCallback(() => {
    if (menuOpen) closeMenu();
  }, [menuOpen, closeMenu]);

  // Handle hash navigation with fixed-navbar offset and same-hash re-click
  const handleHashClick = useCallback(
    (e, to) => {
      if (!to.includes('#')) {
        // Regular route like /projects — just close menu and let React Router handle
        handleNavClick();
        return;
      }
      e.preventDefault();
      const hash = `#${to.split('#')[1]}`;
      const id = hash.slice(1);

      // Close mobile menu immediately (before navigation) for better UX
      if (menuOpen) {
        setMenuOpen(false);
      }

      if (location.pathname !== '/') {
        navigate(`/${hash}`);
        setTimeout(() => scrollToId(id), 80);
      } else {
        if (location.hash !== hash) {
          navigate(`/${hash}`);
        } else {
          // Same hash clicked again — Router won't trigger effect, scroll manually
          window.history.pushState(null, '', `/${hash}`);
          scrollToId(id);
          return;
        }
        setTimeout(() => scrollToId(id), 10);
      }
    },
    [location.pathname, location.hash, menuOpen, navigate, handleNavClick]
  );

  // Focus trap inside mobile menu
  useEffect(() => {
    if (!menuOpen || !menuRef.current) return;
    const focusable = menuRef.current.querySelectorAll(
      'a, button, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    const trap = (e) => {
      if (e.key !== 'Tab') return;
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    menuRef.current.addEventListener('keydown', trap);
    first?.focus();
    return () => menuRef.current?.removeEventListener('keydown', trap);
  }, [menuOpen]);

  return (
    <header className={`navbar${isScrolled ? ' navbar--scrolled' : ''}`} role="banner">
      <div className="navbar__inner">
        {/* Logo / Name */}
        <Link to="/" className="navbar__brand" aria-label={`${personal.name} — Home`}>
          <span className="navbar__brand-name" aria-hidden="true">
            {personal.displayName}
          </span>
          <span className="navbar__brand-dot" aria-hidden="true">.</span>
        </Link>

        {/* Desktop nav */}
        <nav className="navbar__nav" aria-label="Primary navigation">
          <ul className="navbar__links" role="list">
            {navLinks.map(({ to, label }) => (
              <li key={label}>
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    `navbar__link${isActive && to !== '/#work' && to !== '/#about' && to !== '/#skills' && to !== '/#contact' ? ' navbar__link--active' : ''}`
                  }
                  onClick={(e) => handleHashClick(e, to)}
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Desktop actions */}
        <div className="navbar__actions">
          <a
            href={personal.github}
            target="_blank"
            rel="noopener noreferrer"
            className="navbar__github"
            aria-label="GitHub profile"
          >
            <FiGithub size={18} aria-hidden="true" />
          </a>
          <a
            href={personal.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="navbar__resume-btn"
            aria-label="View resume (opens in new tab)"
          >
            Resume
          </a>
        </div>

        {/* Mobile hamburger */}
        <button
          ref={hamburgerRef}
          className={`navbar__hamburger${menuOpen ? ' navbar__hamburger--open' : ''}`}
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {menuOpen ? <FiX size={22} aria-hidden="true" /> : <FiMenu size={22} aria-hidden="true" />}
        </button>
      </div>

      {/* Mobile menu overlay */}
      {menuOpen && (
        <div
          className="navbar__mobile-overlay"
          onClick={closeMenu}
          aria-hidden="true"
        />
      )}

      {/* Mobile menu drawer */}
      <nav
        id="mobile-menu"
        ref={menuRef}
        className={`navbar__mobile${menuOpen ? ' navbar__mobile--open' : ''}`}
        aria-label="Mobile navigation"
        aria-hidden={!menuOpen}
      >
        <ul className="navbar__mobile-links" role="list">
          {navLinks.map(({ to, label }) => (
            <li key={label}>
              <Link
                to={to}
                className="navbar__mobile-link"
                onClick={(e) => handleHashClick(e, to)}
                tabIndex={menuOpen ? 0 : -1}
              >
                {label}
              </Link>
            </li>
          ))}
          <li>
            <a
              href={personal.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="navbar__mobile-link navbar__mobile-link--cta"
              onClick={closeMenu}
              tabIndex={menuOpen ? 0 : -1}
            >
              View Resume ↗
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
};

export default Navbar;
