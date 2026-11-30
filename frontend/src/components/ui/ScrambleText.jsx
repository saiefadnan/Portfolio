import { useCallback, useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../animations/gsap';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/';

const isMotionReduced = () => (
  prefersReducedMotion() || document.documentElement.dataset.motion === 'off'
);

const ScrambleText = ({ text, className = '', triggerOnMount = false, duration = 460 }) => {
  const [display, setDisplay] = useState(text);
  const rafRef = useRef(0);

  const runScramble = useCallback((targetText) => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (isMotionReduced()) {
      setDisplay(targetText);
      return;
    }

    const start = performance.now();
    const chars = targetText.split('');

    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const locked = Math.floor(progress * chars.length);
      let next = '';
      for (let i = 0; i < chars.length; i += 1) {
        const ch = chars[i];
        if (ch === ' ' || ch === '\u00A0' || i < locked) {
          next += ch;
        } else {
          next += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }
      setDisplay(next);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = 0;
        setDisplay(targetText);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [duration]);

  useEffect(() => {
    if (triggerOnMount) {
      runScramble(text);
    } else {
      setDisplay(text);
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [text, triggerOnMount, runScramble]);

  return (
    <span
      className={className}
      aria-label={text}
      onPointerEnter={() => runScramble(text)}
    >
      <span aria-hidden="true">{display}</span>
    </span>
  );
};

export default ScrambleText;
