import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap } from '../../animations/gsap';
import './SectionCursor.css';

const SectionCursor = () => {
  const cursorRef = useRef(null);
  const followerRef = useRef(null);
  const labelRef = useRef('');
  const visibleRef = useRef(false);
  const [cursorLabel, setCursorLabel] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    labelRef.current = '';
    visibleRef.current = false;
    setCursorLabel('');
    setIsVisible(false);
  }, [pathname]);

  useEffect(() => {
    if (pathname === '/' || window.matchMedia('(pointer: coarse)').matches) return undefined;
    const cursor = cursorRef.current;
    const follower = followerRef.current;
    const root = document.documentElement;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const followX = gsap.quickTo(follower, 'x', { duration: reduced ? 0 : 0.34, ease: 'power3.out' });
    const followY = gsap.quickTo(follower, 'y', { duration: reduced ? 0 : 0.34, ease: 'power3.out' });
    root.classList.add('has-section-cursor');

    const move = (event) => {
      cursor.style.setProperty('--cursor-x', `${event.clientX}px`);
      cursor.style.setProperty('--cursor-y', `${event.clientY}px`);
      if (!visibleRef.current) {
        visibleRef.current = true;
        setIsVisible(true);
      }
      followX(event.clientX - 14);
      followY(event.clientY - 14);

      const targetLabel = event.target instanceof Element
        ? event.target.closest('[data-cursor-label]')?.getAttribute('data-cursor-label') || ''
        : '';
      if (targetLabel !== labelRef.current) {
        labelRef.current = targetLabel;
        setCursorLabel(targetLabel);
      }
    };
    const leave = () => {
      if (visibleRef.current) {
        visibleRef.current = false;
        setIsVisible(false);
      }
      if (labelRef.current) {
        labelRef.current = '';
        setCursorLabel('');
      }
    };

    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
      root.classList.remove('has-section-cursor');
      gsap.killTweensOf(follower);
    };
  }, [pathname]);

  if (pathname === '/') return null;
  return (
    <>
      <div
        ref={cursorRef}
        className={`section-cursor${isVisible ? ' is-visible' : ''}${cursorLabel ? ' section-cursor--labeled' : ''}`}
        aria-hidden="true"
      >
        {cursorLabel && <span>{cursorLabel}</span>}
      </div>
      <span
        ref={followerRef}
        className={`section-cursor__follower${isVisible && !cursorLabel ? ' is-visible' : ''}`}
        aria-hidden="true"
      />
    </>
  );
};

export default SectionCursor;
