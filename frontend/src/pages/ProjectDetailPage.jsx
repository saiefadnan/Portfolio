import { useParams, Link, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiGithub, FiExternalLink } from 'react-icons/fi';
import projects from '../data/projects';
import Badge from '../components/ui/Badge';
import { useSEO } from '../utils/useSEO';
import './ProjectDetailPage.css';

const ProjectDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const project = projects.find((p) => p.slug === slug);

  useSEO({
    title: project ? project.title : 'Project Not Found',
    description: project
      ? `${project.tagline} — Case study by Saief Md. Hossain Adnan.`
      : 'Project not found.',
    canonicalPath: `/projects/${slug}`,
    image: project?.image,
  });

  if (!project) {
    return (
      <main id="main-content" className="project-detail">
        <div className="project-detail__not-found">
          <h1>Project not found</h1>
          <p>The project you're looking for doesn't exist.</p>
          <Link to="/projects" className="project-detail__back">
            ← Back to all projects
          </Link>
        </div>
      </main>
    );
  }

  const {
    title, tagline, description, category, status, year,
    technologies, image, githubUrl, liveUrl, role,
    problem, solution, architecture, challenges, decisions, results,
  } = project;

  return (
    <main id="main-content" className="project-detail">
      <div className="project-detail__inner">
        {/* Back navigation */}
        <button
          className="project-detail__back-btn"
          onClick={() => navigate(-1)}
          aria-label="Go back to previous page"
        >
          <FiArrowLeft size={16} aria-hidden="true" />
          Back
        </button>

        {/* Hero header */}
        <header className="project-detail__header">
          <div className="project-detail__meta">
            <Badge variant={category}>{category}</Badge>
            <Badge variant={status}>{status.replace('-', ' ')}</Badge>
            <span className="project-detail__year">{year}</span>
          </div>
          <h1 className="project-detail__title">{title}</h1>
          <p className="project-detail__tagline">{tagline}</p>

          {/* Action links */}
          <div className="project-detail__links">
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="project-detail__link project-detail__link--ghost"
                aria-label={`View ${title} on GitHub`}
              >
                <FiGithub size={16} aria-hidden="true" />
                View on GitHub
              </a>
            )}
            {liveUrl && (
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="project-detail__link project-detail__link--primary"
                aria-label={`Open ${title} live demo`}
              >
                <FiExternalLink size={16} aria-hidden="true" />
                Live demo
              </a>
            )}
          </div>
        </header>

        {/* Project image */}
        <div className="project-detail__image-wrap">
          <img
            src={image}
            alt={`${title} — project screenshot`}
            className="project-detail__image"
            loading="eager"
          />
        </div>

        {/* Quick facts sidebar */}
        <div className="project-detail__layout">
          <aside className="project-detail__sidebar">
            <div className="project-detail__fact">
              <span className="project-detail__fact-label">Role</span>
              <span className="project-detail__fact-value">{role}</span>
            </div>
            <div className="project-detail__fact">
              <span className="project-detail__fact-label">Technologies</span>
              <div className="project-detail__tech-list">
                {technologies.map((tech) => (
                  <span key={tech} className="project-detail__tech-tag">{tech}</span>
                ))}
              </div>
            </div>
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="project-detail__sidebar-link"
              >
                <FiGithub size={14} aria-hidden="true" />
                Source code
              </a>
            )}
            {liveUrl && (
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="project-detail__sidebar-link"
              >
                <FiExternalLink size={14} aria-hidden="true" />
                Live demo
              </a>
            )}
          </aside>

          {/* Main content */}
          <article className="project-detail__content">
            <section className="project-detail__section" aria-label="Overview">
              <h2 className="project-detail__section-heading">
                <span className="project-detail__section-num" aria-hidden="true">01</span>
                Overview
              </h2>
              <p>{description}</p>
            </section>

            <section className="project-detail__section" aria-label="Problem">
              <h2 className="project-detail__section-heading">
                <span className="project-detail__section-num" aria-hidden="true">02</span>
                The Problem
              </h2>
              <p>{problem}</p>
            </section>

            <section className="project-detail__section" aria-label="Solution">
              <h2 className="project-detail__section-heading">
                <span className="project-detail__section-num" aria-hidden="true">03</span>
                The Solution
              </h2>
              <p>{solution}</p>
            </section>

            <section className="project-detail__section" aria-label="Architecture">
              <h2 className="project-detail__section-heading">
                <span className="project-detail__section-num" aria-hidden="true">04</span>
                Architecture
              </h2>
              <p>{architecture}</p>
            </section>

            {challenges?.length > 0 && (
              <section className="project-detail__section" aria-label="Technical challenges">
                <h2 className="project-detail__section-heading">
                  <span className="project-detail__section-num" aria-hidden="true">05</span>
                  Technical Challenges
                </h2>
                <ul className="project-detail__list">
                  {challenges.map((c, i) => (
                    <li key={i} className="project-detail__list-item">{c}</li>
                  ))}
                </ul>
              </section>
            )}

            {decisions?.length > 0 && (
              <section className="project-detail__section" aria-label="Technical decisions">
                <h2 className="project-detail__section-heading">
                  <span className="project-detail__section-num" aria-hidden="true">06</span>
                  Key Decisions
                </h2>
                <ul className="project-detail__list">
                  {decisions.map((d, i) => (
                    <li key={i} className="project-detail__list-item">{d}</li>
                  ))}
                </ul>
              </section>
            )}

            {results && (
              <section className="project-detail__section project-detail__section--results" aria-label="Results">
                <h2 className="project-detail__section-heading">
                  <span className="project-detail__section-num" aria-hidden="true">07</span>
                  Results
                </h2>
                <p>{results}</p>
              </section>
            )}
          </article>
        </div>

        {/* Navigation to other projects */}
        <nav className="project-detail__nav" aria-label="Other projects">
          <Link to="/projects" className="project-detail__nav-all">
            ← View all projects
          </Link>
        </nav>
      </div>
    </main>
  );
};

export default ProjectDetailPage;
