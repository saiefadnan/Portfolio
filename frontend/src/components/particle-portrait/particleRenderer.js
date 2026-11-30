const VERTEX_SHADER = `
  attribute vec3 aPosition;
  attribute float aSeed;
  attribute float aDust;
  attribute float aBrightness;
  attribute float aSizeMul;
  attribute float aShape;
  attribute vec4 aDisp;

  uniform float uElapsed;
  uniform float uStatic;
  uniform vec2 uViewport;
  uniform float uScale;
  uniform float uPixelRatio;
  uniform float uPointSize;
  uniform float uMaxPointSize;
  uniform vec2 uTilt;

  varying float vBrightness;
  varying float vAlpha;
  varying float vShape;
  varying float vEnergy;

  void main() {
    float reveal = mix(clamp((uElapsed - aSeed * 0.45) / 1.1, 0.0, 1.0), 1.0, uStatic);
    if (reveal <= 0.0) {
      gl_Position = vec4(2.0, 2.0, 0.0, 1.0);
      gl_PointSize = 0.0;
      vAlpha = 0.0;
      return;
    }

    float activeTime = uElapsed * (1.0 - uStatic);
    vec3 pos = aPosition * reveal;

    // Subtle organic ambient breath & dust float
    float breath = 1.0 + sin(activeTime * 0.75) * 0.004;
    if (uStatic < 0.5) {
      float driftAmp = mix(0.0014, 0.018, aDust);
      pos.x += cos(activeTime * 0.8 + aSeed * 11.0) * driftAmp;
      pos.y += sin(activeTime * 1.05 + aSeed * 13.0) * driftAmp;
      pos += aDisp.xyz;
    }

    float energy = clamp(aDisp.w, 0.0, 1.25);

    // True 3D volumetric head tilt driven by pointer position
    float cy = cos(uTilt.x);
    float sy = sin(uTilt.x);
    float cp = cos(uTilt.y);
    float sp = sin(uTilt.y);
    vec3 rot = vec3(pos.x * cy + pos.z * sy, pos.y, -pos.x * sy + pos.z * cy);
    rot = vec3(rot.x, rot.y * cp - rot.z * sp, rot.y * sp + rot.z * cp);

    // 3D perspective projection
    float camDist = 2.35;
    float persp = camDist / max(0.5, camDist - rot.z);
    vec2 proj = rot.xy * persp * breath;

    vec2 center = uViewport * 0.5;
    vec2 px = center + vec2(proj.x, -proj.y) * uScale;
    vec2 clip = vec2((px.x / uViewport.x) * 2.0 - 1.0, 1.0 - (px.y / uViewport.y) * 2.0);
    gl_Position = vec4(clip, 0.0, 1.0);

    float twinkle = mix(0.94 + 0.06 * sin(activeTime * 2.1 + aSeed * 24.0), 1.0, uStatic);
    float shapeBoost = aShape > 1.5 ? 1.14 : 1.0;
    float energyScale = 1.0 + energy * (0.28 + aSeed * 0.55);
    float baseMult = mix(1.42, 1.65, aDust);
    float diameter = uPointSize * aSizeMul * shapeBoost * persp * twinkle * energyScale * baseMult;
    gl_PointSize = min(diameter * uPixelRatio, uMaxPointSize);

    vBrightness = aBrightness;
    vShape = aShape;
    vEnergy = energy;
    float baseAlpha = aDust > 0.5 ? 0.36 : (0.58 + aBrightness * 0.42);
    vAlpha = clamp((baseAlpha + energy * 0.25) * twinkle * reveal, 0.0, 1.0);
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
  varying float vShape;
  varying float vEnergy;

  void main() {
    if (vAlpha <= 0.002) discard;
    vec2 p = gl_PointCoord - vec2(0.5);
    float mask = 0.0;

    if (vShape < 0.5) {
      float d = length(p) * 2.0;
      if (d > 1.0) discard;
      mask = 1.0 - smoothstep(0.76, 1.0, d);
    } else if (vShape < 1.5) {
      float d = max(abs(p.x), abs(p.y)) * 2.0;
      if (d > 0.96) discard;
      mask = 1.0 - smoothstep(0.84, 0.96, d);
    } else {
      float d = (abs(p.x) + abs(p.y)) * 1.42;
      if (d > 1.0) discard;
      mask = 1.0 - smoothstep(0.76, 1.0, d);
    }

    float b = clamp(vBrightness + vEnergy * 0.16, 0.0, 1.0);
    vec3 color;
    if (b < 0.25) {
      color = mix(uColorDim * 0.22, uColorDim * 0.95, b / 0.25);
    } else if (b < 0.6) {
      color = mix(uColorDim * 0.95, uColorAccent, (b - 0.25) / 0.35);
    } else {
      color = mix(uColorAccent, uColorLight, (b - 0.6) / 0.4);
    }

    color = mix(color, uColorLight, clamp(vEnergy * mix(0.28, 0.45, uWhiteMix), 0.0, 0.65));

    float alpha = mask * vAlpha;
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
  const dispVbo = gl.createBuffer();
  if (!vbo || !dispVbo) {
    if (vbo) gl.deleteBuffer(vbo);
    if (dispVbo) gl.deleteBuffer(dispVbo);
    gl.deleteProgram(program);
    return null;
  }

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, data.interleaved, gl.STATIC_DRAW);

  const stride = 8 * 4;
  const attrs = [
    ['aPosition', 3, 0],
    ['aSeed', 1, 3 * 4],
    ['aDust', 1, 4 * 4],
    ['aBrightness', 1, 5 * 4],
    ['aSizeMul', 1, 6 * 4],
    ['aShape', 1, 7 * 4],
  ];
  for (const [name, size, offset] of attrs) {
    const loc = gl.getAttribLocation(program, name);
    if (loc !== -1) {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, offset);
    }
  }

  gl.bindBuffer(gl.ARRAY_BUFFER, dispVbo);
  gl.bufferData(gl.ARRAY_BUFFER, data.count * 4 * 4, gl.DYNAMIC_DRAW);
  const dispLoc = gl.getAttribLocation(program, 'aDisp');
  if (dispLoc !== -1) {
    gl.enableVertexAttribArray(dispLoc);
    gl.vertexAttribPointer(dispLoc, 4, gl.FLOAT, false, 0, 0);
  }

  const uniforms = {
    elapsed: gl.getUniformLocation(program, 'uElapsed'),
    staticMode: gl.getUniformLocation(program, 'uStatic'),
    viewport: gl.getUniformLocation(program, 'uViewport'),
    scale: gl.getUniformLocation(program, 'uScale'),
    pixelRatio: gl.getUniformLocation(program, 'uPixelRatio'),
    pointSize: gl.getUniformLocation(program, 'uPointSize'),
    maxPointSize: gl.getUniformLocation(program, 'uMaxPointSize'),
    tilt: gl.getUniformLocation(program, 'uTilt'),
    colorDim: gl.getUniformLocation(program, 'uColorDim'),
    colorAccent: gl.getUniformLocation(program, 'uColorAccent'),
    colorLight: gl.getUniformLocation(program, 'uColorLight'),
    whiteMix: gl.getUniformLocation(program, 'uWhiteMix'),
  };

  const pointRange = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE);
  const maxPointSize = Array.isArray(pointRange) || pointRange?.length >= 2 ? pointRange[1] : 64;

  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  let viewWidth = 1;
  let viewHeight = 1;
  let pixelRatio = 1;
  let scale = 1;
  let dispDirty = true;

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

  const render = ({ elapsed, staticMotion, tiltX, tiltY, disp, dispActive, particleSize, activeCore, activeDust }) => {
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);

    if (disp && (dispActive || dispDirty)) {
      gl.bindBuffer(gl.ARRAY_BUFFER, dispVbo);
      if (activeCore > 0) {
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, disp.subarray(0, activeCore * 4));
      }
      if (activeDust > 0) {
        const dustStart = data.coreCount * 4;
        gl.bufferSubData(gl.ARRAY_BUFFER, dustStart * 4, disp.subarray(dustStart, dustStart + activeDust * 4));
      }
      dispDirty = dispActive;
    }

    gl.uniform1f(uniforms.elapsed, elapsed);
    gl.uniform1f(uniforms.staticMode, staticMotion ? 1 : 0);
    gl.uniform2f(uniforms.viewport, viewWidth, viewHeight);
    gl.uniform1f(uniforms.scale, scale);
    gl.uniform1f(uniforms.pixelRatio, pixelRatio);
    gl.uniform1f(uniforms.pointSize, particleSize);
    gl.uniform1f(uniforms.maxPointSize, maxPointSize);
    gl.uniform2f(uniforms.tilt, tiltX, tiltY);

    if (activeCore > 0) gl.drawArrays(gl.POINTS, 0, activeCore);
    if (activeDust > 0) gl.drawArrays(gl.POINTS, data.coreCount, activeDust);
  };

  const destroy = () => {
    gl.deleteBuffer(vbo);
    gl.deleteBuffer(dispVbo);
    gl.deleteProgram(program);
  };

  return { mode: 'webgl', setTheme, resize, render, destroy };
}

function createPaletteColors(theme) {
  const isWhite = theme.id === 'white';
  const baseHue = theme.id === 'red' ? 350 : theme.hue;
  const baseLightness = isWhite ? 46 : theme.id === 'violet' ? 54 : 38;
  const saturation = isWhite ? 14 : 100;
  return Array.from({ length: 8 }, (_, index) => {
    const hue = (baseHue - index * 2 + 360) % 360;
    const lightness = Math.min(92, baseLightness + index * 5 - 12);
    return `hsl(${hue},${saturation}%,${lightness}%)`;
  });
}

export function create2DRenderer(canvas, data) {
  const context = canvas.getContext('2d', { alpha: true });
  if (!context) return null;

  let palette = [];
  let viewWidth = 1;
  let viewHeight = 1;
  let scale = 1;

  const setTheme = (theme) => {
    palette = createPaletteColors(theme);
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
    const { elapsed, staticMotion, originX, originY, disp, particleSize } = params;

    for (let i = 0; i < count; i += 1) {
      const index = startIdx + i;
      const offset = index * 3;
      const seed = data.seeds[index];
      const reveal = staticMotion ? 1 : Math.max(0, Math.min(1, (elapsed - seed * 0.45) / 1.1));
      if (reveal <= 0) continue;

      let wx = data.positions[offset] * reveal;
      let wy = data.positions[offset + 1] * reveal;
      if (disp && !staticMotion) {
        const dOff = index * 4;
        wx += disp[dOff];
        wy += disp[dOff + 1];
      }

      const px = originX + wx * scale;
      const py = originY - wy * scale;
      const brightness = data.brightness[index];
      const isDust = data.dust[index] > 0.5;
      const size = particleSize * data.sizes[index] * 0.78;
      const colorIdx = Math.min(palette.length - 1, Math.floor(brightness * palette.length));
      context.globalAlpha = (isDust ? 0.36 : 0.6 + brightness * 0.35) * reveal;
      context.fillStyle = palette[colorIdx];
      const shape = data.shapes[index];
      if (shape < 0.5) {
        context.beginPath();
        context.arc(px, py, size, 0, Math.PI * 2);
        context.fill();
      } else {
        context.fillRect(px - size, py - size, size * 2, size * 2);
      }
    }
  };

  const render = ({ elapsed, staticMotion, disp, particleSize, activeCore, activeDust }) => {
    context.clearRect(0, 0, viewWidth, viewHeight);
    const params = {
      elapsed,
      staticMotion,
      originX: viewWidth * 0.5,
      originY: viewHeight * 0.5,
      disp,
      particleSize,
    };
    drawRange(0, activeCore, params);
    drawRange(data.coreCount, activeDust, params);
    context.globalAlpha = 1;
  };

  return { mode: '2d', setTheme, resize, render, destroy: () => {} };
}
