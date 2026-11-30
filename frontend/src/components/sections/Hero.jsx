import { lazy, Suspense, useEffect, useState } from 'react';
import { personal } from '../../data/personal';
import projects from '../../data/projects';
import { audioEngine } from '../../utils/audioEngine';
import ScrambleText from '../ui/ScrambleText';
import './Hero.css';
import ParticlePortraitBoundary from '../particle-portrait/ParticlePortraitBoundary';
const ParticlePortrait = lazy(() => import('../particle-portrait/ParticlePortrait'));

const Hero = () => {
  const [design, setDesign] = useState('HOME PARTICLES');
  const [headlineHoverKey, setHeadlineHoverKey] = useState(0);
  useEffect(() => {
    const onDesignChange = (event) => setDesign(event.detail);
    window.addEventListener('portfolio-design-change', onDesignChange);
    return () => window.removeEventListener('portfolio-design-change', onDesignChange);
  }, []);
  const designClass = design.replace('HOME ', '').toLowerCase();

  return (
  <section className={`hero hero--design-${designClass}`} id="hero" aria-label="Introduction">
    <div className="hero__dots" aria-hidden="true" />
    <ParticlePortraitBoundary>
      <Suspense fallback={null}>
        <ParticlePortrait className={`hero__portrait hero__portrait--${designClass}`} />
      </Suspense>
    </ParticlePortraitBoundary>
    <div className="hero__panel">
      <div className="hero__scan" aria-hidden="true"><span /></div>
      <div className="hero__copy">
        <p className="hero__overline">{personal.role.toUpperCase()} &nbsp;·&nbsp; DHAKA, BANGLADESH</p>
        <h1
          className="hero__headline"
          onPointerEnter={() => {
            audioEngine.playHover();
            setHeadlineHoverKey((k) => k + 1);
          }}
        >
          <span><ScrambleText key={`line1-${headlineHoverKey}`} text="SOFTWARE" triggerOnMount={headlineHoverKey > 0} duration={480} /></span>
          <strong><ScrambleText key={`line2-${headlineHoverKey}`} text="ENGINEER" triggerOnMount={headlineHoverKey > 0} duration={540} /></strong>
        </h1>
        <div className="hero__intro">
          <span>[ WEB · MOBILE · AI ]</span>
          <p>I build useful digital products with considered interfaces, thoughtful engineering, and a focus on the details.</p>
        </div>
      </div>
      <div className="hero__ticker" aria-label="Availability and technology">
        <div className="hero__ticker-track">
          <div className="hero__ticker-group">
            <span><i /> OPEN</span><b>·</b><span className="hero__ticker-tag">RENDERING</span><span>REACT / NODE / FLUTTER</span><b>·</b><span className="hero__ticker-tag">CORE_ID</span><span>SOFTWARE ENGINEER</span>
          </div>
          <div className="hero__ticker-group" aria-hidden="true">
            <span><i /> OPEN</span><b>·</b><span className="hero__ticker-tag">RENDERING</span><span>REACT / NODE / FLUTTER</span><b>·</b><span className="hero__ticker-tag">CORE_ID</span><span>SOFTWARE ENGINEER</span>
          </div>
        </div>
      </div>
    </div>
    <div className="hero__stats">
      <div className="hero__stats-top"><span>DEVELOPER STATS</span><b><i /> ACTIVE</b></div>
      <div className="hero__numbers">
        <div><strong>{String(projects.length).padStart(2, '0')}</strong><span>PROJECTS COMPLETED</span><i /></div>
        <div><strong>03<span>+</span></strong><span>YEARS BUILDING</span><i /></div>
      </div>
      <dl>
        <div><dt>ROLE</dt><dd>SOFTWARE ENGINEER</dd></div>
        <div><dt>STACK</dt><dd>REACT / NODE / FLUTTER</dd></div>
        <div><dt>FOCUS</dt><dd>WEB · MOBILE · AI</dd></div>
        <div><dt>AVAILABILITY</dt><dd>OPEN FOR WORK</dd></div>
        <div><dt>RESPONSE</dt><dd>24–48 HOURS</dd></div>
      </dl>
    </div>
  </section>
  );
};

export default Hero;
