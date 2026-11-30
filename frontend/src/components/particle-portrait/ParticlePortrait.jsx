import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { particleCounts, useParticleData } from './useParticleData';
import './particle-portrait.css';

const readParticleCount = () => (window.matchMedia('(max-width: 680px)').matches
  ? particleCounts.mobile
  : particleCounts.desktop);

const linearToSrgb = (value) => (value <= 0.0031308
  ? value * 12.92
  : 1.055 * (value ** (1 / 2.4)) - 0.055);

const ParticlePortrait = ({ className = '', particleCount, particleSize = 1.8 }) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const pointer = useRef({ x: -10, y: -10, active: false });
  const reducedMotion = useReducedMotion();
  const [responsiveCount, setResponsiveCount] = useState(readParticleCount);
  const count = particleCount ?? responsiveCount;
  const data = useParticleData(count);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 680px)');
    const updateCount = () => setResponsiveCount(media.matches ? particleCounts.mobile : particleCounts.desktop);
    media.addEventListener('change', updateCount);
    return () => media.removeEventListener('change', updateCount);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    const context = canvas?.getContext('2d', { alpha: true });
    if (!canvas || !container || !context || !data) return undefined;

    let frame = 0;
    let width = 0;
    let height = 0;
    let scale = 1;
    const start = performance.now();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    const resize = () => {
      const bounds = container.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      scale = Math.min(width / 1.2, height / 1.18);
    };

    const draw = (now) => {
      context.clearRect(0, 0, width, height);
      const elapsed = reducedMotion ? 0 : (now - start) / 1000;
      const originX = width * 0.5;
      const originY = height * 0.5;
      const mouse = pointer.current;
      context.globalCompositeOperation = 'lighter';
      for (let index = 0; index < data.count; index += 1) {
        const offset = index * 3;
        const seed = data.seeds[index];
        let x = data.positions[offset];
        let y = data.positions[offset + 1];
        if (!reducedMotion) {
          x += Math.cos(elapsed * 0.9 + seed * 8) * 0.0035;
          y += Math.sin(elapsed * 1.4 + seed * 9) * 0.005;
          if (data.dust[index] > 0.5) {
            x += Math.sin(elapsed * 0.55 + seed * 18) * 0.025;
            y += Math.cos(elapsed * 0.7 + seed * 13) * 0.028;
          }
        }
        let px = originX + x * scale;
        let py = originY - y * scale;
        if (mouse.active && !reducedMotion) {
          const dx = px - mouse.x;
          const dy = py - mouse.y;
          const distance = Math.hypot(dx, dy);
          const radius = Math.min(width, height) * 0.19;
          if (distance > 0 && distance < radius) {
            const force = (1 - distance / radius) * 22;
            px += (dx / distance) * force;
            py += (dy / distance) * force;
          }
        }
        const colorOffset = offset;
        const red = Math.round(Math.max(0, Math.min(255, linearToSrgb(data.colors[colorOffset]) * 255)));
        const green = Math.round(Math.max(0, Math.min(255, linearToSrgb(data.colors[colorOffset + 1]) * 255)));
        const blue = Math.round(Math.max(0, Math.min(255, linearToSrgb(data.colors[colorOffset + 2]) * 255)));
        const dust = data.dust[index] > 0.5;
        const twinkle = reducedMotion ? 1 : 0.88 + Math.sin(elapsed * 2 + seed * 24) * 0.12;
        const brightness = (red * 0.2126 + green * 0.7152 + blue * 0.0722) / 255;
        const size = (dust ? particleSize * 0.68 : particleSize * (0.78 + brightness * 0.62)) * twinkle;
        const alpha = (dust ? 0.56 : 0.76 + brightness * 0.24) * twinkle;
        context.fillStyle = `rgba(${red},${green},${blue},${alpha})`;
        context.beginPath();
        context.arc(px, py, size, 0, Math.PI * 2);
        context.fill();
      }
      context.globalCompositeOperation = 'source-over';
      if (!reducedMotion) frame = requestAnimationFrame(draw);
    };

    resize();
    const observer = new ResizeObserver(() => {
      resize();
      if (reducedMotion) draw(performance.now());
    });
    observer.observe(container);
    draw(start);
    if (!reducedMotion) frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [data, particleSize, reducedMotion]);

  const handlePointer = (event) => {
    const bounds = canvasRef.current?.getBoundingClientRect();
    if (!bounds) return;
    pointer.current = {
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top,
      active: true,
    };
  };

  return (
    <div
      ref={containerRef}
      className={`particle-portrait ${className}`.trim()}
      aria-hidden="true"
      onPointerMove={handlePointer}
      onPointerLeave={() => { pointer.current.active = false; }}
    >
      <canvas ref={canvasRef} />
    </div>
  );
};

export default ParticlePortrait;
