import { useEffect, useState } from 'react';
import * as THREE from 'three';
import portraitUrl from '../../assets/portrait.png';

const DESKTOP_COUNT = 22000;
const MOBILE_COUNT = 8500;
const BLACK_THRESHOLD = 10;

function randomColor(luminance, red, blue) {
  const shade = THREE.MathUtils.clamp((luminance - BLACK_THRESHOLD) / 210, 0, 1);
  // Keep the source luminance and cool highlights while shifting the portrait into a red/pink palette.
  const sourceCoolness = THREE.MathUtils.clamp((blue - red) / 255, 0, 1);
  const hue = (0.985 + sourceCoolness * 0.035 + 1) % 1;
  const saturation = 0.82 - shade * 0.12;
  const lightness = 0.11 + shade * 0.48;
  const color = new THREE.Color().setHSL(hue, saturation, lightness);
  return [color.r, color.g, color.b];
}

function makeParticleData(image, count) {
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0);
  const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height);

  // Reservoir sampling gives an even sample of foreground pixels without retaining a large candidate list.
  const samples = [];
  let foregroundCount = 0;
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      const offset = (y * width + x) * 4;
      const red = data[offset];
      const green = data[offset + 1];
      const blue = data[offset + 2];
      const alpha = data[offset + 3] / 255;
      const luminance = red * 0.2126 + green * 0.7152 + blue * 0.0722;
      if (alpha < 0.08 || luminance < BLACK_THRESHOLD) continue;

      const sample = { x, y, red, green, blue, luminance };
      foregroundCount += 1;
      if (samples.length < count) samples.push(sample);
      else {
        const replacement = Math.floor(Math.random() * foregroundCount);
        if (replacement < count) samples[replacement] = sample;
      }
    }
  }

  const dustCount = Math.round(count * 0.12);
  const total = samples.length + dustCount;
  const positions = new Float32Array(total * 3);
  const colors = new Float32Array(total * 3);
  const seeds = new Float32Array(total);
  const dust = new Float32Array(total);
  const portraitHeight = 1.12;
  const portraitWidth = portraitHeight * (width / height);

  samples.forEach((sample, index) => {
    const point = index * 3;
    const x = (sample.x / width - 0.5) * portraitWidth;
    const y = (0.5 - sample.y / height) * portraitHeight;
    const depth = (sample.luminance / 255 - 0.5) * 0.07 + (Math.random() - 0.5) * 0.08;
    positions[point] = x + (Math.random() - 0.5) * 0.003;
    positions[point + 1] = y + (Math.random() - 0.5) * 0.003;
    positions[point + 2] = depth;
    const color = randomColor(sample.luminance, sample.red, sample.blue);
    colors.set(color, point);
    seeds[index] = Math.random();
  });

  for (let index = 0; index < dustCount; index += 1) {
    const sourceIndex = Math.floor(Math.random() * samples.length);
    const source = samples[sourceIndex];
    const pointIndex = samples.length + index;
    const point = pointIndex * 3;
    const x = (source.x / width - 0.5) * portraitWidth;
    const y = (0.5 - source.y / height) * portraitHeight;
    const direction = Math.atan2(y, x) + (Math.random() - 0.5) * 1.1;
    const drift = 0.018 + Math.random() * 0.11;
    positions[point] = x + Math.cos(direction) * drift;
    positions[point + 1] = y + Math.sin(direction) * drift;
    positions[point + 2] = (Math.random() - 0.5) * 0.22;
    const color = randomColor(source.luminance, source.red, source.blue);
    colors.set(color, point);
    seeds[pointIndex] = Math.random();
    dust[pointIndex] = 1;
  }

  return { positions, colors, seeds, dust, count: total };
}

export function useParticleData(count) {
  const [particleData, setParticleData] = useState(null);

  useEffect(() => {
    let disposed = false;
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      if (!disposed) setParticleData(makeParticleData(image, count));
    };
    image.onerror = () => {
      if (!disposed) setParticleData(null);
    };
    image.src = portraitUrl;

    return () => {
      disposed = true;
      image.onload = null;
      image.onerror = null;
    };
  }, [count]);

  return particleData;
}

export const particleCounts = { desktop: DESKTOP_COUNT, mobile: MOBILE_COUNT };
