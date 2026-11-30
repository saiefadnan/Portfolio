import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const revealOnScroll = (targets, { y = 24, duration = 0.8, stagger = 0.08 } = {}) => {
  targets.forEach((target, index) => {
    gsap.fromTo(target,
      { autoAlpha: 0, y },
      {
        autoAlpha: 1,
        y: 0,
        duration,
        delay: Math.min(index * stagger, 0.24),
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: target, start: 'top 86%', once: true },
      },
    );
  });
};
