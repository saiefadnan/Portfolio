import { Link } from 'react-router-dom';
import { FiGithub, FiExternalLink } from 'react-icons/fi';
import { audioEngine } from '../../utils/audioEngine';
import Badge from './Badge';
import ScrambleText from './ScrambleText';
import './ProjectCard.css';

/**
 * Project card for grid display.
 *
 * @param {object} project - Project data object from data/projects.js
 * @param {'full'|'compact'} variant - Display variant
 */
const ProjectCard = ({ project, variant = 'full' }) => {
  const {
    slug,
    title,
    tagline,
    category,
    status,
    technologies,
    image,
    githubUrl,
    liveUrl,
    year,
  } = project;

  return (
    <article
      id={`project-${slug}`}
      className={`project-card project-card--${variant}`}
      data-cursor-label="VIEW PROJECT"
    >
      <Link
        to={`/projects/${slug}`}
        className="project-card__image-link"
        aria-label={`View ${title} case study`}
        tabIndex={-1}
      >
        <div className="project-card__image-wrap">
          <img
            src={image}
            alt={`${title} — project screenshot`}
            className="project-card__image"
            loading="lazy"
            width="600"
            height="340"
          />
          <div className="project-card__image-overlay" aria-hidden="true">
            <span>View case study →</span>
          </div>
        </div>
      </Link>

      <div className="project-card__body">
        <div className="project-card__meta">
          <Badge variant={category}>{category}</Badge>
          <Badge variant={status}>{status.replace('-', ' ')}</Badge>
          <span className="project-card__year">{year}</span>
        </div>

        <h3 className="project-card__title">
          <Link to={`/projects/${slug}`} className="project-card__title-link" onClick={() => audioEngine.playClick()}>
            <ScrambleText text={title} duration={360} />
          </Link>
        </h3>

        <p className="project-card__tagline">{tagline}</p>

        {variant === 'full' && (
          <div className="project-card__tech" aria-label="Technologies used">
            {technologies.slice(0, 4).map((tech) => (
              <span key={tech} className="project-card__tech-tag">
                {tech}
              </span>
            ))}
            {technologies.length > 4 && (
              <span className="project-card__tech-tag project-card__tech-tag--more">
                +{technologies.length - 4}
              </span>
            )}
          </div>
        )}

        <div className="project-card__links">
          <Link
            to={`/projects/${slug}`}
            className="project-card__cta"
          >
            Case study
          </Link>
          <div className="project-card__external-links">
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="project-card__icon-link"
                aria-label={`View ${title} source code on GitHub`}
              >
                <FiGithub size={18} aria-hidden="true" />
              </a>
            )}
            {liveUrl && (
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="project-card__icon-link"
                aria-label={`Open ${title} live demo`}
              >
                <FiExternalLink size={18} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

export default ProjectCard;
