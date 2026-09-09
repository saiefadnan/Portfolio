import { FiDownload } from 'react-icons/fi';
import { personal } from '../../data/personal';
import './AboutSection.css';

const AboutSection = () => {
  return (
    <section className="about" id="about" aria-labelledby="about-heading">
      <div className="about__inner">
        <div className="about__left">
          <div className="about__label" aria-hidden="true">About</div>
          <h2 className="about__heading" id="about-heading">
            The person behind the code
          </h2>

          <div className="about__bio">
            <p>
              I'm <strong>{personal.name}</strong> — a software engineer and CSE graduate from{' '}
              <strong>{personal.education.institution}</strong>, Dhaka. I build full-stack web
              applications, Android apps, and AI-integrated tools that solve real problems.
            </p>
            <p>
              My engineering philosophy is straightforward: write code that's easy to
              maintain, choose the right tool for the job (not the trendiest one), and
              ship software that people actually use. I care about clean architecture,
              readable APIs, and not over-engineering solutions.
            </p>
            <p>
              Outside of building software, I enjoy exploring AI development tooling,
              contributing to open-source projects, and occasionally making video games.
            </p>
          </div>

          {/* Currently section */}
          <div className="about__currently">
            <h3 className="about__currently-heading">Currently</h3>
            <ul className="about__currently-list">
              {personal.currently.map((item, i) => (
                <li key={i} className="about__currently-item">
                  <span className="about__currently-icon" aria-hidden="true">→</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Education */}
          <div className="about__education">
            <h3 className="about__edu-label">Education</h3>
            <p className="about__edu-degree">{personal.education.degree}</p>
            <p className="about__edu-school">{personal.education.institution}</p>
          </div>

          <a
            href={personal.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="about__resume-btn"
            aria-label="View full resume (opens in new tab)"
          >
            <FiDownload size={16} aria-hidden="true" />
            View full resume
          </a>
        </div>

        <div className="about__right" aria-hidden="true">
          <div className="about__card about__card--1">
            <div className="about__card-inner">
              <span className="about__card-icon">🔧</span>
              <h4>Engineering</h4>
              <p>Clean architecture over clever code. Maintainability over heroics.</p>
            </div>
          </div>
          <div className="about__card about__card--2">
            <div className="about__card-inner">
              <span className="about__card-icon">📱</span>
              <h4>Full-Stack</h4>
              <p>Web frontend, REST APIs, mobile apps, and cloud deployment.</p>
            </div>
          </div>
          <div className="about__card about__card--3">
            <div className="about__card-inner">
              <span className="about__card-icon">🚀</span>
              <h4>Shipping</h4>
              <p>Real products deployed to production, not tutorial clones.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
