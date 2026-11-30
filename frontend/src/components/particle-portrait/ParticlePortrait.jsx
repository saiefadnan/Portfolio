import { useEffect, useRef, useState } from 'react';
import { getActiveCoreTheme } from '../../data/themes';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { create2DRenderer, createWebGLRenderer } from './particleRenderer';
import { particleCounts, useParticleData } from './useParticleData';
import './particle-portrait.css';

const TIER_SCALE = { high: 1, med: 0.7, saver: 0.4 };
const TIER_DPR_CAP = { high: 1.75, med: 1.5, saver: 1.25 };

const readIsMobile = () => window.matchMedia('(max-width: 680px)').matches;

const ParticlePortrait = ({ className = '', particleCount, particleSize = 1.8 }) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const rendererRef = useRef(null);
  const pointer = useRef({ targetX: -10, targetY: -10, x: -10, y: -10, active: false, influence: 0 });
  const rectCache = useRef({ left: 0, top: 0, width: 0, height: 0, dirty: true });

  const reducedMotion = useReducedMotion();
  const [isMobile, setIsMobile] = useState(readIsMobile);
  const [performanceTier, setPerformanceTier] = useState(() => document.documentElement.dataset.performanceTier || 'high');
  const [motionEnabled, setMotionEnabled] = useState(() => document.documentElement.dataset.motion !== 'off');
  const [theme, setTheme] = useState(getActiveCoreTheme);
  const [rendererMode, setRendererMode] = useState('webgl');

  const data = useParticleData();
  const staticMotion = reducedMotion || !motionEnabled;

  const baseCount = particleCount ?? (isMobile ? particleCounts.mobile : particleCounts.desktop);
  const tierScale = TIER_SCALE[performanceTier] ?? 1;
  const activeCore = data ? Math.min(data.coreCount, Math.round(baseCount * tierScale)) : 0;
  const activeDust = data ? Math.min(data.dustCount, Math.round(activeCore * particleCounts.dustRatio)) : 0;
  const dprCap = rendererMode === 'webgl' ? (TIER_DPR_CAP[performanceTier] ?? 1.75) : 1.25;

  const stateRef = useRef({
    theme,
    staticMotion,
    particleSize,
    activeCore,
    activeDust,
    dprCap,
  });
  stateRef.current = { theme, staticMotion, particleSize, activeCore, activeDust, dprCap };

  const requestDrawRef = useRef(null);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 680px)');
    const updateViewport = () => setIsMobile(media.matches);
    media.addEventListener('change', updateViewport);
    return () => media.removeEventListener('change', updateViewport);
  }, []);

  useEffect(() => {
    const setTier = (event) => setPerformanceTier(event.detail);
    const setMotion = (event) => setMotionEnabled(event.detail);
    const onTheme = (event) => { if (event.detail) setTheme(event.detail); };
    window.addEventListener('portfolio-performance-change', setTier);
    window.addEventListener('portfolio-motion-change', setMotion);
    window.addEventListener('portfolio-theme-change', onTheme);
    return () => {
      window.removeEventListener('portfolio-performance-change', setTier);
      window.removeEventListener('portfolio-motion-change', setMotion);
      window.removeEventListener('portfolio-theme-change', onTheme);
    };
  }, []);

  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    renderer.setTheme(theme);
    const container = containerRef.current;
    if (container && rectCache.current.width > 0) {
      renderer.resize(rectCache.current.width, rectCache.current.height, Math.min(window.devicePixelRatio || 1, dprCap));
    }
    requestDrawRef.current?.();
  }, [theme, activeCore, activeDust, particleSize, dprCap, staticMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || !data) return undefined;

    const renderer = rendererMode === 'webgl'
      ? createWebGLRenderer(canvas, data)
      : create2DRenderer(canvas, data);

    if (!renderer) {
      if (rendererMode === 'webgl') setRendererMode('2d');
      return undefined;
    }

    rendererRef.current = renderer;
    renderer.setTheme(stateRef.current.theme);

    let frame = 0;
    let disposed = false;
    let isVisible = true;
    let isTabVisible = !document.hidden;
    let introPending = Boolean(window.__portfolioIntroActive && !window.__portfolioIntroComplete);
    let elapsed = 0;
    let lastNow = performance.now();

    const syncBounds = () => {
      const bounds = container.getBoundingClientRect();
      rectCache.current = {
        left: bounds.left,
        top: bounds.top,
        width: bounds.width,
        height: bounds.height,
        dirty: false,
      };
      const dpr = Math.min(window.devicePixelRatio || 1, stateRef.current.dprCap);
      renderer.resize(bounds.width, bounds.height, dpr);
    };

    const drawFrame = (now) => {
      frame = 0;
      if (disposed) return;

      const { staticMotion: isStatic, particleSize: size, activeCore: core, activeDust: dust } = stateRef.current;
      const dt = Math.min(Math.max((now - lastNow) / 1000, 0), 0.05);
      lastNow = now;

      if (!isStatic && !introPending) {
        elapsed += dt;
      }

      const p = pointer.current;
      const targetInfluence = p.active && !isStatic ? 1 : 0;
      const influenceStep = 1 - Math.exp(-10 * dt);
      const pointerStep = 1 - Math.exp(-20 * dt);
      p.influence += (targetInfluence - p.influence) * influenceStep;
      p.x += (p.targetX - p.x) * pointerStep;
      p.y += (p.targetY - p.y) * pointerStep;

      renderer.render({
        elapsed: isStatic ? 0 : elapsed,
        staticMotion: isStatic,
        pointerX: p.x,
        pointerY: p.y,
        pointerInfluence: isStatic ? 0 : p.influence,
        particleSize: size,
        activeCore: core,
        activeDust: dust,
      });

      if (!isStatic && !introPending && isVisible && isTabVisible) {
        frame = requestAnimationFrame(drawFrame);
      }
    };

    const scheduleFrame = () => {
      if (disposed || frame) return;
      frame = requestAnimationFrame(drawFrame);
    };

    const evaluateLoop = () => {
      if (disposed) return;
      if (stateRef.current.staticMotion || introPending || !isVisible || !isTabVisible) {
        if (frame) {
          cancelAnimationFrame(frame);
          frame = 0;
        }
        return;
      }
      lastNow = performance.now();
      scheduleFrame();
    };

    requestDrawRef.current = () => {
      if (stateRef.current.staticMotion) {
        scheduleFrame();
      } else {
        evaluateLoop();
      }
    };

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      evaluateLoop();
    };

    const onIntroComplete = () => {
      introPending = false;
      elapsed = 0;
      lastNow = performance.now();
      evaluateLoop();
    };

    const onScroll = () => {
      rectCache.current.dirty = true;
    };

    const onContextLost = (event) => {
      event.preventDefault();
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      setRendererMode('2d');
    };

    const resizeObserver = new ResizeObserver(() => {
      syncBounds();
      if (stateRef.current.staticMotion) scheduleFrame();
    });

    let intersectionObserver = null;
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0]?.isIntersecting ?? true;
          evaluateLoop();
        },
        { threshold: 0 },
      );
      intersectionObserver.observe(container);
    }

    syncBounds();
    resizeObserver.observe(container);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('scroll', onScroll, { passive: true });
    if (introPending) {
      window.addEventListener('portfolio-intro-complete', onIntroComplete, { once: true });
    }
    if (renderer.mode === 'webgl') {
      canvas.addEventListener('webglcontextlost', onContextLost);
    }

    if (stateRef.current.staticMotion) {
      drawFrame(performance.now());
    } else if (!introPending) {
      drawFrame(performance.now());
    }

    return () => {
      disposed = true;
      requestDrawRef.current = null;
      if (frame) cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('portfolio-intro-complete', onIntroComplete);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      renderer.destroy();
      rendererRef.current = null;
    };
  }, [data, rendererMode]);

  const handlePointer = (event) => {
    const cache = rectCache.current;
    if (cache.dirty || cache.width === 0) {
      const bounds = canvasRef.current?.getBoundingClientRect();
      if (!bounds) return;
      cache.left = bounds.left;
      cache.top = bounds.top;
      cache.width = bounds.width;
      cache.height = bounds.height;
      cache.dirty = false;
    }
    const localX = event.clientX - cache.left;
    const localY = event.clientY - cache.top;
    const p = pointer.current;
    if (!p.active && p.influence < 0.01) {
      p.x = localX;
      p.y = localY;
    }
    p.targetX = localX;
    p.targetY = localY;
    p.active = true;
  };

  return (
    <div
      ref={containerRef}
      className={`particle-portrait ${className}`.trim()}
      aria-hidden="true"
      onPointerMove={handlePointer}
      onPointerLeave={() => { pointer.current.active = false; }}
      onPointerCancel={() => { pointer.current.active = false; }}
    >
      <canvas key={rendererMode} ref={canvasRef} />
    </div>
  );
};

export default ParticlePortrait;
