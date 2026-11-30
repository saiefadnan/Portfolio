import { useEffect, useState } from 'react';
import portraitUrl from '../../assets/portrait.png';

const DESKTOP_COUNT = 14000;
const MOBILE_COUNT = 6500;
const DUST_RATIO = 0.12;
const BLACK_THRESHOLD = 10;
const MAX_SAMPLE_DIM = 420;

let cachedPromise = null;

function clamp01(value) {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function makeParticleData(image, maxCount) {
  const scale = Math.min(1, MAX_SAMPLE_DIM / Math.max(image.naturalWidth, image.naturalHeight));
  const sampleWidth = Math.max(1, Math.round(image.naturalWidth * scale));
  const sampleHeight = Math.max(1, Math.round(image.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = sampleWidth;
  canvas.height = sampleHeight;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0, sampleWidth, sampleHeight);
  const { data, width, height } = context.getImageData(0, 0, sampleWidth, sampleHeight);

  const sampleX = new Float32Array(maxCount);
  const sampleY = new Float32Array(maxCount);
  const sampleLum = new Float32Array(maxCount);

  let filled = 0;
  let foregroundCount = 0;

  for (let y = 0; y < height; y += 1) {
    const rowOffset = y * width * 4;
    for (let x = 0; x < width; x += 1) {
      const offset = rowOffset + x * 4;
      const alpha = data[offset + 3];
      if (alpha < 21) continue;
      const luminance = data[offset] * 0.2126 + data[offset + 1] * 0.7152 + data[offset + 2] * 0.0722;
      if (luminance < BLACK_THRESHOLD) continue;

      foregroundCount += 1;
      if (filled < maxCount) {
        sampleX[filled] = x;
        sampleY[filled] = y;
        sampleLum[filled] = luminance;
        filled += 1;
      } else {
        const replacement = Math.floor(Math.random() * foregroundCount);
        if (replacement < maxCount) {
          sampleX[replacement] = x;
          sampleY[replacement] = y;
          sampleLum[replacement] = luminance;
        }
      }
    }
  }

  // Shuffle reservoir so any prefix slice (tier / mobile) is uniformly distributed.
  for (let i = filled - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    if (i !== j) {
      const tx = sampleX[i]; sampleX[i] = sampleX[j]; sampleX[j] = tx;
      const ty = sampleY[i]; sampleY[i] = sampleY[j]; sampleY[j] = ty;
      const tl = sampleLum[i]; sampleLum[i] = sampleLum[j]; sampleLum[j] = tl;
    }
  }

  const coreCount = filled;
  const dustCount = coreCount > 0 ? Math.round(coreCount * DUST_RATIO) : 0;
  const total = coreCount + dustCount;

  const positions = new Float32Array(total * 3);
  const brightness = new Float32Array(total);
  const seeds = new Float32Array(total);
  const dust = new Float32Array(total);
  // Packed interleaved buffer for single-VBO WebGL upload: [x, y, z, seed, dust, brightness]
  const interleaved = new Float32Array(total * 6);

  const portraitHeight = 1.12;
  const portraitWidth = portraitHeight * (width / height);

  for (let index = 0; index < coreCount; index += 1) {
    const point = index * 3;
    const x = (sampleX[index] / width - 0.5) * portraitWidth + (Math.random() - 0.5) * 0.003;
    const y = (0.5 - sampleY[index] / height) * portraitHeight + (Math.random() - 0.5) * 0.003;
    const lum = sampleLum[index];
    const z = (lum / 255 - 0.5) * 0.07 + (Math.random() - 0.5) * 0.08;
    const bright = 0.08 + clamp01((lum - BLACK_THRESHOLD) / 210) * 0.92;
    const seed = Math.random();

    positions[point] = x;
    positions[point + 1] = y;
    positions[point + 2] = z;
    brightness[index] = bright;
    seeds[index] = seed;

    const stride = index * 6;
    interleaved[stride] = x;
    interleaved[stride + 1] = y;
    interleaved[stride + 2] = z;
    interleaved[stride + 3] = seed;
    interleaved[stride + 4] = 0;
    interleaved[stride + 5] = bright;
  }

  for (let index = 0; index < dustCount; index += 1) {
    const sourceIndex = Math.floor(Math.random() * coreCount);
    const pointIndex = coreCount + index;
    const point = pointIndex * 3;
    const baseX = (sampleX[sourceIndex] / width - 0.5) * portraitWidth;
    const baseY = (0.5 - sampleY[sourceIndex] / height) * portraitHeight;
    const direction = Math.atan2(baseY, baseX) + (Math.random() - 0.5) * 1.1;
    const drift = 0.018 + Math.random() * 0.11;
    const x = baseX + Math.cos(direction) * drift;
    const y = baseY + Math.sin(direction) * drift;
    const z = (Math.random() - 0.5) * 0.22;
    const bright = 0.08 + clamp01((sampleLum[sourceIndex] - BLACK_THRESHOLD) / 210) * 0.92;
    const seed = Math.random();

    positions[point] = x;
    positions[point + 1] = y;
    positions[point + 2] = z;
    brightness[pointIndex] = bright;
    seeds[pointIndex] = seed;
    dust[pointIndex] = 1;

    const stride = pointIndex * 6;
    interleaved[stride] = x;
    interleaved[stride + 1] = y;
    interleaved[stride + 2] = z;
    interleaved[stride + 3] = seed;
    interleaved[stride + 4] = 1;
    interleaved[stride + 5] = bright;
  }

  return { positions, brightness, seeds, dust, interleaved, coreCount, dustCount, count: total };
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
