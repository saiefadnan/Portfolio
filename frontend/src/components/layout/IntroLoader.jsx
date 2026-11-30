import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '../../animations/gsap';
import { audioEngine } from '../../utils/audioEngine';
import './IntroLoader.css';

const IntroLoader = () => {
  const overlayRef = useRef(null);
  const countRef = useRef(null);
  const fillRef = useRef(null);
  const percentRef = useRef(null);
  const progress = useRef({ value: 0 });
  const [show, setShow] = useState(() => {
    const firstVisit = !sessionStorage.getItem('adnan-portfolio-entered');
    window.__portfolioIntroActive = firstVisit;
    window.__portfolioIntroComplete = !firstVisit;
    return firstVisit;
  });
  const [ready, setReady] = useState(false);
  const [tier, setTier] = useState('high');
  const [motionOn, setMotionOn] = useState(true);

  useEffect(() => {
    if (!show) return undefined;
    const value = progress.current;
    const update = () => {
      const amount = Math.round(value.value);
      const digits = String(amount).padStart(2, '0');
      if (countRef.current) countRef.current.textContent = digits;
      if (fillRef.current) fillRef.current.textContent = digits;
      if (percentRef.current) percentRef.current.textContent = `${amount}%`;
      overlayRef.current?.style.setProperty('--boot-progress', `${amount}%`);
    };

    if (prefersReducedMotion()) {
      value.value = 100;
      update();
      setReady(true);
      return undefined;
    }

    const tween = gsap.to(value, {
      value: 100,
      duration: 2.35,
      ease: 'power2.inOut',
      onUpdate: update,
      onComplete: () => setReady(true),
    });
    return () => tween.kill();
  }, [show]);

  useEffect(() => {
    document.documentElement.dataset.performanceTier = tier;
    window.dispatchEvent(new CustomEvent('portfolio-performance-change', { detail: tier }));
  }, [tier]);

  useEffect(() => {
    document.documentElement.dataset.motion = motionOn ? 'on' : 'off';
    window.dispatchEvent(new CustomEvent('portfolio-motion-change', { detail: motionOn }));
    return () => { delete document.documentElement.dataset.motion; };
  }, [motionOn]);

  const enter = () => {
    sessionStorage.setItem('adnan-portfolio-entered', '1');
    audioEngine.startIfDefault();
    const finish = () => {
      setShow(false);
      window.__portfolioIntroActive = false;
      window.__portfolioIntroComplete = true;
      window.dispatchEvent(new Event('portfolio-intro-complete'));
    };
    if (prefersReducedMotion()) {
      finish();
      return;
    }
    gsap.to(overlayRef.current, { yPercent: -100, duration: 0.78, ease: 'power4.inOut', onComplete: finish });
  };

  if (!show) return null;

  return (
    <div ref={overlayRef} className="intro-loader" role="dialog" aria-modal="true" aria-label="Portfolio startup screen">
      <div className="intro-loader__grid" aria-hidden="true" />
      <header className="intro-loader__header"><strong>ADNAN</strong><span>BOOTING</span></header>
      <div className="intro-loader__counter" aria-hidden="true">
        <span ref={countRef} className="intro-loader__digits">00</span>
        <span ref={fillRef} className="intro-loader__digits intro-loader__digits--fill">00</span>
        <span ref={percentRef} className="intro-loader__percent">0%</span>
      </div>
      <div className="intro-loader__beam" aria-hidden="true" />

      {ready && <div className="intro-loader__enter"><button type="button" onClick={enter}>ENTER <span>↗</span></button></div>}

      <div className="intro-loader__controls">
        <div className="intro-loader__control-group">
          <span>PERFORMANCE TIER</span>
          <div role="group" aria-label="Particle performance tier">
            {['high', 'med', 'saver'].map((option) => <button key={option} type="button" className={tier === option ? 'is-active' : ''} aria-pressed={tier === option} onClick={() => setTier(option)}>{option.toUpperCase()}</button>)}
          </div>
        </div>
        <div className="intro-loader__control-group intro-loader__control-group--right">
          <span>MOTION</span>
          <div role="group" aria-label="Motion effects">
            <button type="button" className={motionOn ? 'is-active' : ''} aria-pressed={motionOn} onClick={() => setMotionOn(true)}>ON</button>
            <button type="button" className={!motionOn ? 'is-active' : ''} aria-pressed={!motionOn} onClick={() => setMotionOn(false)}>OFF</button>
          </div>
        </div>
      </div>

      <footer className="intro-loader__status" aria-live="polite">
        <span><i /> {ready ? 'SYSTEM_READY' : 'INITIALIZING_SYSTEM'}</span>
        <strong>{ready ? 'LOADED' : 'LOADING'}</strong>
      </footer>
      <div className="intro-loader__progress" aria-hidden="true"><span /></div>
    </div>
  );
};

export default IntroLoader;
