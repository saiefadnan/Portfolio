import { useEffect, useRef, useState } from 'react';
import { getActiveCoreTheme } from '../../data/themes';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { create2DRenderer, createWebGLRenderer } from './particleRenderer';
import { particleCounts, useParticleData } from './useParticleData';
import './particle-portrait.css';

const TIER_SCALE = { high: 1, med: 0.7, saver: 0.4 };
const TIER_DPR_CAP = { high: 1.75, med: 1.5, saver: 1.25 };

const readIsMobile = () => window.matchMedia('(max-width: 680px)').matches;

function stepParticleRange(startIdx, count, params) {
  const {
    positions,
    seeds,
    disp,
    vel,
    dt,
    elapsed,
    hasBrush,
    segX0,
    segY0,
    segX1,
    segY1,
    mvx,
    mvy,
    speed,
    brushR,
  } = params;

  const minX = (segX0 < segX1 ? segX0 : segX1) - brushR;
  const maxX = (segX0 > segX1 ? segX0 : segX1) + brushR;
  const minY = (segY0 < segY1 ? segY0 : segY1) - brushR;
  const maxY = (segY0 > segY1 ? segY0 : segY1) + brushR;
  const segDx = segX1 - segX0;
  const segDy = segY1 - segY0;
  const segLenSq = segDx * segDx + segDy * segDy;
  const brushRSq = brushR * brushR;
  const brushStrength = hasBrush ? (speed > 0.015 ? 1.0 : 0.03) : 0;

  let anyActive = false;
  const dtClamp = dt > 0.04 ? 0.04 : dt;

  for (let i = 0; i < count; i += 1) {
    const idx = startIdx + i;
    const pOff = idx * 3;
    const dOff = idx * 4;

    const hx = positions[pOff];
    const hy = positions[pOff + 1];

    let dx = disp[dOff];
    let dy = disp[dOff + 1];
    let dz = disp[dOff + 2];
    let vx = vel[pOff];
    let vy = vel[pOff + 1];
    let vz = vel[pOff + 2];

    const px = hx + dx * 0.35;
    const py = hy + dy * 0.35;
    const inBrushBox = hasBrush && px >= minX && px <= maxX && py >= minY && py <= maxY;

    if (!inBrushBox && dx === 0 && dy === 0 && dz === 0 && vx === 0 && vy === 0 && vz === 0) {
      if (disp[dOff + 3] !== 0) disp[dOff + 3] = 0;
      continue;
    }

    const seed = seeds[idx];

    if (inBrushBox && brushStrength > 0) {
      let cx = segX1;
      let cy = segY1;
      if (segLenSq > 0.000001) {
        let t = ((px - segX0) * segDx + (py - segY0) * segDy) / segLenSq;
        if (t < 0) t = 0;
        else if (t > 1) t = 1;
        cx = segX0 + segDx * t;
        cy = segY0 + segDy * t;
      }
      const rx = px - cx;
      const ry = py - cy;
      const distSq = rx * rx + ry * ry;

      // Per-particle jittered brush boundary breaks up hard geometric rings into an organic scatter cloud
      const effR = brushR * (0.48 + seed * 0.72);
      if (distSq < brushRSq && distSq < effR * effR) {
        const dist = Math.sqrt(distSq);
        const fall = 1 - dist / effR;
        const angle = seed * 37.6991 + elapsed * 2.6;
        const hashB = ((idx * 2654435761) >>> 0) / 4294967295;
        let nx;
        let ny;
        if (dist > 0.0005) {
          nx = rx / dist;
          ny = ry / dist;
        } else {
          nx = Math.cos(angle);
          ny = Math.sin(angle);
        }

        const massFactor = 0.35 + hashB * 1.45;
        const smoothFall = fall * fall;
        const radialImpulse = smoothFall * (0.85 + speed * 1.15) * brushStrength * massFactor;
        const wakeImpulse = fall * (0.95 + hashB * 1.25) * brushStrength;
        const swirlImpulse = fall * (0.9 + speed * 1.25) * brushStrength * massFactor;

        vx += (nx * radialImpulse + mvx * wakeImpulse + Math.cos(angle) * swirlImpulse) * dtClamp * 12;
        vy += (ny * radialImpulse + mvy * wakeImpulse + Math.sin(angle) * swirlImpulse) * dtClamp * 12;
        vz += fall * (0.65 + speed * 1.2) * brushStrength * (0.35 + seed * 1.1) * dtClamp * 12;
      }
    }

    // Damped spring return toward home portrait pixel
    const springK = 15.0 + (1 - seed) * 16.0;
    const damp = Math.exp(-(4.9 + (1 - seed) * 1.8) * dtClamp);

    vx = (vx - dx * springK * dtClamp) * damp;
    vy = (vy - dy * springK * dtClamp) * damp;
    vz = (vz - dz * (springK * 1.15) * dtClamp) * damp;

    const vSq = vx * vx + vy * vy + vz * vz;
    if (vSq > 4.0) {
      const inv = 2.0 / Math.sqrt(vSq);
      vx *= inv;
      vy *= inv;
      vz *= inv;
    }

    dx += vx * dtClamp;
    dy += vy * dtClamp;
    dz += vz * dtClamp;

    const dispMagSq = dx * dx + dy * dy + dz * dz;
    if (dispMagSq < 0.00000025 && vSq < 0.000004 && !inBrushBox) {
      disp[dOff] = 0;
      disp[dOff + 1] = 0;
      disp[dOff + 2] = 0;
      disp[dOff + 3] = 0;
      vel[pOff] = 0;
      vel[pOff + 1] = 0;
      vel[pOff + 2] = 0;
    } else {
      disp[dOff] = dx;
      disp[dOff + 1] = dy;
      disp[dOff + 2] = dz;
      const energy = Math.min(1.2, Math.sqrt(dispMagSq) * 3.4 + Math.sqrt(vSq) * 0.14);
      disp[dOff + 3] = energy;
      vel[pOff] = vx;
      vel[pOff + 1] = vy;
      vel[pOff + 2] = vz;
      anyActive = true;
    }
  }

  return anyActive;
}

