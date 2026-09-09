import { FiGithub, FiLinkedin, FiMail } from 'react-icons/fi';
import { personal } from '../../data/personal';
import './Footer.css';

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="footer" role="contentinfo">
      <div className="footer__inner">
        <div className="footer__brand">
          <span className="footer__name">{personal.displayName}<span className="footer__dot">.</span></span>
          <p className="footer__role">{personal.role} — {personal.location}</p>
        </div>

        <nav className="footer__social" aria-label="Social links">
          <a
            href={personal.github}
            target="_blank"
            rel="noopener noreferrer"
            className="footer__social-link"
            aria-label="GitHub profile"
          >
            <FiGithub size={18} aria-hidden="true" />
          </a>
          <a
            href={personal.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="footer__social-link"
            aria-label="LinkedIn profile"
          >
            <FiLinkedin size={18} aria-hidden="true" />
          </a>
          <a
            href={`mailto:${personal.email}`}
            className="footer__social-link"
            aria-label={`Email ${personal.name}`}
          >
            <FiMail size={18} aria-hidden="true" />
          </a>
        </nav>

        <p className="footer__copy">
          <span>© {year} {personal.name}.</span>
          <span className="footer__built">Designed & built by Adnan.</span>
        </p>
      </div>
    </footer>
  );
};

export default Footer;
