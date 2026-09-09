import { FiGithub, FiLinkedin, FiMail, FiDownload } from 'react-icons/fi';
import { useLocation, useNavigate } from 'react-router-dom';
import Badge from '../ui/Badge';
import { personal } from '../../data/personal';
import { scrollToId } from '../layout/ScrollToHash';
import './Hero.css';

const Hero = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleHashClick = (e, hash) => {
    e.preventDefault();
    const id = hash.replace('#', '');
    if (location.pathname !== '/') {
      navigate(`/${hash}`);
      // Fallback scroll after navigation if ScrollToHash effect misses element
      setTimeout(() => scrollToId(id), 80);
    } else {
      if (location.hash !== hash) {
        navigate(`/${hash}`);
      } else {
        // Same hash already active — React Router won't trigger navigation, scroll manually
        window.history.pushState(null, '', `/${hash}`);
        scrollToId(id);
      }
      // Ensure scroll even when navigate triggers effect (effect also scrolls, but immediate is smoother)
      setTimeout(() => scrollToId(id), 10);
    }
  };

  return (
    <section className="hero" id="hero" aria-label="Introduction">
      {/* Subtle background grid */}
      <div className="hero__bg" aria-hidden="true">
        <div className="hero__grid" />
        <div className="hero__glow hero__glow--1" />
        <div className="hero__glow hero__glow--2" />
      </div>

      <div className="hero__inner">
        <div className="hero__content">
          {/* Availability badge */}
          <div className="hero__badge-wrap">
            <Badge variant="available">{personal.availability}</Badge>
          </div>

          {/* Main headline */}
          <div className="hero__headline">
            <p className="hero__greeting">Hi, I&apos;m</p>
            <h1 className="hero__name">{personal.name}</h1>
            <p className="hero__role">{personal.role}</p>
          </div>

          {/* Tagline */}
          <p className="hero__tagline">{personal.tagline}</p>

          {/* Bio */}
          <p className="hero__bio">{personal.bioShort}</p>

          {/* CTAs */}
          <div className="hero__ctas">
            <a
              href="/#work"
              onClick={(e) => handleHashClick(e, '#work')}
              className="hero__cta hero__cta--primary"
            >
              View my work
            </a>
            <a
              href="/#contact"
              onClick={(e) => handleHashClick(e, '#contact')}
              className="hero__cta hero__cta--ghost"
            >
              Let's connect
            </a>
          </div>

          {/* Social links */}
          <ul className="hero__social" aria-label="Social and contact links">
            <li>
              <a
                href={personal.github}
                target="_blank"
                rel="noopener noreferrer"
                className="hero__social-link"
                aria-label="GitHub profile"
              >
                <FiGithub size={16} aria-hidden="true" />
                <span>GitHub</span>
              </a>
            </li>
            <li>
              <a
                href={personal.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hero__social-link"
                aria-label="LinkedIn profile"
              >
                <FiLinkedin size={16} aria-hidden="true" />
                <span>LinkedIn</span>
              </a>
            </li>
            <li>
              <a
                href={`mailto:${personal.email}`}
                className="hero__social-link"
                aria-label={`Email ${personal.displayName}`}
              >
                <FiMail size={16} aria-hidden="true" />
                <span>Email</span>
              </a>
            </li>
            <li>
              <a
                href={personal.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hero__social-link"
                aria-label="View resume (opens in new tab)"
              >
                <FiDownload size={16} aria-hidden="true" />
                <span>Resume</span>
              </a>
            </li>
          </ul>

          {/* Tech signal */}
          <div className="hero__stack" aria-label="Primary technologies">
            <span className="hero__stack-label">Currently building with</span>
            <div className="hero__stack-tags">
              {['React', 'Flutter', 'Node.js', 'Firebase', 'Python'].map((tech) => (
                <span key={tech} className="hero__stack-tag">{tech}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Decorative code block */}
        <div className="hero__visual" aria-hidden="true">
          <div className="hero__code-card">
            <div className="hero__code-header">
              <span className="hero__code-dot" data-color="red" />
              <span className="hero__code-dot" data-color="yellow" />
              <span className="hero__code-dot" data-color="green" />
              <span className="hero__code-filename">adnan.config.js</span>
            </div>
            <pre className="hero__code-body"><code>{`const engineer = {
  name: "Adnan",
  role: "Software Engineer",
  
  skills: [
    "Full-Stack Web",
    "Mobile (Flutter/Android)",
    "REST API Design",
    "AI Integration",
  ],

  focus: "Shipping products",
  status: "open_to_work",
};

export default engineer;`}</code></pre>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
