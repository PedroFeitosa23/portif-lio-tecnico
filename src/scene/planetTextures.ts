import * as THREE from 'three';
import { CelestialSection } from '../data/portfolioData';

// Fast deterministic 3D gradient/value noise on unit sphere (eliminates UV seams & polar pinching)
function hash3(x: number, y: number, z: number): number {
  const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123;
  return h - Math.floor(h);
}

function noise3D(x: number, y: number, z: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);

  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;

  const ux = fx * fx * (3.0 - 2.0 * fx);
  const uy = fy * fy * (3.0 - 2.0 * fy);
  const uz = fz * fz * (3.0 - 2.0 * fz);

  const n000 = hash3(ix, iy, iz);
  const n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz);
  const n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1);
  const n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1);
  const n111 = hash3(ix + 1, iy + 1, iz + 1);

  const nx00 = n000 + (n100 - n000) * ux;
  const nx10 = n010 + (n110 - n010) * ux;
  const nx01 = n001 + (n101 - n001) * ux;
  const nx11 = n011 + (n111 - n011) * ux;

  const nxy0 = nx00 + (nx10 - nx00) * uy;
  const nxy1 = nx01 + (nx11 - nx01) * uy;

  return nxy0 + (nxy1 - nxy0) * uz;
}

function fbm3D(x: number, y: number, z: number, octaves = 5): number {
  let value = 0.0;
  let amplitude = 0.5;
  let frequency = 1.0;
  for (let i = 0; i < octaves; i++) {
    value += amplitude * noise3D(x * frequency, y * frequency, z * frequency);
    frequency *= 2.04;
    amplitude *= 0.5;
  }
  return value;
}

function ridgedFbm3D(x: number, y: number, z: number, octaves = 4): number {
  let value = 0.0;
  let amplitude = 0.5;
  let frequency = 1.0;
  let weight = 1.0;
  for (let i = 0; i < octaves; i++) {
    let signal = 1.0 - Math.abs(noise3D(x * frequency, y * frequency, z * frequency) * 2.0 - 1.0);
    signal = signal * signal * weight;
    weight = Math.min(1.0, Math.max(0.0, signal * 1.8));
    value += signal * amplitude;
    frequency *= 2.12;
    amplitude *= 0.5;
  }
  return value;
}

interface ImpactCrater {
  x: number;
  y: number;
  z: number;
  radius: number;
  depth: number;
  hasRays: boolean;
}

function generateCraterField(seed: number, count: number): ImpactCrater[] {
  const craters: ImpactCrater[] = [];
  for (let i = 0; i < count; i++) {
    const u = hash3(i * 1.37, seed * 0.71, 3.1);
    const v = hash3(seed * 0.91, i * 2.13, 7.4);
    const theta = u * Math.PI * 2.0;
    const phi = Math.acos(2.0 * v - 1.0);
    const sinPhi = Math.sin(phi);
    const sizeRand = hash3(i * 3.7, seed * 1.9, 11.2);
    const radius = 0.045 + Math.pow(sizeRand, 2.4) * 0.24;
    craters.push({
      x: sinPhi * Math.cos(theta),
      y: Math.cos(phi),
      z: sinPhi * Math.sin(theta),
      radius,
      depth: 0.45 + sizeRand * 0.55,
      hasRays: sizeRand > 0.76,
    });
  }
  return craters;
}

export interface PlanetTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture | null;
  cloudMap: THREE.CanvasTexture | null;
}

