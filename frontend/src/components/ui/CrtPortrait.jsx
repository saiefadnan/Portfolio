import { useEffect, useRef, useState } from 'react';
import { getActiveCoreTheme } from '../../data/themes';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import './CrtPortrait.css';

const VERTEX_SHADER = `
  attribute vec2 aPosition;
  varying vec2 vUv;

  void main() {
    vUv = aPosition * 0.5 + 0.5;
    vUv.y = 1.0 - vUv.y;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;

  uniform sampler2D uTex;
  uniform float uTime;
  uniform float uStatic;
  uniform vec2 uResolution;
  uniform vec2 uImageSize;
  uniform vec2 uTilt;
  uniform float uEnergy;
  uniform vec3 uAccent;

  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  vec2 toCoverUv(vec2 uv) {
    float canvasAspect = uResolution.x / max(1.0, uResolution.y);
    float imageAspect = uImageSize.x / max(1.0, uImageSize.y);
    vec2 scale = vec2(1.0);
    if (canvasAspect > imageAspect) {
      scale.y = imageAspect / canvasAspect;
    } else {
      scale.x = canvasAspect / imageAspect;
    }
    vec2 shifted = (uv - 0.5) * scale + vec2(0.5, 0.485);
    return shifted;
  }

  float sampleLuma(vec2 uv) {
    vec2 c = clamp(uv, 0.002, 0.998);
    vec3 rgb = texture2D(uTex, c).rgb;
    float edgeMask = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
    return dot(rgb, vec3(0.299, 0.587, 0.114)) * edgeMask;
  }

  void main() {
    vec2 baseUv = toCoverUv(vUv);

    // Subtle 3D perspective keystone warp from pointer tilt
    vec2 centered = baseUv - vec2(0.5, 0.44);
    float perspX = 1.0 + centered.x * uTilt.x * 0.22;
    float perspY = 1.0 - centered.y * uTilt.y * 0.18;
    vec2 warpedUv = vec2(centered.x / max(0.78, perspX), centered.y / max(0.78, perspY)) + vec2(0.5, 0.44);

    // Pseudo-3D relief depth map (head oval + facial feature brightness)
    float headDist = length((warpedUv - vec2(0.5, 0.41)) / vec2(0.24, 0.31));
    float torsoDist = length((warpedUv - vec2(0.5, 0.84)) / vec2(0.46, 0.34));
    float silDepth = max(smoothstep(1.25, 0.05, headDist), smoothstep(1.15, 0.1, torsoDist) * 0.65);

    float lCenter = sampleLuma(warpedUv);
    float lBlur = (
      lCenter
      + sampleLuma(warpedUv + vec2(0.012, 0.0))
      + sampleLuma(warpedUv - vec2(0.012, 0.0))
      + sampleLuma(warpedUv + vec2(0.0, 0.014))
      + sampleLuma(warpedUv - vec2(0.0, 0.014))
    ) * 0.2;
    float fgMask = smoothstep(0.012, 0.065, lBlur);
    float depth = silDepth * (0.62 + 0.38 * lBlur) * fgMask;

    // 3D parallax offset driven by cursor tilt
    vec2 parallaxUv = warpedUv - uTilt * depth * 0.048;

    // Micro horizontal CRT tear jitter on cursor velocity + subtle periodic signal shimmer
    float activeTime = uTime * (1.0 - uStatic);
    float bandNoise = sin(vUv.y * 54.0 + activeTime * 11.5) * sin(vUv.y * 19.0 - activeTime * 6.3);
    float glitchBurst = smoothstep(0.75, 1.0, sin(activeTime * 1.9) * 0.5 + 0.5) * 0.0022;
    float jitter = bandNoise * (uEnergy * 0.0045 + glitchBurst) * (1.0 - uStatic);
    vec2 crtUv = parallaxUv + vec2(jitter, 0.0);

    // Chromatic aberration RGB split (cyan/green left vs magenta/red right matching Axevia CRT)
    float chroma = (0.0052 + uEnergy * 0.0085 + abs(uTilt.x) * 0.0045 + glitchBurst * 2.2) * (0.45 + 0.55 * silDepth);
    float r = sampleLuma(crtUv + vec2(chroma, 0.0008));
    float g = sampleLuma(crtUv + vec2(-chroma * 0.35, -0.0006));
    float b = sampleLuma(crtUv - vec2(chroma, 0.0012));

    // Subtle 3D relief directional key light following cursor rotation
    float gx = sampleLuma(crtUv + vec2(0.006, 0.0)) - sampleLuma(crtUv - vec2(0.006, 0.0));
    float gy = sampleLuma(crtUv + vec2(0.0, 0.006)) - sampleLuma(crtUv - vec2(0.0, 0.006));
    vec3 normal = normalize(vec3(-gx * 3.2, gy * 3.2, 1.0));
    vec3 lightDir = normalize(vec3(uTilt.x * 1.45 + 0.14, -uTilt.y * 1.15 + 0.24, 0.92));
    float keyLight = clamp(dot(normal, lightDir), 0.25, 1.25);

    // Contrast sculpture keeping grayscale crisp while preserving cyan/green/magenta edge fringing
    vec3 rgb = vec3(r, g, b);
    rgb = pow(clamp(rgb * 1.06, 0.0, 1.0), vec3(0.92));
    rgb *= mix(0.84, 1.16, keyLight) * mix(0.9, 1.0, fgMask);

    // Subtle theme phosphor tint on midtones without washing out RGB fringing
    float mono = dot(rgb, vec3(0.299, 0.587, 0.114));
    rgb = mix(rgb, mix(rgb, uAccent * mono * 1.25, 0.16), 0.75);

    // Crisp horizontal CRT scanlines + travelling beam shimmer
    float scanPhase = vUv.y * 320.0 * 3.14159 - activeTime * 3.4;
    float scanline = 0.77 + 0.23 * sin(scanPhase);
    float fineScan = 0.93 + 0.07 * sin(vUv.y * 640.0 * 3.14159);
    float beam = smoothstep(0.16, 0.0, abs(fract(vUv.y * 0.85 - activeTime * 0.17) - 0.5)) * 0.12 * fgMask;
    rgb = rgb * scanline * fineScan + beam * (vec3(0.78, 0.84, 0.88) + uAccent * 0.22);

    // Subtle analog CRT grain & lower-chest/edge vignette
    float grain = (hash(vUv * uResolution + activeTime * 27.0) - 0.5) * 0.045;
    float bottomFade = smoothstep(1.0, 0.72, vUv.y);
    float edgeVignette = smoothstep(0.98, 0.55, length((vUv - 0.5) * vec2(1.05, 0.82)));
    rgb = clamp((rgb + grain) * bottomFade * mix(0.65, 1.0, edgeVignette), 0.0, 1.0);

    gl_FragColor = vec4(rgb, 1.0);
  }
`;

