const VERTEX_SHADER = `
  attribute vec3 aPosition;
  attribute float aSeed;
  attribute float aDust;
  attribute float aBrightness;

  uniform float uElapsed;
  uniform float uStatic;
  uniform vec2 uViewport;
  uniform float uScale;
  uniform float uPixelRatio;
  uniform float uPointSize;
  uniform float uMaxPointSize;
  uniform vec2 uPointer;
  uniform float uPointerInfluence;

  varying float vBrightness;
  varying float vAlpha;

  void main() {
    float reveal = mix(clamp((uElapsed - aSeed * 0.48) / 1.15, 0.0, 1.0), 1.0, uStatic);
    if (reveal <= 0.0) {
      gl_Position = vec4(2.0, 2.0, 0.0, 1.0);
      gl_PointSize = 0.0;
      vBrightness = 0.0;
      vAlpha = 0.0;
      return;
    }

    float activeTime = uElapsed * (1.0 - uStatic);
    float breath = 1.0 + sin(activeTime * 0.75) * 0.004;
    float depth = aPosition.z;

    vec2 pos = aPosition.xy * reveal;
    vec2 normPointer = (uPointer - uViewport * 0.5) / max(uViewport, vec2(1.0));
    pos.x += depth * normPointer.x * 0.065 * uPointerInfluence;
    pos.y -= depth * normPointer.y * 0.065 * uPointerInfluence;

    if (uStatic < 0.5) {
      pos.x += cos(activeTime * 0.85 + aSeed * 9.0) * 0.0022;
      pos.y += sin(activeTime * 1.15 + aSeed * 11.0) * 0.0028;
      if (aDust > 0.5) {
        pos.x += sin(activeTime * 0.55 + aSeed * 18.0) * 0.025;
        pos.y += cos(activeTime * 0.7 + aSeed * 13.0) * 0.028;
      }
    }

    vec2 center = uViewport * 0.5;
    vec2 px = center + vec2(pos.x, -pos.y) * (uScale * breath);

    if (uPointerInfluence > 0.004 && uStatic < 0.5) {
      vec2 delta = px - uPointer;
      float radius = min(uViewport.x, uViewport.y) * 0.19;
      float distSq = dot(delta, delta);
      if (distSq > 0.0001 && distSq < radius * radius) {
        float dist = sqrt(distSq);
        float force = (1.0 - dist / radius) * 24.0 * uPointerInfluence;
        px += (delta / dist) * force;
      }
    }

    vec2 clip = vec2((px.x / uViewport.x) * 2.0 - 1.0, 1.0 - (px.y / uViewport.y) * 2.0);
    gl_Position = vec4(clip, 0.0, 1.0);

    float depthScale = clamp(1.0 + depth * 1.1, 0.84, 1.18);
    float twinkle = mix(0.92 + 0.08 * sin(activeTime * 2.0 + aSeed * 24.0), 1.0, uStatic);
    float baseSize = aDust > 0.5 ? uPointSize * 0.68 : uPointSize * (0.78 + aBrightness * 0.62);
    float diameter = baseSize * twinkle * depthScale * 2.4;
    gl_PointSize = min(diameter * uPixelRatio, uMaxPointSize);

    vBrightness = aBrightness;
    float baseAlpha = aDust > 0.5 ? 0.48 : (0.62 + aBrightness * 0.38);
    vAlpha = baseAlpha * twinkle * reveal;
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;

  uniform vec3 uColorDim;
  uniform vec3 uColorAccent;
  uniform vec3 uColorLight;
  uniform float uWhiteMix;

  varying float vBrightness;
  varying float vAlpha;

  void main() {
    if (vAlpha <= 0.001) discard;
    vec2 centered = gl_PointCoord - vec2(0.5);
    float radius = length(centered) * 2.0;
    if (radius > 1.0) discard;

    float core = 1.0 - smoothstep(0.0, 0.46, radius);
    float halo = (1.0 - smoothstep(0.16, 1.0, radius)) * 0.62;
    float radialAlpha = clamp(core + halo, 0.0, 1.0);

    float b = clamp(vBrightness, 0.0, 1.0);
    vec3 baseColor = b < 0.52
      ? mix(uColorDim, uColorAccent, b / 0.52)
      : mix(uColorAccent, uColorLight, (b - 0.52) / 0.48);
    vec3 color = mix(baseColor, uColorLight, core * mix(0.28, 0.58, uWhiteMix) * smoothstep(0.12, 0.95, b));

    float alpha = radialAlpha * vAlpha;
    gl_FragColor = vec4(color * alpha, alpha);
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

export function createWebGLRenderer(canvas, data) {
  const contextOptions = {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: true,
    powerPreference: 'high-performance',
  };
  const gl = canvas.getContext('webgl2', contextOptions) || canvas.getContext('webgl', contextOptions);
  if (!gl) return null;

  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vertexShader || !fragmentShader) {
    if (vertexShader) gl.deleteShader(vertexShader);
    if (fragmentShader) gl.deleteShader(fragmentShader);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    return null;
  }
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const vbo = gl.createBuffer();
  if (!vbo) {
    gl.deleteProgram(program);
    return null;
  }

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, data.interleaved, gl.STATIC_DRAW);

  const stride = 6 * 4;
  const attrs = [
    ['aPosition', 3, 0],
    ['aSeed', 1, 3 * 4],
    ['aDust', 1, 4 * 4],
    ['aBrightness', 1, 5 * 4],
  ];
  for (const [name, size, offset] of attrs) {
    const loc = gl.getAttribLocation(program, name);
    if (loc !== -1) {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, offset);
    }
  }

  const uniforms = {
    elapsed: gl.getUniformLocation(program, 'uElapsed'),
    staticMode: gl.getUniformLocation(program, 'uStatic'),
    viewport: gl.getUniformLocation(program, 'uViewport'),
    scale: gl.getUniformLocation(program, 'uScale'),
    pixelRatio: gl.getUniformLocation(program, 'uPixelRatio'),
    pointSize: gl.getUniformLocation(program, 'uPointSize'),
    maxPointSize: gl.getUniformLocation(program, 'uMaxPointSize'),
    pointer: gl.getUniformLocation(program, 'uPointer'),
    pointerInfluence: gl.getUniformLocation(program, 'uPointerInfluence'),
    colorDim: gl.getUniformLocation(program, 'uColorDim'),
    colorAccent: gl.getUniformLocation(program, 'uColorAccent'),
    colorLight: gl.getUniformLocation(program, 'uColorLight'),
    whiteMix: gl.getUniformLocation(program, 'uWhiteMix'),
  };

  const pointRange = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE);
  const maxPointSize = Array.isArray(pointRange) || pointRange?.length >= 2 ? pointRange[1] : 64;

  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.clearColor(0, 0, 0, 0);

  let viewWidth = 1;
  let viewHeight = 1;
  let pixelRatio = 1;
  let scale = 1;

  const setTheme = (theme) => {
    gl.useProgram(program);
    const dim = hexToRgb01(theme.dim);
    const accent = hexToRgb01(theme.accent);
    const light = hexToRgb01(theme.light);
    gl.uniform3f(uniforms.colorDim, dim[0], dim[1], dim[2]);
    gl.uniform3f(uniforms.colorAccent, accent[0], accent[1], accent[2]);
    gl.uniform3f(uniforms.colorLight, light[0], light[1], light[2]);
    gl.uniform1f(uniforms.whiteMix, theme.id === 'white' ? 1 : 0);
  };

  const resize = (width, height, dpr) => {
    viewWidth = Math.max(1, width);
    viewHeight = Math.max(1, height);
    pixelRatio = dpr;
    scale = Math.min(viewWidth / 1.2, viewHeight / 1.18);
    const nextW = Math.round(viewWidth * pixelRatio);
    const nextH = Math.round(viewHeight * pixelRatio);
    if (canvas.width !== nextW || canvas.height !== nextH) {
      canvas.width = nextW;
      canvas.height = nextH;
      canvas.style.width = `${viewWidth}px`;
      canvas.style.height = `${viewHeight}px`;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  const render = ({ elapsed, staticMotion, pointerX, pointerY, pointerInfluence, particleSize, activeCore, activeDust }) => {
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);
    gl.uniform1f(uniforms.elapsed, elapsed);
    gl.uniform1f(uniforms.staticMode, staticMotion ? 1 : 0);
    gl.uniform2f(uniforms.viewport, viewWidth, viewHeight);
    gl.uniform1f(uniforms.scale, scale);
    gl.uniform1f(uniforms.pixelRatio, pixelRatio);
    gl.uniform1f(uniforms.pointSize, particleSize);
    gl.uniform1f(uniforms.maxPointSize, maxPointSize);
    gl.uniform2f(uniforms.pointer, pointerX, pointerY);
    gl.uniform1f(uniforms.pointerInfluence, pointerInfluence);

    if (activeCore > 0) gl.drawArrays(gl.POINTS, 0, activeCore);
    if (activeDust > 0) gl.drawArrays(gl.POINTS, data.coreCount, activeDust);
  };

  const destroy = () => {
    gl.deleteBuffer(vbo);
    gl.deleteProgram(program);
  };

  return { mode: 'webgl', setTheme, resize, render, destroy };
}

function createGlowSprites(theme) {
  const isWhite = theme.id === 'white';
  const baseHue = theme.id === 'red' ? 350 : theme.hue;
  const baseLightness = isWhite ? 46 : theme.id === 'violet' ? 54 : 38;
  const saturation = isWhite ? 14 : 100;
  return Array.from({ length: 8 }, (_, index) => {
    const sprite = document.createElement('canvas');
    sprite.width = 24;
    sprite.height = 24;
    const spriteContext = sprite.getContext('2d');
    const hue = (baseHue - index * 2 + 360) % 360;
    const lightness = baseLightness + index * 4;
    const glow = spriteContext.createRadialGradient(12, 12, 0, 12, 12, 12);
    glow.addColorStop(0, `hsla(${hue},${saturation}%,${Math.min(96, lightness + 32)}%,1)`);
    glow.addColorStop(0.22, `hsla(${hue},${saturation}%,${Math.min(94, lightness + 12)}%,.95)`);
    glow.addColorStop(0.62, `hsla(${hue},${saturation}%,${lightness}%,.58)`);
    glow.addColorStop(1, `hsla(${hue},${saturation}%,${lightness}%,0)`);
    spriteContext.fillStyle = glow;
    spriteContext.fillRect(0, 0, 24, 24);
    return sprite;
  });
}

export function create2DRenderer(canvas, data) {
  const context = canvas.getContext('2d', { alpha: true });
  if (!context) return null;

  let sprites = [];
  let viewWidth = 1;
  let viewHeight = 1;
  let scale = 1;

  const setTheme = (theme) => {
    sprites = createGlowSprites(theme);
  };

  const resize = (width, height, dpr) => {
    viewWidth = Math.max(1, width);
    viewHeight = Math.max(1, height);
    scale = Math.min(viewWidth / 1.2, viewHeight / 1.18);
    const nextW = Math.round(viewWidth * dpr);
    const nextH = Math.round(viewHeight * dpr);
    if (canvas.width !== nextW || canvas.height !== nextH) {
      canvas.width = nextW;
      canvas.height = nextH;
      canvas.style.width = `${viewWidth}px`;
      canvas.style.height = `${viewHeight}px`;
    }
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const drawRange = (startIdx, count, params) => {
    const { elapsed, staticMotion, originX, originY, pointerX, pointerY, pointerInfluence, particleSize, radius, radiusSq } = params;
    const normX = (pointerX - originX) / viewWidth;
    const normY = (pointerY - originY) / viewHeight;
    const twinkle = staticMotion ? 1 : 0.97 + Math.sin(elapsed * 2) * 0.03;

    for (let i = 0; i < count; i += 1) {
      const index = startIdx + i;
      const offset = index * 3;
      const seed = data.seeds[index];
      const reveal = staticMotion ? 1 : Math.max(0, Math.min(1, (elapsed - seed * 0.48) / 1.15));
      if (reveal <= 0) continue;

      const depth = data.positions[offset + 2];
      let x = data.positions[offset] * reveal;
      let y = data.positions[offset + 1] * reveal;
      x += depth * normX * 0.065 * pointerInfluence;
      y -= depth * normY * 0.065 * pointerInfluence;

      if (!staticMotion && data.dust[index] > 0.5) {
        x += Math.sin(elapsed * 0.55 + seed * 18) * 0.025;
        y += Math.cos(elapsed * 0.7 + seed * 13) * 0.028;
      }

      let px = originX + x * scale;
      let py = originY - y * scale;
      if (pointerInfluence > 0.005 && !staticMotion) {
        const dx = px - pointerX;
        const dy = py - pointerY;
        if (Math.abs(dx) < radius && Math.abs(dy) < radius) {
          const distSq = dx * dx + dy * dy;
          if (distSq > 0.0001 && distSq < radiusSq) {
            const distance = Math.sqrt(distSq);
            const force = (1 - distance / radius) * 24 * pointerInfluence;
            px += (dx / distance) * force;
            py += (dy / distance) * force;
          }
        }
      }

      const isDust = data.dust[index] > 0.5;
      const brightness = data.brightness[index];
      const size = (isDust ? particleSize * 0.68 : particleSize * (0.78 + brightness * 0.62)) * twinkle;
      const alpha = (isDust ? 0.5 : 0.72 + brightness * 0.28) * twinkle * reveal;
      const spriteIndex = Math.min(sprites.length - 1, Math.floor(brightness * sprites.length));
      context.globalAlpha = alpha;
      const diameter = size * 2.4;
      context.drawImage(sprites[spriteIndex], px - diameter * 0.5, py - diameter * 0.5, diameter, diameter);
    }
  };

  const render = ({ elapsed, staticMotion, pointerX, pointerY, pointerInfluence, particleSize, activeCore, activeDust }) => {
    context.clearRect(0, 0, viewWidth, viewHeight);
    const originX = viewWidth * 0.5;
    const originY = viewHeight * 0.5;
    const breath = staticMotion ? 1 : 1 + Math.sin(elapsed * 0.75) * 0.004;
    const radius = Math.min(viewWidth, viewHeight) * 0.19;
    const params = {
      elapsed,
      staticMotion,
      originX,
      originY,
      pointerX,
      pointerY,
      pointerInfluence,
      particleSize,
      radius,
      radiusSq: radius * radius,
    };

    context.save();
    context.translate(originX, originY);
    context.scale(breath, breath);
    context.translate(-originX, -originY);
    context.globalCompositeOperation = 'lighter';
    drawRange(0, activeCore, params);
    drawRange(data.coreCount, activeDust, params);
    context.restore();
    context.globalCompositeOperation = 'source-over';
    context.globalAlpha = 1;
  };

  return { mode: '2d', setTheme, resize, render, destroy: () => {} };
}