const textureCache = new Map<string, PlanetTextureSet>();

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function generatePlanetMaps(
  section: CelestialSection,
  seed: number
): PlanetTextureSet {
  const cacheKey = `${section.id}-${section.bodyType}-${seed}`;
  const cached = textureCache.get(cacheKey);
  if (cached) return cached;

  const width = 1024;
  const height = 512;

  const diffuseCanvas = document.createElement('canvas');
  diffuseCanvas.width = width;
  diffuseCanvas.height = height;
  const dCtx = diffuseCanvas.getContext('2d')!;

  const normalCanvas = document.createElement('canvas');
  normalCanvas.width = width;
  normalCanvas.height = height;
  const nCtx = normalCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d')!;

  const needsEmissive =
    section.bodyType === 'arid' ||
    section.bodyType === 'terrestrial' ||
    section.bodyType === 'ice';

  let emissiveCanvas: HTMLCanvasElement | null = null;
  let eCtx: CanvasRenderingContext2D | null = null;
  let eImg: ImageData | null = null;

  if (needsEmissive) {
    emissiveCanvas = document.createElement('canvas');
    emissiveCanvas.width = width;
    emissiveCanvas.height = height;
    eCtx = emissiveCanvas.getContext('2d')!;
    eImg = eCtx.createImageData(width, height);
  }

  let cloudCanvas: HTMLCanvasElement | null = null;
  let cCtx: CanvasRenderingContext2D | null = null;
  let cImg: ImageData | null = null;

  if (section.hasClouds) {
    cloudCanvas = document.createElement('canvas');
    cloudCanvas.width = width;
    cloudCanvas.height = height;
    cCtx = cloudCanvas.getContext('2d')!;
    cImg = cCtx.createImageData(width, height);
  }

  const primary = new THREE.Color(section.palette.primary);
  const secondary = new THREE.Color(section.palette.secondary);
  const tertiary = new THREE.Color(section.palette.tertiary);

  const dImg = dCtx.createImageData(width, height);
  const nImg = nCtx.createImageData(width, height);
  const bImg = bCtx.createImageData(width, height);
  const rImg = rCtx.createImageData(width, height);

  const heightBuffer = new Float32Array(width * height);
  const seedOffset = seed * 3.17;
  const craters =
    section.bodyType === 'silicate' ? generateCraterField(seed, 54) : [];

  const pixelColor = new THREE.Color();
  const tempColor = new THREE.Color();

  for (let y = 0; y < height; y++) {
    const v = y / (height - 1);
    const phi = v * Math.PI;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);
    const latitude = Math.abs(cosPhi); // 0 at equator, 1 at poles

    for (let x = 0; x < width; x++) {
      const u = x / width;
      const theta = u * Math.PI * 2.0;

      // Seamless 3D unit sphere coordinates
      const sx = sinPhi * Math.cos(theta);
      const sy = cosPhi;
      const sz = sinPhi * Math.sin(theta);

      const nx = sx + seedOffset;
      const ny = sy + seedOffset * 0.73;
      const nz = sz + seedOffset * 1.31;

      const flatIdx = y * width + x;
      const idx = flatIdx * 4;

      let elevation = 0.5;
      let roughness = 0.85;
      let emR = 0;
      let emG = 0;
      let emB = 0;

      pixelColor.copy(primary);

      if (section.bodyType === 'silicate') {
        // World 01: Cratered Silicate Mercury/Lunar Body
        const mareNoise = fbm3D(nx * 2.4, ny * 2.4, nz * 2.4, 5);
        const microRegolith = fbm3D(nx * 18.0, ny * 18.0, nz * 18.0, 4);
        const scarpRidge = ridgedFbm3D(nx * 5.0, ny * 5.0, nz * 5.0, 3);

        // Basaltic maria vs bright anorthositic highlands
        if (mareNoise < 0.44) {
          const mareBlend = mareNoise / 0.44;
          pixelColor.copy(tertiary).lerp(secondary, mareBlend * 0.72);
          elevation = 0.28 + mareBlend * 0.14 + microRegolith * 0.06;
          roughness = 0.84;
        } else {
          const highBlend = Math.min(1.0, (mareNoise - 0.44) / 0.56);
          pixelColor.copy(secondary).lerp(primary, highBlend * 0.85);
          elevation = 0.45 + highBlend * 0.3 + scarpRidge * 0.14 + microRegolith * 0.08;
          roughness = 0.94;
        }

        // Apply multi-scale spherical impact craters
        let craterBowl = 0.0;
        let ejectaBright = 0.0;

        for (let c = 0; c < craters.length; c++) {
          const cr = craters[c];
          const dx = sx - cr.x;
          const dy = sy - cr.y;
          const dz = sz - cr.z;
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

          if (dist < cr.radius * 2.4) {
            const normDist = dist / cr.radius;
            if (normDist < 0.82) {
              // Concave crater floor
              const bowl = (1.0 - (normDist / 0.82) * (normDist / 0.82)) * cr.depth;
              craterBowl -= bowl * 0.36;
              // Central peak on large craters
              if (cr.radius > 0.14 && normDist < 0.18) {
                craterBowl += (1.0 - normDist / 0.18) * 0.14;
              }
            } else if (normDist < 1.18) {
              // Raised crater rim
              const rimT = 1.0 - Math.abs(normDist - 0.96) / 0.22;
              craterBowl += Math.max(0, rimT) * cr.depth * 0.24;
              ejectaBright += Math.max(0, rimT) * 0.22;
            } else if (cr.hasRays && normDist < 2.35) {
              // Radial ejecta rays
              const rayAngle = Math.atan2(dy, dx + dz * 0.5);
              const rayPattern = Math.pow(Math.abs(Math.sin(rayAngle * 7.0 + c)), 4.0);
              const fade = 1.0 - (normDist - 1.18) / 1.17;
              ejectaBright += rayPattern * fade * 0.25;
            }
          }
        }

        elevation = Math.max(0.04, Math.min(0.98, elevation + craterBowl));
        if (craterBowl < -0.06) {
          pixelColor.lerp(tertiary, Math.min(0.65, -craterBowl * 1.9));
        }
        if (ejectaBright > 0.01) {
          pixelColor.lerp(tempColor.set('#F4EFE6'), Math.min(0.65, ejectaBright));
          roughness = Math.max(0.62, roughness - ejectaBright * 0.35);
        }
      } else if (section.bodyType === 'arid') {
        // World 02: Tectonic Iron-Oxide Desert, Rift Canyons & Geothermal Fissures
        const continent = fbm3D(nx * 3.1, ny * 3.1, nz * 3.1, 5);
        const strata = ridgedFbm3D(nx * 6.5, ny * 9.0, nz * 6.5, 4);
        const dunes = fbm3D(nx * 22.0, ny * 18.0, nz * 22.0, 3);

        // Deep tectonic rift valleys (low values of ridged noise)
        const riftSignal = Math.abs(fbm3D(nx * 3.8 + 1.2, ny * 4.5, nz * 3.8, 4) - 0.5) * 2.0;

        pixelColor.copy(secondary).lerp(primary, continent * 0.78 + dunes * 0.22);
        pixelColor.lerp(tertiary, (1.0 - strata) * 0.42);
        elevation = 0.42 + continent * 0.26 + strata * 0.22 + dunes * 0.06;
        roughness = 0.9;

        if (riftSignal < 0.14) {
          const canyonFactor = 1.0 - riftSignal / 0.14;
          elevation -= canyonFactor * 0.34;
          pixelColor.lerp(tempColor.set('#3A1810'), canyonFactor * 0.82);
          roughness = 0.72;

          // Subtle geothermal magma veins inside deepest tectonic fissures
          if (canyonFactor > 0.62 && strata > 0.52) {
            const lavaIntensity = ((canyonFactor - 0.62) / 0.38) * ((strata - 0.52) / 0.48);
            emR = Math.round(Math.min(255, lavaIntensity * 420));
            emG = Math.round(Math.min(255, lavaIntensity * 145));
            emB = Math.round(Math.min(255, lavaIntensity * 38));
          }
        }

        // Polar ice caps
        if (latitude > 0.83) {
          const capBlend = Math.min(1.0, (latitude - 0.83) / 0.11);
          pixelColor.lerp(tempColor.set('#F5EFE8'), capBlend * 0.92);
          elevation += capBlend * 0.08;
          roughness = 0.54;
        }
      } else if (section.bodyType === 'terrestrial') {
        // World 03: Living Ocean-Continent World with Specular Seas & Nocturnal City Lights
        const plateNoise = fbm3D(nx * 2.7, ny * 2.7, nz * 2.7, 6);
        const mountainChain = ridgedFbm3D(nx * 7.5, ny * 7.5, nz * 7.5, 4);
        const biomeMoisture = fbm3D(nx * 4.8 + 3.1, ny * 4.8, nz * 4.8 + 1.9, 4);
        const seaLevel = 0.485;

        if (plateNoise > seaLevel) {
          const landAlt = Math.min(1.0, (plateNoise - seaLevel) / (1.0 - seaLevel));
          // Lush coastal vegetation -> temperate steppe -> alpine rock -> snow peaks
          const forestCol = tempColor.set('#3B7852');
          pixelColor.copy(forestCol).lerp(secondary, biomeMoisture * 0.65);

          if (biomeMoisture < 0.36 && latitude < 0.52) {
            // Subtropical arid belt
            pixelColor.lerp(tertiary, (0.36 - biomeMoisture) * 2.2);
          }

          const peakHeight = landAlt * 0.65 + mountainChain * 0.45;
          if (peakHeight > 0.58) {
            const alpineT = Math.min(1.0, (peakHeight - 0.58) / 0.32);
            pixelColor.lerp(tempColor.set('#8D857B'), alpineT * 0.75);
          }
          if (peakHeight > 0.8) {
            const snowT = Math.min(1.0, (peakHeight - 0.8) / 0.16);
            pixelColor.lerp(tempColor.set('#F4F7FA'), snowT * 0.92);
          }

          elevation = 0.5 + landAlt * 0.32 + mountainChain * 0.18;
          roughness = 0.84;

          // Subtle coastal urban light clusters (visible on shadow side)
          if (landAlt < 0.24 && latitude < 0.68 && biomeMoisture > 0.42) {
            const cityCluster = fbm3D(nx * 36.0, ny * 36.0, nz * 36.0, 3);
            if (cityCluster > 0.64) {
              const glow = (cityCluster - 0.64) / 0.36;
              emR = Math.round(Math.min(255, glow * 260));
              emG = Math.round(Math.min(255, glow * 195));
              emB = Math.round(Math.min(255, glow * 95));
            }
          }
        } else {
          // Ocean bathymetries & shallow turquoise coastal shelves
          const depthRatio = plateNoise / seaLevel; // 0 = abyssal, 1 = coastline
          const deepOcean = tempColor.set('#143F6E');
          pixelColor.copy(deepOcean).lerp(primary, Math.pow(depthRatio, 1.6));
          if (depthRatio > 0.86) {
            const shelfT = (depthRatio - 0.86) / 0.14;
            pixelColor.lerp(tempColor.set('#4BA3D6'), shelfT * 0.65);
          }
          elevation = 0.22 + depthRatio * 0.04;
          roughness = 0.24; // Crisp ocean sun-glint
        }

        // Polar ice caps
        if (latitude > 0.82) {
          const iceT = Math.min(1.0, (latitude - 0.82) / 0.12);
          pixelColor.lerp(tempColor.set('#EEF4FA'), iceT * 0.94);
          elevation = Math.max(elevation, 0.54 + iceT * 0.06);
          roughness = 0.52;
        }

        // Separate 3D Cloud Layer Texture
        if (cImg) {
          const swirl = fbm3D(nx * 3.4 + 5.2, ny * 4.2, nz * 3.4 - 2.1, 4);
          const cloudDetail = fbm3D(
            nx * 7.5 + swirl * 1.4,
            ny * 9.0 - swirl * 0.8,
            nz * 7.5 + swirl * 1.1,
            5
          );
          const wispy = ridgedFbm3D(nx * 12.0, ny * 14.0, nz * 12.0, 3);
          const cloudDensity = cloudDetail * 0.74 + wispy * 0.26;
          const alpha =
            cloudDensity > 0.51
              ? Math.min(0.92, Math.pow((cloudDensity - 0.51) / 0.42, 1.25))
              : 0.0;

          cImg.data[idx] = 248;
          cImg.data[idx + 1] = 251;
          cImg.data[idx + 2] = 255;
          cImg.data[idx + 3] = Math.round(alpha * 255);
        }
      } else if (section.bodyType === 'gas') {
        // World 04: Jovian Banded Gas Giant with Great Anticyclonic Vortex
        const turbLarge = fbm3D(nx * 4.2, ny * 7.5, nz * 4.2, 5);
        const turbFine = fbm3D(nx * 14.0, ny * 22.0, nz * 14.0, 4);
        const warpedLat = sy + (turbLarge - 0.5) * 0.14 + (turbFine - 0.5) * 0.035;

        const mainBelts = Math.sin(warpedLat * Math.PI * 7.5) * 0.5 + 0.5;
        const fineZones = Math.cos(warpedLat * Math.PI * 19.0 + turbLarge * 3.0) * 0.5 + 0.5;
        const bandMix = mainBelts * 0.68 + fineZones * 0.32;

        pixelColor.copy(primary).lerp(secondary, bandMix);
        if (bandMix > 0.58) {
          pixelColor.lerp(tertiary, ((bandMix - 0.58) / 0.42) * 0.85);
        }
        if (bandMix < 0.26) {
          pixelColor.lerp(tempColor.set('#FFF8EB'), ((0.26 - bandMix) / 0.26) * 0.72);
        }

        // Polar slate-ochre darkening
        if (latitude > 0.68) {
          const polarT = (latitude - 0.68) / 0.32;
          pixelColor.lerp(tempColor.set('#68778A'), polarT * 0.62);
        }

        // Great Anticyclonic Vortex at southern tropical latitude (sy ≈ -0.34, sz > 0)
        const vx = sx - 0.18;
        const vy = (sy + 0.33) * 1.65;
        const vz = sz - 0.92;
        const vortexDist = Math.sqrt(vx * vx + vy * vy + vz * vz);
        if (vortexDist < 0.36) {
          const vNorm = 1.0 - vortexDist / 0.36;
          const spiral =
            Math.sin(vNorm * 14.0 + Math.atan2(vy, vx) * 2.0 + turbFine * 2.5) * 0.5 + 0.5;
          const spotColor = tempColor.set('#D15C34').lerp(new THREE.Color('#F2A679'), spiral * 0.55);
          pixelColor.lerp(spotColor, Math.pow(vNorm, 0.75) * 0.92);
          elevation = 0.52 + vNorm * 0.22;
        } else {
          elevation = 0.45 + bandMix * 0.12 + turbFine * 0.08;
        }

        roughness = 0.66;
      } else if (section.bodyType === 'ringed') {
        // World 05: Saturnian Champagne-Gold & Pearl Banded Giant
        const shear = fbm3D(nx * 5.0, ny * 11.0, nz * 5.0, 4);
        const microWave = fbm3D(nx * 16.0, ny * 26.0, nz * 16.0, 3);
        const latMod = sy + (shear - 0.5) * 0.055 + (microWave - 0.5) * 0.014;

        const smoothBand = Math.sin(latMod * Math.PI * 9.0) * 0.5 + 0.5;
        const crispRibbon = Math.cos(latMod * Math.PI * 24.0) * 0.5 + 0.5;
        const mixVal = smoothBand * 0.72 + crispRibbon * 0.28;

        pixelColor.copy(primary).lerp(secondary, mixVal * 0.85);
        if (mixVal > 0.64) {
          pixelColor.lerp(tertiary, ((mixVal - 0.64) / 0.36) * 0.68);
        }

        // Cool slate-gold polar hood
        if (latitude > 0.72) {
          const polarHood = (latitude - 0.72) / 0.28;
          pixelColor.lerp(tempColor.set('#6E7F91'), polarHood * 0.58);
        }

        elevation = 0.48 + mixVal * 0.08 + microWave * 0.04;
        roughness = 0.62;
      } else {
        // World 06: Cryovolcanic Ice Giant (Neptune / Enceladus-inspired)
        const aeroBands = Math.sin((sy + fbm3D(nx * 3.5, ny * 6.0, nz * 3.5, 4) * 0.12) * Math.PI * 6.0) * 0.5 + 0.5;
        const cirrusStreaks = ridgedFbm3D(nx * 8.0, ny * 16.0, nz * 8.0, 4);
        const cryoFractures = ridgedFbm3D(nx * 11.0 + 2.4, ny * 11.0, nz * 11.0, 4);

        pixelColor.copy(secondary).lerp(primary, aeroBands * 0.75);
        if (aeroBands < 0.35) {
          pixelColor.lerp(tertiary, ((0.35 - aeroBands) / 0.35) * 0.72);
        }

        // High-altitude bright methane-ice cirrus plumes
        if (cirrusStreaks > 0.66) {
          const streakT = Math.min(1.0, (cirrusStreaks - 0.66) / 0.28);
          pixelColor.lerp(tempColor.set('#D6F4FF'), streakT * 0.88);
        }

        // Cryovolcanic ice fractures ("tiger stripes") with subtle bioluminescent/Cherenkov cyan glow
        elevation = 0.45 + aeroBands * 0.14 + cirrusStreaks * 0.16;
        roughness = 0.36;

        if (cryoFractures > 0.78 && latitude > 0.25) {
          const crackT = (cryoFractures - 0.78) / 0.22;
          elevation -= crackT * 0.18;
          pixelColor.lerp(tempColor.set('#A5ECFF'), crackT * 0.8);
          emR = Math.round(Math.min(255, crackT * 65));
          emG = Math.round(Math.min(255, crackT * 210));
          emB = Math.round(Math.min(255, crackT * 255));
        }
      }

      heightBuffer[flatIdx] = elevation;

      dImg.data[idx] = Math.round(Math.min(255, Math.max(0, pixelColor.r * 255)));
      dImg.data[idx + 1] = Math.round(Math.min(255, Math.max(0, pixelColor.g * 255)));
      dImg.data[idx + 2] = Math.round(Math.min(255, Math.max(0, pixelColor.b * 255)));
      dImg.data[idx + 3] = 255;

      const bumpByte = Math.round(Math.min(255, Math.max(0, elevation * 255)));
      bImg.data[idx] = bumpByte;
      bImg.data[idx + 1] = bumpByte;
      bImg.data[idx + 2] = bumpByte;
      bImg.data[idx + 3] = 255;

      const roughByte = Math.round(Math.min(255, Math.max(0, roughness * 255)));
      rImg.data[idx] = roughByte;
      rImg.data[idx + 1] = roughByte;
      rImg.data[idx + 2] = roughByte;
      rImg.data[idx + 3] = 255;

      if (eImg) {
        eImg.data[idx] = emR;
        eImg.data[idx + 1] = emG;
        eImg.data[idx + 2] = emB;
        eImg.data[idx + 3] = 255;
      }
    }
  }

  // Sobel tangent-space normal map generation
  const normalStrength =
    section.bodyType === 'silicate'
      ? 4.4
      : section.bodyType === 'arid'
        ? 3.8
        : section.bodyType === 'terrestrial'
          ? 2.8
          : section.bodyType === 'ice'
            ? 2.2
            : 1.25;

  for (let y = 0; y < height; y++) {
    const yPrev = Math.max(0, y - 1);
    const yNext = Math.min(height - 1, y + 1);
    for (let x = 0; x < width; x++) {
      const xPrev = (x - 1 + width) % width;
      const xNext = (x + 1) % width;

      const hTL = heightBuffer[yPrev * width + xPrev];
      const hT = heightBuffer[yPrev * width + x];
      const hTR = heightBuffer[yPrev * width + xNext];
      const hL = heightBuffer[y * width + xPrev];
      const hR = heightBuffer[y * width + xNext];
      const hBL = heightBuffer[yNext * width + xPrev];
      const hB = heightBuffer[yNext * width + x];
      const hBR = heightBuffer[yNext * width + xNext];

      const dX = (hTL + 2.0 * hL + hBL - (hTR + 2.0 * hR + hBR)) * normalStrength;
      const dY = (hTL + 2.0 * hT + hTR - (hBL + 2.0 * hB + hBR)) * normalStrength;
      const dZ = 1.0;
      const invLen = 1.0 / Math.sqrt(dX * dX + dY * dY + dZ * dZ);

      const idx = (y * width + x) * 4;
      nImg.data[idx] = Math.round((dX * invLen * 0.5 + 0.5) * 255);
      nImg.data[idx + 1] = Math.round((dY * invLen * 0.5 + 0.5) * 255);
      nImg.data[idx + 2] = Math.round((dZ * invLen * 0.5 + 0.5) * 255);
      nImg.data[idx + 3] = 255;
    }
  }

  dCtx.putImageData(dImg, 0, 0);
  nCtx.putImageData(nImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const map = configureTexture(diffuseCanvas, true);
  const normalMap = configureTexture(normalCanvas, false);
  const bumpMap = configureTexture(bumpCanvas, false);
  const roughnessMap = configureTexture(roughCanvas, false);

  let emissiveMap: THREE.CanvasTexture | null = null;
  if (emissiveCanvas && eCtx && eImg) {
    eCtx.putImageData(eImg, 0, 0);
    emissiveMap = configureTexture(emissiveCanvas, true);
  }

  let cloudMap: THREE.CanvasTexture | null = null;
  if (cloudCanvas && cCtx && cImg) {
    cCtx.putImageData(cImg, 0, 0);
    cloudMap = configureTexture(cloudCanvas, true);
  }

  const result: PlanetTextureSet = {
    map,
    normalMap,
    bumpMap,
    roughnessMap,
    emissiveMap,
    cloudMap,
  };

  textureCache.set(cacheKey, result);
  return result;
}

