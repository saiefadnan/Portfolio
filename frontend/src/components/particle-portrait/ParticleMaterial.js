export const particleVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uReducedMotion;
  uniform vec2 uPointer;
  uniform float uPointerActive;
  uniform float uInfluenceRadius;
  uniform float uInteractionStrength;
  uniform float uPointSize;

  attribute vec3 aColor;
  attribute float aSeed;
  attribute float aDust;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vDust;

  void main() {
    float time = uTime * (1.0 - uReducedMotion);
    vec3 transformed = position;

    float breath = sin(time * 0.75) * 0.008;
    float organic = sin(time * 1.4 + aSeed * 9.0) * 0.004;
    transformed.y += breath * (0.7 + abs(position.y) * 0.3) + organic * (1.0 - aDust * 0.25);
    transformed.x += cos(time * 0.9 + aSeed * 8.0) * 0.0035;
    transformed.z += sin(time * 1.1 + aSeed * 11.0) * 0.009;

    if (aDust > 0.5) {
      transformed.x += sin(time * 0.55 + aSeed * 18.0) * 0.025;
      transformed.y += cos(time * 0.7 + aSeed * 13.0) * 0.028;
    }

    vec2 toParticle = transformed.xy - uPointer;
    float distanceToPointer = length(toParticle);
    float influence = (1.0 - smoothstep(uInfluenceRadius * 0.25, uInfluenceRadius, distanceToPointer)) * uPointerActive;
    vec2 direction = toParticle / max(distanceToPointer, 0.0001);
    transformed.xy += direction * influence * uInteractionStrength;

    vec4 viewPosition = modelViewMatrix * vec4(transformed, 1.0);
    gl_Position = projectionMatrix * viewPosition;
    float depthScale = clamp(1.0 + transformed.z * 1.5, 0.78, 1.22);
    float twinkle = 0.9 + 0.1 * sin(time * 2.0 + aSeed * 24.0);
    gl_PointSize = uPointSize * depthScale * twinkle * (aDust > 0.5 ? 0.72 : 1.0);

    vColor = aColor;
    float brightness = dot(aColor, vec3(0.2126, 0.7152, 0.0722));
    vAlpha = mix(0.34, 0.98, clamp(brightness * 1.6, 0.0, 1.0));
    if (aDust > 0.5) vAlpha *= 0.52;
    vDust = aDust;
  }
`;

export const particleFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vDust;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float radius = length(centered);
    if (radius > 0.5) discard;

    float core = 1.0 - smoothstep(0.02, 0.32, radius);
    float halo = exp(-radius * 8.0) * 0.32;
    float alpha = (core + halo) * vAlpha;
    vec3 glowColor = mix(vColor * 0.72, vec3(1.0, 0.38, 0.58), core * 0.36);
    gl_FragColor = vec4(glowColor, alpha);
  }
`;
