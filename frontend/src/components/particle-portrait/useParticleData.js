import { useEffect, useState } from 'react';
import portraitUrl from '../../assets/portrait.png';

const DESKTOP_COUNT = 23500;
const MOBILE_COUNT = 9500;
const DUST_RATIO = 0.03;
const BLACK_THRESHOLD = 12;
const SAMPLE_DIM = 400;

let cachedPromise = null;

function clamp01(value) {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function chooseShape(brightness, isDust, r) {
  // High-contrast mix of crisp squares, solid dots, and subtle diamonds
  if (isDust) {
    if (r < 0.42) return 0;
    if (r < 0.86) return 1;
    return 2;
  }
  if (brightness > 0.55) {
    if (r < 0.42) return 0;
    if (r < 0.88) return 1;
    return 2;
  }
  if (r < 0.5) return 0;
  if (r < 0.9) return 1;
  return 2;
}

function chooseSizeMultiplier(brightness, edge, isDust, r) {
  if (isDust) {
    return 0.5 + r * 1.15;
  }
  if (edge > 0.22 && brightness < 0.48) {
    return 0.48 + r * 0.28;
  }
  const lumFactor = 0.5 + brightness * 0.72;
  const variance = r > 0.86 ? 1.25 + (r - 0.86) * 4.5 : 0.62 + r * 0.58;
  return lumFactor * variance;
}

function makeParticleData(image, maxCount) {
  const scale = Math.min(1, SAMPLE_DIM / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.max(4, Math.round(image.naturalWidth * scale));
  const height = Math.max(4, Math.round(image.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0, width, height);
  const { data } = context.getImageData(0, 0, width, height);

  const luma = new Float32Array(width * height);
  const alphaMask = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i += 1) {
    const off = i * 4;
    alphaMask[i] = data[off + 3];
    luma[i] = data[off] * 0.2126 + data[off + 1] * 0.7152 + data[off + 2] * 0.0722;
  }

  const gridBudget = Math.round(maxCount * 0.88);
  const edgeBudget = maxCount - gridBudget;

  const sampleX = new Float32Array(maxCount);
  const sampleY = new Float32Array(maxCount);
  const sampleLum = new Float32Array(maxCount);
  const sampleEdge = new Float32Array(maxCount);

  // 1. Luminance & local-contrast aware stratified sampling so eyes, eyebrows, glasses rims & mouth read as crisp negative space
  let gridCount = 0;
  let seenGrid = 0;
  for (let y = 2; y < height - 2; y += 2) {
    for (let x = 2; x < width - 2; x += 2) {
      const idx = y * width + x;
      if (alphaMask[idx] < 24) continue;
      const lum = luma[idx];
      if (lum < BLACK_THRESHOLD) continue;

      // 5x5 local neighborhood luminance comparison to preserve dark facial features (eyes, eyebrows, glasses, nostrils, lips)
      const localAvg = (
        luma[idx - 2] + luma[idx + 2]
        + luma[idx - width * 2] + luma[idx + width * 2]
        + luma[idx - width - 1] + luma[idx + width + 1]
      ) / 6;
      const localDiff = lum - localAvg;
      if (localDiff < -14 && lum < 125) continue;

      // Sculpted shoulder balance: keep hoodie shoulders subtly visible without overwhelming dark face shadows
      const yNorm = y / height;
      if (yNorm <= 0.62 && lum < 30 && localDiff < -4) continue;
      if (yNorm > 0.72 && lum < 22 && Math.random() > 0.72) continue;

      const gx = luma[idx + 1] - luma[idx - 1];
      const gy = luma[idx + width] - luma[idx - width];
      const edge = clamp01(Math.hypot(gx, gy) / 135);
      const jitter = (1 - edge * 0.82) * 0.55;
      const px = x + (Math.random() - 0.5) * jitter;
      const py = y + (Math.random() - 0.5) * jitter;

      seenGrid += 1;
      if (gridCount < gridBudget) {
        sampleX[gridCount] = px;
        sampleY[gridCount] = py;
        sampleLum[gridCount] = lum;
        sampleEdge[gridCount] = edge;
        gridCount += 1;
      } else {
        const rep = Math.floor(Math.random() * seenGrid);
        if (rep < gridBudget) {
          sampleX[rep] = px;
          sampleY[rep] = py;
          sampleLum[rep] = lum;
          sampleEdge[rep] = edge;
        }
      }
    }
  }

  // 2. Highlight/contour detail pass around bright facial features and glasses sheen
  let edgeCount = 0;
  let seenEdges = 0;
  for (let y = 2; y < height - 2; y += 1) {
    for (let x = 2; x < width - 2; x += 1) {
      const idx = y * width + x;
      if (alphaMask[idx] < 24) continue;
      const lum = luma[idx];
      if (lum < 35) continue;

      const gx = luma[idx + 1] - luma[idx - 1];
      const gy = luma[idx + width] - luma[idx - width];
      const edge = clamp01(Math.hypot(gx, gy) / 135);
      if (edge < 0.18) continue;

      seenEdges += 1;
      const slot = gridCount + edgeCount;
      if (edgeCount < edgeBudget) {
        sampleX[slot] = x + (Math.random() - 0.5) * 0.2;
        sampleY[slot] = y + (Math.random() - 0.5) * 0.2;
        sampleLum[slot] = lum;
        sampleEdge[slot] = edge;
        edgeCount += 1;
      } else {
        const rep = Math.floor(Math.random() * seenEdges);
        if (rep < edgeBudget) {
          const target = gridCount + rep;
          sampleX[target] = x + (Math.random() - 0.5) * 0.2;
          sampleY[target] = y + (Math.random() - 0.5) * 0.2;
          sampleLum[target] = lum;
          sampleEdge[target] = edge;
        }
      }
    }
  }

  const coreCount = gridCount + edgeCount;

  // Shuffle core samples so performance-tier slices remain uniformly crisp
  for (let i = coreCount - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    if (i !== j) {
      let t = sampleX[i]; sampleX[i] = sampleX[j]; sampleX[j] = t;
      t = sampleY[i]; sampleY[i] = sampleY[j]; sampleY[j] = t;
      t = sampleLum[i]; sampleLum[i] = sampleLum[j]; sampleLum[j] = t;
      t = sampleEdge[i]; sampleEdge[i] = sampleEdge[j]; sampleEdge[j] = t;
    }
  }

  const dustCount = coreCount > 0 ? Math.round(coreCount * DUST_RATIO) : 0;
  const total = coreCount + dustCount;

  const positions = new Float32Array(total * 3);
  const brightness = new Float32Array(total);
  const seeds = new Float32Array(total);
  const dust = new Float32Array(total);
  const sizes = new Float32Array(total);
  const shapes = new Float32Array(total);
  const interleaved = new Float32Array(total * 8);

  const portraitHeight = 1.12;
  const portraitWidth = portraitHeight * (width / height);

  for (let index = 0; index < coreCount; index += 1) {
    const point = index * 3;
    const x = (sampleX[index] / width - 0.5) * portraitWidth;
    const y = (0.5 - sampleY[index] / height) * portraitHeight;
    const normLum = clamp01((sampleLum[index] - BLACK_THRESHOLD) / 215);
    // Contrast curve: dark eyes/glasses/shadows drop low, lit facial planes pop brightly
    const bright = Math.pow(normLum, 1.18);
    const edge = sampleEdge[index];

    const radialDist = Math.hypot(x / (portraitWidth * 0.5), (y - 0.12) / (portraitHeight * 0.55));
    const headCurve = Math.max(-0.14, (1.0 - radialDist * 0.85) * 0.12);
    const z = headCurve + (bright - 0.32) * 0.11 + (Math.random() - 0.5) * 0.022;

    const seed = Math.random();
    const sizeMul = chooseSizeMultiplier(bright, edge, false, Math.random());
    const shape = chooseShape(bright, false, Math.random());

    positions[point] = x;
    positions[point + 1] = y;
    positions[point + 2] = z;
    brightness[index] = bright;
    seeds[index] = seed;
    sizes[index] = sizeMul;
    shapes[index] = shape;

    const stride = index * 8;
    interleaved[stride] = x;
    interleaved[stride + 1] = y;
    interleaved[stride + 2] = z;
    interleaved[stride + 3] = seed;
    interleaved[stride + 4] = 0;
    interleaved[stride + 5] = bright;
    interleaved[stride + 6] = sizeMul;
    interleaved[stride + 7] = shape;
  }

  for (let index = 0; index < dustCount; index += 1) {
    const sourceIndex = Math.floor(Math.random() * coreCount);
    const pointIndex = coreCount + index;
    const point = pointIndex * 3;
    const baseX = positions[sourceIndex * 3];
    const baseY = positions[sourceIndex * 3 + 1];
    const direction = Math.atan2(baseY, baseX) + (Math.random() - 0.5) * 1.1;
    const drift = 0.012 + Math.random() * 0.075;
    const x = baseX + Math.cos(direction) * drift;
    const y = baseY + Math.sin(direction) * drift;
    const z = (Math.random() - 0.5) * 0.22;
    const bright = 0.25 + brightness[sourceIndex] * 0.75;
    const seed = Math.random();
    const sizeMul = chooseSizeMultiplier(bright, 0, true, Math.random());
    const shape = chooseShape(bright, true, Math.random());

    positions[point] = x;
    positions[point + 1] = y;
    positions[point + 2] = z;
    brightness[pointIndex] = bright;
    seeds[pointIndex] = seed;
    dust[pointIndex] = 1;
    sizes[pointIndex] = sizeMul;
    shapes[pointIndex] = shape;

    const stride = pointIndex * 8;
    interleaved[stride] = x;
    interleaved[stride + 1] = y;
    interleaved[stride + 2] = z;
    interleaved[stride + 3] = seed;
    interleaved[stride + 4] = 1;
    interleaved[stride + 5] = bright;
    interleaved[stride + 6] = sizeMul;
    interleaved[stride + 7] = shape;
  }

  return { positions, brightness, seeds, dust, sizes, shapes, interleaved, coreCount, dustCount, count: total };
}

function loadParticleDataset() {
  if (cachedPromise) return cachedPromise;
  cachedPromise = new Promise((resolve) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      try {
        resolve(makeParticleData(image, DESKTOP_COUNT));
      } catch {
        cachedPromise = null;
        resolve(null);
      }
    };
    image.onerror = () => {
      cachedPromise = null;
      resolve(null);
    };
    image.src = portraitUrl;
  });
  return cachedPromise;
}

export function useParticleData() {
  const [particleData, setParticleData] = useState(null);

  useEffect(() => {
    let disposed = false;
    loadParticleDataset().then((result) => {
      if (!disposed) setParticleData(result);
    });
    return () => {
      disposed = true;
    };
  }, []);

  return particleData;
}

export const particleCounts = { desktop: DESKTOP_COUNT, mobile: MOBILE_COUNT, dustRatio: DUST_RATIO };