export function generateRingTexture(
  primaryHex: string,
  secondaryHex: string
): THREE.CanvasTexture {
  const width = 2048;
  const height = 16;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(width, height);

  const c1 = new THREE.Color(primaryHex);
  const c2 = new THREE.Color(secondaryHex);
  const iceHighlight = new THREE.Color('#FFF8EC');

  for (let x = 0; x < width; x++) {
    const t = x / width;

    // Inner C-ring gradual fade and outer F-ring sharp edge
    const innerFade = Math.pow(Math.min(1.0, t / 0.16), 1.45);
    const outerFade = Math.pow(Math.min(1.0, (1.0 - t) / 0.11), 1.35);

    // Cassini Division (~0.60 - 0.655) and Encke Gap (~0.855 - 0.872)
    const cassini = t > 0.6 && t < 0.655 ? 0.05 : 1.0;
    const encke = t > 0.855 && t < 0.872 ? 0.12 : 1.0;

    // High-frequency concentric ringlets
    const ringlets =
      0.54 +
      0.22 * Math.sin(t * 110.0) +
      0.13 * Math.cos(t * 250.0) +
      0.08 * Math.sin(t * 520.0) +
      0.05 * Math.cos(t * 940.0);

    // B-ring is denser than A-ring and C-ring
    const ringZoneDensity = t < 0.24 ? 0.48 : t < 0.6 ? 1.0 : 0.82;

    const alpha = Math.max(
      0.0,
      Math.min(1.0, innerFade * outerFade * cassini * encke * ringlets * ringZoneDensity * 0.92)
    );

    const bandMix = 0.5 + 0.5 * Math.sin(t * 62.0 + Math.cos(t * 21.0));
    const bandColor = c1.clone().lerp(c2, bandMix);
    if (ringlets > 0.74) {
      bandColor.lerp(iceHighlight, Math.min(0.85, (ringlets - 0.74) * 2.4));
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
  return configureTexture(canvas, true);
}

export function generateCoronaTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, cx);
  grad.addColorStop(0.0, 'rgba(255, 250, 236, 0.98)');
  grad.addColorStop(0.16, 'rgba(255, 214, 146, 0.52)');
  grad.addColorStop(0.4, 'rgba(232, 138, 54, 0.18)');
  grad.addColorStop(0.72, 'rgba(184, 88, 24, 0.04)');
  grad.addColorStop(1.0, 'rgba(184, 88, 24, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle coronal streamers & diffraction rays
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 6; i++) {
    ctx.rotate((Math.PI / 6) * i);
    const spikeGrad = ctx.createLinearGradient(-cx, 0, cx, 0);
    spikeGrad.addColorStop(0.0, 'rgba(255, 242, 218, 0.0)');
    spikeGrad.addColorStop(0.5, 'rgba(255, 242, 218, 0.16)');
    spikeGrad.addColorStop(1.0, 'rgba(255, 242, 218, 0.0)');
    ctx.fillStyle = spikeGrad;
    ctx.fillRect(-cx, -1.3, size, 2.6);
  }
  ctx.restore();

  return configureTexture(canvas, true);
}
