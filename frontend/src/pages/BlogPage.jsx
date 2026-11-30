import { Link } from 'react-router-dom';
import projects from '../data/projects';
import { useSEO } from '../utils/useSEO';
import './BlogPage.css';

const BlogPage = () => {
  useSEO({ title: 'Journal', description: 'Project notes and engineering stories by Saief Md. Hossain Adnan.', canonicalPath: '/blog' });
  const [featured, ...entries] = projects.slice(0, 5);
  return (
    <main className="journal-page" id="main-content">
      <aside className="journal-index"><span>ARCHIVE INDEX</span><ol>{entries.map((entry, index) => <li key={entry.id}><a href={`#journal-${entry.slug}`}><small>0{index + 1}</small>{entry.title}</a></li>)}</ol><small>100</small></aside>
      <div className="journal-page__content">
        <article className="journal-feature">
          <Link to={`/projects/${featured.slug}`} className="journal-feature__image"><img src={featured.image} alt="" /></Link>
          <div className="journal-feature__text"><span className="journal-meta">{featured.year} &nbsp;·&nbsp; CASE STUDY &nbsp;·&nbsp; 04 MIN</span><h1>{featured.title}: building for a real need</h1><p>{featured.description}</p><Link to={`/projects/${featured.slug}`}>READ PROJECT NOTE&nbsp; →</Link></div>
        </article>
        <div className="journal-grid">{entries.map((entry, index) => <article className="journal-card" id={`journal-${entry.slug}`} key={entry.id}>
          <Link to={`/projects/${entry.slug}`} className="journal-card__image"><img src={entry.image} alt="" /><span>0{index + 1}</span></Link>
          <div className="journal-meta">{entry.year} &nbsp;·&nbsp; 03 MIN &nbsp;·&nbsp; {entry.category.toUpperCase()}</div>
          <h2><Link to={`/projects/${entry.slug}`}>{entry.title}</Link></h2>
          <p>{entry.tagline}</p>
        </article>)}</div>
      </div>
    </main>
  );
};

export default BlogPage;
