import { Link } from 'react-router-dom';
import projects from '../../data/projects';
import ProjectCard from '../ui/ProjectCard';
import './SelectedWork.css';

const featuredProjects = projects.filter((p) => p.featured).slice(0, 3);

const SelectedWork = () => {
  return (
    <section className="selected-work" id="work" aria-labelledby="work-heading">
      <div className="selected-work__inner">
        <div className="selected-work__header">
          <div className="selected-work__label" aria-hidden="true">Selected Work</div>
          <h2 className="selected-work__heading" id="work-heading">
            Things I've built
          </h2>
          <p className="selected-work__subheading">
            A selection of projects that demonstrate full-stack development, mobile engineering, and AI integration.
          </p>
        </div>

        <div className="selected-work__grid">
          {featuredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} variant="full" />
          ))}
        </div>

        <div className="selected-work__footer">
          <Link to="/projects" className="selected-work__all-link">
            View all {projects.length} projects
            <span aria-hidden="true"> →</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default SelectedWork;
