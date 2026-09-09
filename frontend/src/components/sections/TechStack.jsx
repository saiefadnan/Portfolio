import { useState } from 'react';
import { skillGroups } from '../../data/skills';
import './TechStack.css';

const TechStack = () => {
  const [activeGroup, setActiveGroup] = useState('frontend');

  return (
    <section className="tech-stack" id="skills" aria-labelledby="skills-heading">
      <div className="tech-stack__inner">
        <div className="tech-stack__header">
          <div className="tech-stack__label" aria-hidden="true">Skills</div>
          <h2 className="tech-stack__heading" id="skills-heading">
            Engineering toolkit
          </h2>
          <p className="tech-stack__subheading">
            Technologies I use in production — grouped by domain, not ranked by arbitrary percentages.
          </p>
        </div>

        {/* Tab navigation */}
        <div className="tech-stack__tabs" role="tablist" aria-label="Skill categories">
          {skillGroups.map((group) => (
            <button
              key={group.id}
              role="tab"
              aria-selected={activeGroup === group.id}
              aria-controls={`panel-${group.id}`}
              id={`tab-${group.id}`}
              className={`tech-stack__tab${activeGroup === group.id ? ' tech-stack__tab--active' : ''}`}
              onClick={() => setActiveGroup(group.id)}
            >
              {group.label}
            </button>
          ))}
        </div>

        {/* Tab panels */}
        {skillGroups.map((group) => (
          <div
            key={group.id}
            id={`panel-${group.id}`}
            role="tabpanel"
            aria-labelledby={`tab-${group.id}`}
            hidden={activeGroup !== group.id}
            className="tech-stack__panel"
          >
            <div className="tech-stack__skills-grid">
              {group.skills.map((skill) => (
                <div key={skill.name} className="tech-stack__skill-item">
                  <span className="tech-stack__skill-name">{skill.name}</span>
                  <span className="tech-stack__skill-use">{skill.use}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default TechStack;
