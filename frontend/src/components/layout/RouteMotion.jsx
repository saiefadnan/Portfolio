import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap, ScrollTrigger, prefersReducedMotion, revealOnScroll } from '../../animations/gsap';
import { audioEngine } from '../../utils/audioEngine';
import './RouteMotion.css';

const RouteMotion = () => {
  const { pathname } = useLocation();
  const curtainRef = useRef(null);
  const firstRenderRef = useRef(true);

  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
    } else {
      audioEngine.playTransition();
      const reduced = prefersReducedMotion() || document.documentElement.dataset.motion === 'off';
      if (!reduced && curtainRef.current) {
        gsap.fromTo(
          curtainRef.current,
          { autoAlpha: 0.78 },
          { autoAlpha: 0, duration: 0.44, ease: 'power2.out' },
        );
      }
    }
  }, [pathname]);

  useEffect(() => {
    const progress = document.querySelector('.scroll-progress__fill');
    const cleanups = [];
    let context;
    let raf;
    const waitForIntro = () => {
      if (window.__portfolioIntroActive && !window.__portfolioIntroComplete) {
        window.addEventListener('portfolio-intro-complete', beginAfterIntro, { once: true });
        return;
      }
      raf = requestAnimationFrame(initialize);
    };
    const beginAfterIntro = () => { raf = requestAnimationFrame(initialize); };

    let attempts = 0;
    const initialize = () => {
      const main = document.querySelector('#main-content');
      if (!main && attempts < 60) {
        attempts += 1;
        raf = requestAnimationFrame(initialize);
        return;
      }
      if (!main) return;

      context = gsap.context(() => {
        const reduced = prefersReducedMotion() || document.documentElement.dataset.motion === 'off';
        const nav = document.querySelector('.site-nav');
        ScrollTrigger.create({
          start: 1,
          end: 'max',
          onUpdate: (trigger) => {
            if (progress) gsap.set(progress, { scaleX: trigger.progress });
            nav?.classList.toggle('site-nav--scrolled', trigger.scroll() > 18);
          },
        });

        if (reduced) return;

        if (pathname !== '/') {
          gsap.fromTo(document.querySelector('.site-nav--page'),
            { autoAlpha: 0, y: 14 },
            { autoAlpha: 1, y: 0, duration: 0.55, delay: 0.12, ease: 'power3.out' },
          );
          gsap.fromTo(document.querySelector('.site-page-title'),
            { autoAlpha: 0, y: -12 },
            { autoAlpha: 1, y: 0, duration: 0.65, delay: 0.18, ease: 'power3.out' },
          );
        }

        const from = (targets, vars = {}, options = {}) => {
          const elements = gsap.utils.toArray(targets, main).filter(Boolean);
          if (!elements.length) return;
          gsap.fromTo(elements,
            { autoAlpha: 0, y: 18, ...vars },
            { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.09, ease: 'power3.out', clearProps: 'all', ...options },
          );
        };

        if (pathname === '/') {
          const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
          intro.fromTo(main.querySelector('.hero__panel'), { autoAlpha: 0, filter: 'brightness(.5)' }, { autoAlpha: 1, filter: 'brightness(1)', duration: 0.75 });
          intro.fromTo(main.querySelector('.hero__overline'), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.35 }, '-=.12');
          intro.fromTo(main.querySelectorAll('.hero__headline > *'), { autoAlpha: 0, yPercent: 85 }, { autoAlpha: 1, yPercent: 0, duration: 0.68, stagger: 0.12 }, '-=.08');
          intro.fromTo(main.querySelector('.hero__intro'), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.45 }, '-=.12');
          intro.fromTo(main.querySelector('.hero__stats'), { autoAlpha: 0, x: 18 }, { autoAlpha: 1, x: 0, duration: 0.6 }, '-=.45');
          gsap.fromTo(document.querySelector('.site-nav--home'), { autoAlpha: 0, x: 16 }, { autoAlpha: 1, x: 0, duration: 0.6, delay: 0.25, ease: 'power3.out' });
          gsap.fromTo(document.querySelector('.site-mark'), { autoAlpha: 0, y: -8 }, { autoAlpha: 1, y: 0, duration: 0.5, delay: 0.2, ease: 'power3.out' });
        } else if (pathname === '/projects') {
          from(['.projects-page__label', '.projects-page__heading', '.projects-page__subheading', '.projects-page__filters']);
          revealOnScroll(gsap.utils.toArray('.projects-page__grid > *', main), { y: 32, duration: 0.75, stagger: 0.1 });
        } else if (pathname.startsWith('/projects/')) {
          from(['.project-detail__back-btn', '.project-detail__meta', '.project-detail__title', '.project-detail__tagline', '.project-detail__links']);
          revealOnScroll(gsap.utils.toArray('.project-detail__image-wrap, .project-detail__fact, .project-detail__section', main), { y: 28, duration: 0.8, stagger: 0.08 });
          gsap.fromTo('.project-detail__image', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.1, ease: 'power3.inOut', delay: 0.25 });
        } else if (pathname === '/about') {
          from(['.about-page__title', '.about__label', '.about__heading']);
          revealOnScroll(gsap.utils.toArray('.about__bio p, .about__currently, .about__education, .about__resume-btn', main), { y: 22, duration: 0.7, stagger: 0.1 });
          gsap.fromTo('.about__portrait-frame', { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.05, ease: 'power3.inOut', delay: 0.25 });
          gsap.to('.about__portrait-frame img', { yPercent: -5, ease: 'none', scrollTrigger: { trigger: '.about__portrait-frame', start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
        } else if (pathname === '/blog') {
          gsap.fromTo('.journal-feature__image', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1, ease: 'power3.inOut' });
          from(['.journal-feature__text']);
          revealOnScroll(gsap.utils.toArray('.journal-card', main), { y: 30, duration: 0.72, stagger: 0.1 });
        } else if (pathname === '/contact') {
          from(['.contact__label', '.contact__heading', '.contact__subheading', '.contact__direct', '.contact__response-note']);
          revealOnScroll(gsap.utils.toArray('.contact__form-row, .contact__field, .contact__submit', main), { y: 18, duration: 0.58, stagger: 0.06 });
        }

        const magneticElements = gsap.utils.toArray('a, button', main);
        const navTrigger = document.querySelector('.site-nav__trigger');
        if (navTrigger) magneticElements.push(navTrigger);
        magneticElements.forEach((element) => {
          if (element.matches('.projects-page__filter, .contact__choices button')) return;
          const magnetic = element.matches('.contact__submit, .project-detail__link, .site-nav__trigger');
          if (!magnetic) return;
          const moveX = gsap.quickTo(element, 'x', { duration: 0.25, ease: 'power2.out' });
          const moveY = gsap.quickTo(element, 'y', { duration: 0.25, ease: 'power2.out' });
          const move = (event) => {
            const rect = element.getBoundingClientRect();
            moveX((event.clientX - rect.left - rect.width / 2) * 0.12);
            moveY((event.clientY - rect.top - rect.height / 2) * 0.12);
          };
          const reset = () => gsap.to(element, { x: 0, y: 0, duration: 0.45, ease: 'elastic.out(1, .45)' });
          element.addEventListener('pointermove', move);
          element.addEventListener('pointerleave', reset);
          cleanups.push(() => {
            element.removeEventListener('pointermove', move);
            element.removeEventListener('pointerleave', reset);
          });
        });
      }, main);

      ScrollTrigger.refresh();
    };
    waitForIntro();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('portfolio-intro-complete', beginAfterIntro);
      cleanups.forEach((cleanup) => cleanup());
      context?.revert();
      document.querySelector('.site-nav')?.classList.remove('site-nav--scrolled');
    };
  }, [pathname]);

  return (
    <>
      <div className="scroll-progress" aria-hidden="true"><span className="scroll-progress__fill" /></div>
      <div ref={curtainRef} className="route-curtain" aria-hidden="true" />
    </>
  );
};

export default RouteMotion;
