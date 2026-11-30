import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import './SectionCursor.css';

const SectionCursor = () => {
  const cursorRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname === '/' || window.matchMedia('(pointer: coarse)').matches) return undefined;
    const cursor = cursorRef.current;
    const root = document.documentElement;
    root.classList.add('has-section-cursor');

    const move = (event) => {
      cursor.style.setProperty('--cursor-x', `${event.clientX}px`);
      cursor.style.setProperty('--cursor-y', `${event.clientY}px`);
      cursor.classList.add('is-visible');
    };
    const leave = () => cursor.classList.remove('is-visible');

    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
      root.classList.remove('has-section-cursor');
    };
  }, [pathname]);

  if (pathname === '/') return null;
  return <div ref={cursorRef} className="section-cursor" aria-hidden="true" />;
};

export default SectionCursor;
