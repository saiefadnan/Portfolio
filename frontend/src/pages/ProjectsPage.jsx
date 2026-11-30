import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import projects from '../data/projects';
import ProjectCard from '../components/ui/ProjectCard';
import { gsap, prefersReducedMotion } from '../animations/gsap';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { audioEngine } from '../utils/audioEngine';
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
  const [activeIndex, setActiveIndex] = useState(0);
  const [motionEnabled, setMotionEnabled] = useState(() => document.documentElement.dataset.motion !== 'off');
  const reducedMotion = useReducedMotion();
  const gridRef = useRef(null);
  const previousCategory = useRef('all');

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

  const activeProject = filtered[activeIndex] ?? filtered[0];

  useEffect(() => {
    const onMotion = (event) => setMotionEnabled(event.detail);
    window.addEventListener('portfolio-motion-change', onMotion);
    return () => window.removeEventListener('portfolio-motion-change', onMotion);
  }, []);

  useEffect(() => {
    setActiveIndex(0);
    const grid = gridRef.current;
    const cards = grid?.querySelectorAll('.project-card');
    if (!cards?.length) return undefined;

    cards.forEach((card, idx) => {
      card.dataset.index = String(idx);
    });

    const nativeSupported = typeof CSS !== 'undefined'
      && CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
    const allowMotion = !reducedMotion && motionEnabled;
    let rafId = 0;
    let settleTimer = 0;
    let lastScrollY = window.scrollY;
    let smoothedLean = 0;

    const updateCards = () => {
      rafId = 0;
      const vh = Math.max(1, window.innerHeight);
      const focusY = vh * 0.48;
      let closestIdx = 0;
      let minDist = Infinity;

      const curScrollY = window.scrollY;
      const deltaY = curScrollY - lastScrollY;
      lastScrollY = curScrollY;
      if (allowMotion) {
        const targetLean = Math.max(-2.6, Math.min(2.6, deltaY * 0.045));
        smoothedLean = smoothedLean * 0.55 + targetLean * 0.45;
        if (Math.abs(smoothedLean) > 0.02) {
          grid.style.transform = `perspective(1250px) rotateX(${smoothedLean * 0.9}deg) skewY(${-smoothedLean * 0.35}deg)`;
          if (settleTimer) clearTimeout(settleTimer);
          settleTimer = window.setTimeout(() => {
            smoothedLean = 0;
            grid.style.transform = '';
          }, 110);
        }
      } else {
        grid.style.transform = '';
      }

      cards.forEach((card, idx) => {
        const rect = card.getBoundingClientRect();
        const center = rect.top + rect.height * 0.5;
        const dist = Math.abs(center - focusY);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }

        // JS scroll fallback only when native CSS view() timeline is unavailable
        if (!nativeSupported && allowMotion) {
          const norm = Math.max(-1, Math.min(1, (center - focusY) / (vh * 0.55)));
          const absN = Math.abs(norm);
          const rotX = -norm * 23;
          const rotY = norm * 4.5;
          const scale = 1 - absN * absN * 0.12;
          const opacity = Math.max(0.32, 1 - Math.pow(absN, 1.5) * 0.68);
          card.style.transform = `perspective(1050px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
          card.style.opacity = opacity.toFixed(3);
        } else if (card.style.transform || card.style.opacity) {
          card.style.transform = '';
          card.style.opacity = '';
        }
      });

      setActiveIndex(closestIdx);
    };

    const scheduleUpdate = () => {
      if (!rafId) rafId = requestAnimationFrame(updateCards);
    };

    updateCards();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (settleTimer) clearTimeout(settleTimer);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      grid.style.transform = '';
      cards.forEach((card) => {
        card.style.transform = '';
        card.style.opacity = '';
      });
    };
  }, [activeCategory, filtered.length, motionEnabled, reducedMotion]);

  useLayoutEffect(() => {
    if (previousCategory.current === activeCategory) return undefined;
    previousCategory.current = activeCategory;
    if (prefersReducedMotion()) return undefined;
    const cards = gridRef.current?.querySelectorAll('.project-card');
    if (!cards?.length) return undefined;
    const context = gsap.context(() => {
      gsap.fromTo(cards,
        { autoAlpha: 0, y: 18 },
        { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.045, ease: 'power2.out', clearProps: 'transform,opacity,visibility' },
      );
    }, gridRef);
    return () => context.revert();
  }, [activeCategory]);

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
            <ol>
              {filtered.map((project, index) => (
                <li key={project.id}>
                  <a
                    href={`#project-${project.slug}`}
                    className={activeIndex === index ? 'is-active' : ''}
                    onClick={() => { audioEngine.playClick(); setActiveIndex(index); }}
                  >
                    <small>{String(index + 1).padStart(2, '0')}</small>
                    {project.title}
                  </a>
                </li>
              ))}
            </ol>
            <small>{String(activeIndex + 1).padStart(2, '0')} / {String(filtered.length).padStart(2, '0')}</small>
          </aside>
          <div className="projects-page__content">
            <div className="projects-page__filters" role="group" aria-label="Filter projects by category">
              {CATEGORIES.map(({ id, label }) => (
                <button key={id} className={`projects-page__filter${activeCategory === id ? ' projects-page__filter--active' : ''}`} onClick={() => { audioEngine.playClick(); setActiveCategory(id); }} aria-pressed={activeCategory === id}>
                  {label}{id !== 'all' && <span className="projects-page__filter-count" aria-hidden="true">{projects.filter((p) => p.category === id).length}</span>}
                </button>
              ))}
            </div>
            {filtered.length > 0 ? (
              <div ref={gridRef} className="projects-page__grid" aria-live="polite" aria-label="Filtered projects">
                {filtered.map((project) => <ProjectCard key={project.id} project={project} variant="full" />)}
              </div>
            ) : <p className="projects-page__empty">No projects found in this category.</p>}
          </div>
          {activeProject && (
            <aside className="projects-page__readout" aria-hidden="true">
              <strong>{String(activeIndex + 1).padStart(2, '0')}<span>.</span></strong>
              <p>{activeProject.title}</p>
              <small>{activeProject.category}</small>
              <div>— SCROLL</div>
            </aside>
          )}
        </div>
      </div>
    </main>
  );
};

export default ProjectsPage;
