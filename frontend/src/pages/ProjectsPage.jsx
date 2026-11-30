import { useState } from 'react';
import projects from '../data/projects';
import ProjectCard from '../components/ui/ProjectCard';
import { useSEO } from '../utils/useSEO';
import './ProjectsPage.css';

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'web', label: 'Web' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'ai', label: 'AI' },
  { id: 'embedded', label: 'Embedded' },
  { id: 'game', label: 'Game' },
];

const ProjectsPage = () => {
  const [activeCategory, setActiveCategory] = useState('all');

  useSEO({
    title: 'Projects',
    description:
      'All projects by Saief Md. Hossain Adnan — full-stack web apps, Android platforms, AI tools, embedded systems, and more.',
    canonicalPath: '/projects',
  });

  const filtered =
    activeCategory === 'all'
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  return (
    <main id="main-content" className="projects-page">
      <div className="projects-page__inner">
        <header className="projects-page__header">
          <div className="projects-page__label" aria-hidden="true">All Projects</div>
          <h1 className="projects-page__heading">Everything I've built</h1>
          <p className="projects-page__subheading">
            {projects.length} projects across web, mobile, AI, embedded systems, and game development.
            Click any project to see the full engineering case study.
          </p>
        </header>

        <div className="projects-page__layout">
          <aside className="projects-page__index" aria-label="Project index">
            <span>INDEX</span>
            <ol>{filtered.map((project, index) => <li key={project.id}><a href={`#project-${project.slug}`}><small>{String(index + 1).padStart(2, '0')}</small>{project.title}</a></li>)}</ol>
            <small>100</small>
          </aside>
          <div className="projects-page__content">
            <div className="projects-page__filters" role="group" aria-label="Filter projects by category">
              {CATEGORIES.map(({ id, label }) => (
                <button key={id} className={`projects-page__filter${activeCategory === id ? ' projects-page__filter--active' : ''}`} onClick={() => setActiveCategory(id)} aria-pressed={activeCategory === id}>
                  {label}{id !== 'all' && <span className="projects-page__filter-count" aria-hidden="true">{projects.filter((p) => p.category === id).length}</span>}
                </button>
              ))}
            </div>
            {filtered.length > 0 ? (
              <div className="projects-page__grid" aria-live="polite" aria-label="Filtered projects">
                {filtered.map((project) => <ProjectCard key={project.id} project={project} variant="full" />)}
              </div>
            ) : <p className="projects-page__empty">No projects found in this category.</p>}
          </div>
        </div>
      </div>
    </main>
  );
};

export default ProjectsPage;