function hexToRgb01(hex) {
  const clean = hex.replace('#', '');
  const value = parseInt(clean, 16);
  return [
    ((value >> 16) & 255) / 255,
    ((value >> 8) & 255) / 255,
    (value & 255) / 255,
  ];
}

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

const CrtPortrait = ({ src, alt, className = '' }) => {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const scheduleLoopRef = useRef(null);
  const stateRef = useRef({ staticMotion: false, accent: '#ff708c' });
  const pointerRef = useRef({
    targetTiltX: -0.35,
    targetTiltY: 0.08,
    tiltX: -0.35,
    tiltY: 0.08,
    energy: 0,
    lastClientX: 0,
    lastClientY: 0,
    hasPointer: false,
    lastMoveAt: 0,
  });

  const reducedMotion = useReducedMotion();
  const [motionEnabled, setMotionEnabled] = useState(() => document.documentElement.dataset.motion !== 'off');
  const [theme, setTheme] = useState(getActiveCoreTheme);
  const [fallback, setFallback] = useState(false);

  const staticMotion = reducedMotion || !motionEnabled;
  stateRef.current = { staticMotion, accent: theme?.light || '#ff708c' };

  useEffect(() => {
    const onMotion = (event) => setMotionEnabled(event.detail);
    const onTheme = (event) => { if (event.detail) setTheme(event.detail); };
    window.addEventListener('portfolio-motion-change', onMotion);
    window.addEventListener('portfolio-theme-change', onTheme);
    return () => {
      window.removeEventListener('portfolio-motion-change', onMotion);
      window.removeEventListener('portfolio-theme-change', onTheme);
    };
  }, []);

  useEffect(() => {
    scheduleLoopRef.current?.();
  }, [staticMotion, theme]);

  useEffect(() => {
    if (fallback) return undefined;
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return undefined;

    const contextOptions = {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    };
    const gl = canvas.getContext('webgl2', contextOptions) || canvas.getContext('webgl', contextOptions);
    if (!gl) {
      setFallback(true);
      return undefined;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      setFallback(true);
      return undefined;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setFallback(true);
      return undefined;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      setFallback(true);
      return undefined;
    }

    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));

    const uniforms = {
      tex: gl.getUniformLocation(program, 'uTex'),
      time: gl.getUniformLocation(program, 'uTime'),
      staticMode: gl.getUniformLocation(program, 'uStatic'),
      resolution: gl.getUniformLocation(program, 'uResolution'),
      imageSize: gl.getUniformLocation(program, 'uImageSize'),
      tilt: gl.getUniformLocation(program, 'uTilt'),
      energy: gl.getUniformLocation(program, 'uEnergy'),
      accent: gl.getUniformLocation(program, 'uAccent'),
    };

    let disposed = false;
    let texReady = false;
    let imageWidth = 1;
    let imageHeight = 1;
    let viewWidth = 1;
    let viewHeight = 1;
    let frame = 0;
    let isVisible = true;
    let isTabVisible = !document.hidden;
    let elapsed = 0;
    let lastNow = performance.now();
    const rect = { left: 0, top: 0, width: 1, height: 1, dirty: true };

    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      if (disposed) return;
      imageWidth = image.naturalWidth || 1;
      imageHeight = image.naturalHeight || 1;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      texReady = true;
      if (stateRef.current.staticMotion && !frame) {
        frame = requestAnimationFrame(drawFrame);
      }
    };
    image.src = src;

    const syncBounds = () => {
      const b = wrap.getBoundingClientRect();
      rect.left = b.left;
      rect.top = b.top;
      rect.width = Math.max(1, b.width);
      rect.height = Math.max(1, b.height);
      rect.dirty = false;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      viewWidth = Math.round(rect.width * dpr);
      viewHeight = Math.round(rect.height * dpr);
      if (canvas.width !== viewWidth || canvas.height !== viewHeight) {
        canvas.width = viewWidth;
        canvas.height = viewHeight;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const drawFrame = (now) => {
      frame = 0;
      if (disposed) return;

      const dt = Math.min(Math.max((now - lastNow) / 1000, 0), 0.05);
      lastNow = now;
      const { staticMotion: isStatic, accent } = stateRef.current;

      if (!isStatic) elapsed += dt;

      const p = pointerRef.current;
      const idleRecent = now - p.lastMoveAt < 2200;
      const autoTiltX = isStatic ? 0 : Math.sin(elapsed * 0.55) * 0.34;
      const autoTiltY = isStatic ? 0 : Math.cos(elapsed * 0.42) * 0.16;

      const goalX = isStatic ? 0 : (idleRecent && p.hasPointer ? p.targetTiltX : autoTiltX);
      const goalY = isStatic ? 0 : (idleRecent && p.hasPointer ? p.targetTiltY : autoTiltY);
      const ease = isStatic ? 1 : 1 - Math.exp(-4.2 * dt);
      p.tiltX += (goalX - p.tiltX) * ease;
      p.tiltY += (goalY - p.tiltY) * ease;
      p.energy = isStatic ? 0 : Math.max(0, p.energy - dt * 2.4);

      if (texReady) {
        const [ar, ag, ab] = hexToRgb01(accent);
        gl.useProgram(program);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(uniforms.tex, 0);
        gl.uniform1f(uniforms.time, elapsed);
        gl.uniform1f(uniforms.staticMode, isStatic ? 1 : 0);
        gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
        gl.uniform2f(uniforms.imageSize, imageWidth, imageHeight);
        gl.uniform2f(uniforms.tilt, p.tiltX, p.tiltY);
        gl.uniform1f(uniforms.energy, p.energy);
        gl.uniform3f(uniforms.accent, ar, ag, ab);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      if (!isStatic && isVisible && isTabVisible) {
        frame = requestAnimationFrame(drawFrame);
      }
    };

    const scheduleLoop = () => {
      if (disposed || frame) return;
      if (stateRef.current.staticMotion || !isVisible || !isTabVisible) {
        drawFrame(performance.now());
        return;
      }
      lastNow = performance.now();
      frame = requestAnimationFrame(drawFrame);
    };

    const onPointerMove = (event) => {
      if (stateRef.current.staticMotion) return;
      if (rect.dirty) syncBounds();
      const p = pointerRef.current;
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const nx = Math.max(-1.2, Math.min(1.2, (event.clientX - cx) / Math.max(220, rect.width * 0.9)));
      const ny = Math.max(-1.2, Math.min(1.2, (event.clientY - cy) / Math.max(220, rect.height * 0.9)));
      if (p.hasPointer) {
        const dist = Math.hypot(event.clientX - p.lastClientX, event.clientY - p.lastClientY);
        p.energy = Math.min(1.0, p.energy + Math.min(0.42, dist * 0.0085));
      }
      p.lastClientX = event.clientX;
      p.lastClientY = event.clientY;
      p.targetTiltX = nx * 0.72;
      p.targetTiltY = -ny * 0.48;
      p.hasPointer = true;
      p.lastMoveAt = performance.now();
    };

    const onVisibility = () => {
      isTabVisible = !document.hidden;
      scheduleLoop();
    };

    const onScroll = () => {
      rect.dirty = true;
    };

    const onContextLost = (event) => {
      event.preventDefault();
      if (frame) cancelAnimationFrame(frame);
      setFallback(true);
    };

    const ro = new ResizeObserver(() => {
      syncBounds();
      if (stateRef.current.staticMotion) drawFrame(performance.now());
    });
    ro.observe(wrap);

    let io = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0]?.isIntersecting ?? true;
          scheduleLoop();
        },
        { threshold: 0 },
      );
      io.observe(wrap);
    }

    syncBounds();
    scheduleLoopRef.current = scheduleLoop;
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    canvas.addEventListener('webglcontextlost', onContextLost);

    frame = requestAnimationFrame(drawFrame);

    return () => {
      disposed = true;
      scheduleLoopRef.current = null;
      if (frame) cancelAnimationFrame(frame);
      ro.disconnect();
      io?.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      gl.deleteTexture(tex);
      gl.deleteBuffer(vbo);
      gl.deleteProgram(program);
    };
  }, [src, fallback]);

  if (fallback) {
    return (
      <div ref={wrapRef} className={`crt-portrait crt-portrait--fallback ${className}`.trim()}>
        <img src={src} alt={alt} />
        <div className="crt-portrait__scanlines" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div ref={wrapRef} className={`crt-portrait ${className}`.trim()}>
      <canvas ref={canvasRef} role="img" aria-label={alt} />
    </div>
  );
};

export default CrtPortrait;
