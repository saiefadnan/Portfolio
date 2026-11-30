import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap } from '../../animations/gsap';
import './SectionCursor.css';

const SectionCursor = () => {
  const cursorRef = useRef(null);
  const followerRef = useRef(null);
  const { pathname } = useLocation();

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
      cursor.classList.add('is-visible');
      follower.classList.add('is-visible');
      followX(event.clientX - 14);
      followY(event.clientY - 14);
    };
    const leave = () => {
      cursor.classList.remove('is-visible');
      follower.classList.remove('is-visible');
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
      <div ref={cursorRef} className="section-cursor" aria-hidden="true" />
      <span ref={followerRef} className="section-cursor__follower" aria-hidden="true" />
    </>
  );
};

export default SectionCursor;
