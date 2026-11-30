import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import projects from '../data/projects';
import { audioEngine } from '../utils/audioEngine';
import { useSEO } from '../utils/useSEO';
import ScrambleText from '../components/ui/ScrambleText';
import './BlogPage.css';

const JOURNAL_CATEGORIES = ['all', 'web', 'ai', 'mobile'];

const BlogPage = () => {
  useSEO({ title: 'Journal', description: 'Project notes and engineering stories by Saief Md. Hossain Adnan.', canonicalPath: '/blog' });
  const [filter, setFilter] = useState('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const contentRef = useRef(null);

  const visibleEntries = filter === 'all'
    ? projects.slice(0, 5)
    : projects.slice(0, 5).filter((p) => p.category === filter);
  const [featured, ...entries] = visibleEntries;

  useEffect(() => {
    setActiveIndex(0);
    const items = contentRef.current?.querySelectorAll('[data-journal-item]');
    if (!items?.length || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (obsEntries) => {
        obsEntries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.dataset.journalIndex);
            if (!Number.isNaN(idx)) setActiveIndex(idx);
          }
        });
      },
      { rootMargin: '-28% 0px -55% 0px', threshold: 0.01 },
    );
    items.forEach((el, idx) => {
      el.dataset.journalIndex = String(idx);
      observer.observe(el);
    });
    return () => observer.disconnect();
  }, [filter, visibleEntries.length]);

  return (
    <main className="journal-page" id="main-content">
      <aside className="journal-index" aria-label="Article index">
        <span>ARCHIVE INDEX</span>
        <ol>
          {visibleEntries.map((entry, index) => (
            <li key={entry.id}>
              <a
                href={index === 0 ? '#journal-feature' : `#journal-${entry.slug}`}
                className={activeIndex === index ? 'is-active' : ''}
                onClick={() => { audioEngine.playClick(); setActiveIndex(index); }}
              >
                <small>{String(index + 1).padStart(2, '0')}</small>
                {entry.title}
              </a>
            </li>
          ))}
        </ol>
        <small>{String(activeIndex + 1).padStart(2, '0')} / {String(visibleEntries.length).padStart(2, '0')}</small>
      </aside>
      <div className="journal-page__content" ref={contentRef}>
        <div className="journal-filters" role="group" aria-label="Filter journal entries">
          {JOURNAL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={filter === cat ? 'is-active' : ''}
              aria-pressed={filter === cat}
              onClick={() => { audioEngine.playClick(); setFilter(cat); }}
            >
              {cat.toUpperCase()}
            </button>
          ))}
        </div>
        {featured && (
          <article className="journal-feature" id="journal-feature" data-journal-item data-cursor-label="READ NOTE">
            <Link to={`/projects/${featured.slug}`} className="journal-feature__image" onClick={() => audioEngine.playClick()}>
              <img src={featured.image} alt="" />
            </Link>
            <div className="journal-feature__text">
              <span className="journal-meta">{featured.year} &nbsp;·&nbsp; CASE STUDY &nbsp;·&nbsp; 04 MIN</span>
              <h1><ScrambleText text={`${featured.title}: building for a real need`} duration={440} /></h1>
              <p>{featured.description}</p>
              <Link to={`/projects/${featured.slug}`} onClick={() => audioEngine.playClick()}>READ PROJECT NOTE&nbsp; →</Link>
            </div>
          </article>
        )}
        <div className="journal-grid">
          {entries.map((entry, index) => (
            <article className="journal-card" id={`journal-${entry.slug}`} key={entry.id} data-journal-item data-cursor-label="READ NOTE">
              <Link to={`/projects/${entry.slug}`} className="journal-card__image" onClick={() => audioEngine.playClick()}>
                <img src={entry.image} alt="" />
                <span>{String(index + 2).padStart(2, '0')}</span>
              </Link>
              <div className="journal-meta">{entry.year} &nbsp;·&nbsp; 03 MIN &nbsp;·&nbsp; {entry.category.toUpperCase()}</div>
              <h2><Link to={`/projects/${entry.slug}`} onClick={() => audioEngine.playClick()}><ScrambleText text={entry.title} duration={360} /></Link></h2>
              <p>{entry.tagline}</p>
            </article>
          ))}
        </div>
        <div className="journal-end">--- END OF INDEX ---</div>
      </div>
    </main>
  );
};

export default BlogPage;
