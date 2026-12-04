import * as THREE from 'three';
import { CelestialSection } from '../data/portfolioData';

function pseudoNoise(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233 + seed * 43.123) * 43758.5453;
  return n - Math.floor(n);
}

function smoothNoise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = pseudoNoise(ix, iy, seed);
  const b = pseudoNoise(ix + 1, iy, seed);
  const c = pseudoNoise(ix, iy + 1, seed);
  const d = pseudoNoise(ix + 1, iy + 1, seed);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, seed: number, octaves = 5): number {
  let value = 0;
  let amplitude = 0.5;
  let frequency = 1;
  for (let i = 0; i < octaves; i++) {
    value += amplitude * smoothNoise(x * frequency, y * frequency, seed + i * 11);
    frequency *= 2.02;
    amplitude *= 0.5;
  }
  return value;
}

export interface PlanetTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

export function generatePlanetMaps(section: CelestialSection, seed: number): PlanetTextureSet {
  const width = 768;
  const height = 384;

  const diffuseCanvas = document.createElement('canvas');
  diffuseCanvas.width = width;
  diffuseCanvas.height = height;
  const dCtx = diffuseCanvas.getContext('2d')!;

  const normalCanvas = document.createElement('canvas');
  normalCanvas.width = width;
  normalCanvas.height = height;
  const nCtx = normalCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d')!;

  const primary = new THREE.Color(section.palette.primary);
  const secondary = new THREE.Color(section.palette.secondary);
  const tertiary = new THREE.Color(section.palette.tertiary);

  const dImg = dCtx.createImageData(width, height);
  const nImg = nCtx.createImageData(width, height);
  const rImg = rCtx.createImageData(width, height);

  const heightBuffer = new Float32Array(width * height);

  for (let y = 0; y < height; y++) {
    const v = y / height;
    const polarFactor = Math.abs(v - 0.5) * 2;

    for (let x = 0; x < width; x++) {
      const u = x / width;
      const flatIdx = y * width + x;
      const idx = flatIdx * 4;

      let elevation = 0;
      let roughness = 0.85;
      const pixelColor = primary.clone();

      if (section.bodyType === 'sun') {
        const granulation = fbm(u * 22, v * 14, seed, 4);
        const flare = fbm(u * 7, v * 5, seed + 31, 4);
        const intensity = granulation * 0.62 + flare * 0.38;
        pixelColor.lerp(secondary, 1 - intensity);
        if (intensity < 0.42) {
          pixelColor.lerp(tertiary, (0.42 - intensity) * 1.9);
        }
        elevation = intensity;
        roughness = 1.0;
      } else if (
        section.bodyType === 'gas' ||
        section.bodyType === 'ringed' ||
        section.bodyType === 'ice'
      ) {
        // Domain-warped zonal atmospheric bands + micro vortices
        const warp = fbm(u * 6, v * 10, seed, 4) * 0.11;
        const fineWarp = fbm(u * 18, v * 24, seed + 29, 3) * 0.025;
        const zonal = Math.sin((v + warp + fineWarp) * Math.PI * 13) * 0.5 + 0.5;
        const subBands = Math.cos((v * 2.2 - warp) * Math.PI * 19) * 0.5 + 0.5;
        const stormEddies = fbm(u * 14, v * 14, seed + 17, 4);

        const mixFactor = zonal * 0.62 + subBands * 0.2 + stormEddies * 0.18;
        pixelColor.lerp(secondary, mixFactor);
        if (mixFactor > 0.62) {
          pixelColor.lerp(tertiary, (mixFactor - 0.62) * 1.5);
        }
        // Subtle bright ammonia/ice belt highlights
        if (mixFactor < 0.22) {
          pixelColor.lerp(new THREE.Color('#F5EFE4'), (0.22 - mixFactor) * 1.6);
        }
        elevation = mixFactor * 0.35 + stormEddies * 0.15;
        roughness = 0.76;
      } else if (section.bodyType === 'terrestrial') {
        const continent = fbm(u * 5.2, v * 3.8, seed, 5);
        const ridgeDetail = fbm(u * 16, v * 12, seed + 19, 4);
        const clouds = fbm(u * 8.5 + 1.4, v * 5.4, seed + 53, 4);

        if (continent > 0.5) {
          const landHeight = Math.min(1, (continent - 0.5) * 2.5);
          pixelColor.copy(secondary).lerp(tertiary, landHeight * 0.75 + ridgeDetail * 0.25);
          elevation = 0.52 + landHeight * 0.38 + ridgeDetail * 0.1;
          roughness = 0.88;
        } else {
          const depth = continent / 0.5;
          pixelColor.copy(primary).multiplyScalar(0.72 + depth * 0.38);
          elevation = 0.18;
          roughness = 0.32;
        }

        if (polarFactor > 0.84) {
          pixelColor.lerp(new THREE.Color('#DCE3EC'), (polarFactor - 0.84) * 4.5);
          roughness = 0.68;
        }

        if (clouds > 0.57) {
          const cloudAlpha = Math.min(0.68, (clouds - 0.57) * 2.3);
          pixelColor.lerp(new THREE.Color('#E8EEF5'), cloudAlpha);
          elevation += cloudAlpha * 0.08;
        }
      } else {
        // Silicate & Arid rocky worlds with sharp ridges and impact basins
        const ridge = fbm(u * 8.5, v * 5.8, seed, 5);
        const microRelief = fbm(u * 24, v * 16, seed + 23, 4);
        const basin = Math.abs(fbm(u * 11, v * 8, seed + 41, 3) - 0.5) * 2.0;
        elevation = ridge * 0.58 + microRelief * 0.24 + (1.0 - basin) * 0.18;

        pixelColor.lerp(secondary, elevation);
        if (elevation < 0.36) {
          pixelColor.lerp(tertiary, (0.36 - elevation) * 1.7);
        }
        roughness = 0.92;
      }

      heightBuffer[flatIdx] = elevation;

      dImg.data[idx] = Math.round(Math.min(255, Math.max(0, pixelColor.r * 255)));
      dImg.data[idx + 1] = Math.round(Math.min(255, Math.max(0, pixelColor.g * 255)));
      dImg.data[idx + 2] = Math.round(Math.min(255, Math.max(0, pixelColor.b * 255)));
      dImg.data[idx + 3] = 255;

      const roughVal = Math.round(Math.min(255, Math.max(0, roughness * 255)));
      rImg.data[idx] = roughVal;
      rImg.data[idx + 1] = roughVal;
      rImg.data[idx + 2] = roughVal;
      rImg.data[idx + 3] = 255;
    }
  }

  // Generate tangent-space normal map from elevation gradients
  const normalStrength =
    section.bodyType === 'silicate' || section.bodyType === 'arid'
      ? 3.2
      : section.bodyType === 'terrestrial'
        ? 2.2
        : 1.1;

  for (let y = 0; y < height; y++) {
    const yPrev = Math.max(0, y - 1);
    const yNext = Math.min(height - 1, y + 1);
    for (let x = 0; x < width; x++) {
      const xPrev = (x - 1 + width) % width;
      const xNext = (x + 1) % width;

      const hL = heightBuffer[y * width + xPrev];
      const hR = heightBuffer[y * width + xNext];
      const hU = heightBuffer[yPrev * width + x];
      const hD = heightBuffer[yNext * width + x];

      const dx = (hL - hR) * normalStrength;
      const dy = (hU - hD) * normalStrength;
      const dz = 1.0;
      const invLen = 1.0 / Math.sqrt(dx * dx + dy * dy + dz * dz);

      const idx = (y * width + x) * 4;
      nImg.data[idx] = Math.round((dx * invLen * 0.5 + 0.5) * 255);
      nImg.data[idx + 1] = Math.round((dy * invLen * 0.5 + 0.5) * 255);
      nImg.data[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      nImg.data[idx + 3] = 255;
    }
  }

  dCtx.putImageData(dImg, 0, 0);
  nCtx.putImageData(nImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const map = new THREE.CanvasTexture(diffuseCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const normalMap = new THREE.CanvasTexture(normalCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.ClampToEdgeWrapping;
  normalMap.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;

  return { map, normalMap, roughnessMap };
}

export function generateRingTexture(primaryHex: string, secondaryHex: string): THREE.CanvasTexture {
  const width = 1024;
  const height = 16;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(width, height);

  const c1 = new THREE.Color(primaryHex);
  const c2 = new THREE.Color(secondaryHex);
  const highlight = new THREE.Color('#F5E6CC');

  for (let x = 0; x < width; x++) {
    const t = x / width;
    // Soft inner C-ring fade and outer F-ring falloff
    const innerFade = Math.pow(Math.min(1, t / 0.18), 1.6);
    const outerFade = Math.pow(Math.min(1, (1 - t) / 0.14), 1.4);

    // Cassini Division (~0.62 - 0.67) and Encke Gap (~0.86 - 0.875)
    const cassini = t > 0.62 && t < 0.67 ? 0.06 : 1.0;
    const encke = t > 0.86 && t < 0.875 ? 0.14 : 1.0;

    // Multi-frequency fine concentric ringlets
    const fineRinglets =
      0.48 +
      0.24 * Math.sin(t * 95) +
      0.14 * Math.cos(t * 210) +
      0.09 * Math.sin(t * 430) +
      0.05 * Math.cos(t * 780);

    const alpha = Math.max(
      0,
      Math.min(1, innerFade * outerFade * cassini * encke * fineRinglets * 0.86)
    );

    const bandMix = 0.5 + 0.5 * Math.sin(t * 54 + Math.cos(t * 19));
    const bandColor = c1.clone().lerp(c2, bandMix);
    if (fineRinglets > 0.78) {
      bandColor.lerp(highlight, (fineRinglets - 0.78) * 1.8);
    }

    for (let y = 0; y < height; y++) {
      const idx = (y * width + x) * 4;
      img.data[idx] = Math.round(bandColor.r * 255);
      img.data[idx + 1] = Math.round(bandColor.g * 255);
      img.data[idx + 2] = Math.round(bandColor.b * 255);
      img.data[idx + 3] = Math.round(alpha * 255);
    }
  }

  ctx.putImageData(img, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function generateCoronaTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, cx);
  grad.addColorStop(0.0, 'rgba(255, 248, 232, 0.95)');
  grad.addColorStop(0.18, 'rgba(246, 206, 142, 0.45)');
  grad.addColorStop(0.45, 'rgba(217, 134, 56, 0.14)');
  grad.addColorStop(1.0, 'rgba(217, 134, 56, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle optical diffraction spikes
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 4; i++) {
    ctx.rotate((Math.PI / 4) * i);
    const spikeGrad = ctx.createLinearGradient(-cx, 0, cx, 0);
    spikeGrad.addColorStop(0.0, 'rgba(255, 240, 214, 0)');
    spikeGrad.addColorStop(0.5, 'rgba(255, 240, 214, 0.18)');
    spikeGrad.addColorStop(1.0, 'rgba(255, 240, 214, 0)');
    ctx.fillStyle = spikeGrad;
    ctx.fillRect(-cx, -1.2, size, 2.4);
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