const ParticlePortrait = ({ className = '', particleCount, particleSize = 1.95 }) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const rendererRef = useRef(null);
  const simRef = useRef(null);
  const pointer = useRef({
    targetX: 0,
    targetY: 0,
    curWx: 0,
    curWy: 0,
    prevWx: 0,
    prevWy: 0,
    hasWorld: false,
    hasPrevFrameWorld: false,
    lastMoveAt: 0,
    active: false,
    tiltX: 0,
    tiltY: 0,
  });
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
    if (rectCache.current.width > 0) {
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

    if (!simRef.current || simRef.current.count !== data.count) {
      simRef.current = {
        count: data.count,
        disp: new Float32Array(data.count * 4),
        vel: new Float32Array(data.count * 3),
      };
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
      const bounds = rectCache.current;
      const width = Math.max(1, bounds.width);
      const height = Math.max(1, bounds.height);

      // Smooth 3D head tilt toward cursor
      const normX = p.active && !isStatic ? Math.max(-0.25, Math.min(1.25, p.targetX / width)) - 0.5 : 0;
      const normY = p.active && !isStatic ? Math.max(-0.25, Math.min(1.25, p.targetY / height)) - 0.5 : 0;
      const targetTiltX = normX * 0.24;
      const targetTiltY = -normY * 0.16;
      const tiltLerp = isStatic ? 1 : 1 - Math.exp(-5.5 * dt);
      p.tiltX += (targetTiltX - p.tiltX) * tiltLerp;
      p.tiltY += (targetTiltY - p.tiltY) * tiltLerp;

      const sim = simRef.current;
      let dispActive = false;

      if (isStatic || !dt) {
        if (isStatic && sim) {
          sim.disp.fill(0);
          sim.vel.fill(0);
        }
      } else if (sim) {
        const hasBrush = p.active && p.hasWorld;
        const segX1 = p.curWx;
        const segY1 = p.curWy;
        const segX0 = p.hasPrevFrameWorld ? p.prevWx : segX1;
        const segY0 = p.hasPrevFrameWorld ? p.prevWy : segY1;
        const dx = segX1 - segX0;
        const dy = segY1 - segY0;
        const segDist = Math.hypot(dx, dy);
        const speed = Math.min(1.5, (segDist / Math.max(dt, 0.008)) * 0.36);
        const recentlyMoved = now - p.lastMoveAt < 95;
        const mvx = recentlyMoved && segDist > 0.0001 ? (dx / segDist) * speed : 0;
        const mvy = recentlyMoved && segDist > 0.0001 ? (dy / segDist) * speed : 0;
        const brushR = recentlyMoved ? Math.min(0.22, 0.14 + speed * 0.045) : 0.1;

        const coreActive = stepParticleRange(0, core, {
          positions: data.positions,
          seeds: data.seeds,
          disp: sim.disp,
          vel: sim.vel,
          dt,
          elapsed,
          hasBrush,
          segX0,
          segY0,
          segX1,
          segY1,
          mvx,
          mvy,
          speed: recentlyMoved ? speed : 0,
          brushR,
        });
        const dustActive = stepParticleRange(data.coreCount, dust, {
          positions: data.positions,
          seeds: data.seeds,
          disp: sim.disp,
          vel: sim.vel,
          dt,
          elapsed,
          hasBrush,
          segX0,
          segY0,
          segX1,
          segY1,
          mvx,
          mvy,
          speed: recentlyMoved ? speed : 0,
          brushR,
        });
        dispActive = coreActive || dustActive;

        if (hasBrush) {
          p.prevWx = segX1;
          p.prevWy = segY1;
          p.hasPrevFrameWorld = true;
        } else {
          p.hasPrevFrameWorld = false;
        }
      }

      renderer.render({
        elapsed: isStatic ? 0 : elapsed,
        staticMotion: isStatic,
        tiltX: isStatic ? 0 : p.tiltX,
        tiltY: isStatic ? 0 : p.tiltY,
        disp: sim?.disp,
        dispActive,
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

    const updatePointerFromClient = (clientX, clientY, target) => {
      if (!isVisible || stateRef.current.staticMotion) return;
      if (target instanceof Element && target.closest('.theme-settings-panel, .theme-settings-trigger, .site-nav, .site-nav__panel')) {
        pointer.current.active = false;
        pointer.current.hasPrevFrameWorld = false;
        return;
      }
      const cache = rectCache.current;
      if (cache.dirty || cache.width === 0) {
        const bounds = container.getBoundingClientRect();
        cache.left = bounds.left;
        cache.top = bounds.top;
        cache.width = bounds.width;
        cache.height = bounds.height;
        cache.dirty = false;
      }
      if (cache.width <= 0 || cache.height <= 0) return;

      const localX = clientX - cache.left;
      const localY = clientY - cache.top;
      if (localY < -40 || localY > cache.height + 40 || localX < -30 || localX > cache.width + 30) {
        pointer.current.active = false;
        pointer.current.hasPrevFrameWorld = false;
        return;
      }

      const scale = Math.max(1, Math.min(cache.width / 1.2, cache.height / 1.18));
      const p = pointer.current;
      p.targetX = localX;
      p.targetY = localY;
      p.curWx = (localX - cache.width * 0.5) / scale;
      p.curWy = -(localY - cache.height * 0.5) / scale;
      p.hasWorld = true;
      p.active = true;
      p.lastMoveAt = performance.now();
    };

    const onWindowPointerMove = (event) => updatePointerFromClient(event.clientX, event.clientY, event.target);
    const onWindowPointerLeave = () => {
      pointer.current.active = false;
      pointer.current.hasPrevFrameWorld = false;
    };

    syncBounds();
    resizeObserver.observe(container);
    document.addEventListener('visibilitychange', onVisibilityChange);
    document.addEventListener('pointerleave', onWindowPointerLeave);
    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
    window.addEventListener('blur', onWindowPointerLeave);
    window.addEventListener('scroll', onScroll, { passive: true });
    if (introPending) {
      window.addEventListener('portfolio-intro-complete', onIntroComplete, { once: true });
    }
    if (renderer.mode === 'webgl') {
      canvas.addEventListener('webglcontextlost', onContextLost);
    }

    if (stateRef.current.staticMotion || !introPending) {
      drawFrame(performance.now());
    }

    return () => {
      disposed = true;
      requestDrawRef.current = null;
      if (frame) cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      document.removeEventListener('pointerleave', onWindowPointerLeave);
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('blur', onWindowPointerLeave);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('portfolio-intro-complete', onIntroComplete);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      renderer.destroy();
      rendererRef.current = null;
    };
  }, [data, rendererMode]);

  return (
    <div
      ref={containerRef}
      className={`particle-portrait ${className}`.trim()}
      aria-hidden="true"
    >
      <canvas key={rendererMode} ref={canvasRef} />
    </div>
  );
};

export default ParticlePortrait;
