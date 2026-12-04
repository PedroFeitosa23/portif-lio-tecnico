import { Component, MutableRefObject, ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CELESTIAL_SECTIONS, SectionId } from '../data/portfolioData';
import { CelestialBody } from './CelestialBody';
import { PointerState } from '../hooks/useInputParallax';

interface StarFieldProps {
  pointer: MutableRefObject<PointerState>;
  reducedMotion: boolean;
}

function createStarSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.25, 'rgba(255, 255, 255, 0.65)');
  grad.addColorStop(0.6, 'rgba(220, 232, 248, 0.12)');
  grad.addColorStop(1.0, 'rgba(220, 232, 248, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function DeepSpaceEnvironment({ pointer, reducedMotion }: StarFieldProps) {
  const nearRef = useRef<THREE.Points>(null);
  const farRef = useRef<THREE.Points>(null);
  const dustBeltRef = useRef<THREE.Points>(null);

  const starTexture = useMemo(() => createStarSpriteTexture(), []);

  const skyMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uTopColor: { value: new THREE.Color('#020305') },
          uHorizonColor: { value: new THREE.Color('#060B16') },
          uMilkyWayColor: { value: new THREE.Color('#13223D') },
        },
        vertexShader: `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uTopColor;
          uniform vec3 uHorizonColor;
          uniform vec3 uMilkyWayColor;
          varying vec3 vDir;

          float hash(vec3 p) {
            p = fract(p * 0.3183099 + 0.1);
            p *= 17.0;
            return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
          }

          float noise3(vec3 x) {
            vec3 i = floor(x);
            vec3 f = fract(x);
            f = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
                  mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
              mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
                  mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z
            );
          }

          void main() {
            float vertical = clamp(vDir.y * 0.5 + 0.5, 0.0, 1.0);
            vec3 base = mix(uHorizonColor, uTopColor, smoothstep(0.15, 0.85, vertical));

            // Subtle diagonal galactic dust band inspired by deep-sky astrophotography
            float galacticPlane = abs(dot(vDir, normalize(vec3(0.35, 0.85, -0.38))));
            float bandMask = exp(-galacticPlane * galacticPlane * 14.0);
            float dustDetail = noise3(vDir * 7.5) * 0.65 + noise3(vDir * 16.0) * 0.35;

            vec3 finalColor = base + uMilkyWayColor * bandMask * dustDetail * 0.55;
            gl_FragColor = vec4(finalColor, 1.0);
          }
        `,
      }),
    []
  );

  const [nearGeo, farGeo, dustGeo] = useMemo(() => {
    const buildStarLayer = (
      count: number,
      minRadius: number,
      maxRadius: number,
      yFlatten: number
    ) => {
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      const tints = [
        new THREE.Color('#E2E8F0'),
        new THREE.Color('#CBD5E1'),
        new THREE.Color('#FDE68A'),
        new THREE.Color('#BAE6FD'),
      ];

      for (let i = 0; i < count; i++) {
        const radius = minRadius + Math.random() * (maxRadius - minRadius);
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * yFlatten;
        positions[i * 3 + 2] = radius * Math.cos(phi);

        const tint = tints[i % tints.length];
        const brightness = 0.55 + Math.random() * 0.45;
        colors[i * 3] = tint.r * brightness;
        colors[i * 3 + 1] = tint.g * brightness;
        colors[i * 3 + 2] = tint.b * brightness;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      return geo;
    };

    // Subtle circumstellar dust & micro-asteroid ring between inner and outer orbits
    const buildDustBelt = (count: number) => {
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const r = 15.6 + (Math.random() - 0.5) * 1.4;
        const theta = Math.random() * Math.PI * 2;
        positions[i * 3] = Math.cos(theta) * r;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 0.32;
        positions[i * 3 + 2] = Math.sin(theta) * r * 0.94;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      return geo;
    };

    return [
      buildStarLayer(850, 48, 92, 0.58),
      buildStarLayer(2200, 94, 185, 0.85),
      buildDustBelt(420),
    ];
  }, []);

  useEffect(() => {
    return () => {
      starTexture.dispose();
      skyMaterial.dispose();
      nearGeo.dispose();
      farGeo.dispose();
      dustGeo.dispose();
    };
  }, [starTexture, skyMaterial, nearGeo, farGeo, dustGeo]);

  useFrame((_, delta) => {
    const safeDelta = Math.min(delta, 0.05);
    if (reducedMotion) return;

    if (dustBeltRef.current) {
      dustBeltRef.current.rotation.y += safeDelta * 0.008;
    }

    if (nearRef.current) {
      nearRef.current.rotation.y += safeDelta * 0.003;
      nearRef.current.position.x = THREE.MathUtils.damp(
        nearRef.current.position.x,
        -pointer.current.currentX * 1.5,
        4,
        safeDelta
      );
      nearRef.current.position.y = THREE.MathUtils.damp(
        nearRef.current.position.y,
        pointer.current.currentY * 0.95,
        4,
        safeDelta
      );
    }

    if (farRef.current) {
      farRef.current.rotation.y += safeDelta * 0.001;
      farRef.current.position.x = THREE.MathUtils.damp(
        farRef.current.position.x,
        -pointer.current.currentX * 0.45,
        4,
        safeDelta
      );
      farRef.current.position.y = THREE.MathUtils.damp(
        farRef.current.position.y,
        pointer.current.currentY * 0.3,
        4,
        safeDelta
      );
    }
  });

  return (
    <>
      <mesh material={skyMaterial}>
        <sphereGeometry args={[210, 32, 32]} />
      </mesh>

      <points ref={farRef} geometry={farGeo}>
        <pointsMaterial
          map={starTexture}
          vertexColors
          size={0.32}
          sizeAttenuation
          transparent
          opacity={0.72}
          depthWrite={false}
        />
      </points>

      <points ref={nearRef} geometry={nearGeo}>
        <pointsMaterial
          map={starTexture}
          vertexColors
          size={0.48}
          sizeAttenuation
          transparent
          opacity={0.88}
          depthWrite={false}
        />
      </points>

      <points ref={dustBeltRef} geometry={dustGeo}>
        <pointsMaterial
          color="#94A3B8"
          size={0.07}
          sizeAttenuation
          transparent
          opacity={0.28}
          depthWrite={false}
        />
      </points>
    </>
  );
}

interface CameraControllerProps {
  activeSection: SectionId;
  pointer: MutableRefObject<PointerState>;
  positionRegistry: MutableRefObject<Record<string, THREE.Vector3>>;
  reducedMotion: boolean;
}

function CameraController({
  activeSection,
  pointer,
  positionRegistry,
  reducedMotion,
}: CameraControllerProps) {
  const { camera, size } = useThree();
  const currentLookAt = useRef(new THREE.Vector3(0, 0, 0));

  useFrame((_, delta) => {
    const safeDelta = Math.min(delta, 0.05);

    pointer.current.currentX = THREE.MathUtils.damp(
      pointer.current.currentX,
      pointer.current.targetX,
      4.5,
      safeDelta
    );
    pointer.current.currentY = THREE.MathUtils.damp(
      pointer.current.currentY,
      pointer.current.targetY,
      4.5,
      safeDelta
    );

    const isMobile = size.width < 880;
    const targetCamPos = new THREE.Vector3();
    const targetLookPos = new THREE.Vector3();

    if (activeSection === 'sun') {
      const parallaxX = reducedMotion ? 0 : pointer.current.currentX * 3.6;
      const parallaxY = reducedMotion ? 0 : -pointer.current.currentY * 2.2;
      const baseZ = isMobile ? 42 : 31.5;
      const baseY = isMobile ? 18 : 14.6;

      targetCamPos.set(parallaxX, baseY + parallaxY, baseZ);
      targetLookPos.set(parallaxX * 0.2, -0.7, 0);
    } else {
      const sectionMeta = CELESTIAL_SECTIONS.find((s) => s.id === activeSection)!;
      const planetPos = positionRegistry.current[activeSection] ?? new THREE.Vector3();
      const distance = Math.max(3.5, sectionMeta.size * 3.75);

      const radialDir = planetPos.clone().normalize();
      if (radialDir.lengthSq() === 0) radialDir.set(0, 0, 1);

      // Oblique three-quarter phase angle so every inspected planet exhibits dramatic crescent terminator lighting
      const tangentRight = new THREE.Vector3(-radialDir.z, 0, radialDir.x);
      const subtleParallaxX = reducedMotion ? 0 : pointer.current.currentX * 0.26;
      const subtleParallaxY = reducedMotion ? 0 : -pointer.current.currentY * 0.18;

      targetCamPos
        .copy(planetPos)
        .addScaledVector(radialDir, distance * 0.72)
        .addScaledVector(tangentRight, distance * 0.85 + subtleParallaxX)
        .add(new THREE.Vector3(0, distance * 0.26 + subtleParallaxY, 0));

      // Offset camera target to the right so the planet rests cleanly on the left viewport
      const forwardDir = new THREE.Vector3()
        .subVectors(planetPos, targetCamPos)
        .normalize();
      const screenRight = new THREE.Vector3()
        .crossVectors(forwardDir, new THREE.Vector3(0, 1, 0))
        .normalize();

      targetLookPos
        .copy(planetPos)
        .addScaledVector(screenRight, isMobile ? 0 : distance * 0.44)
        .add(new THREE.Vector3(0, isMobile ? -distance * 0.34 : 0, 0));
    }

    const damping = reducedMotion ? 24 : 3.4;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamPos.x, damping, safeDelta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamPos.y, damping, safeDelta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamPos.z, damping, safeDelta);

    currentLookAt.current.x = THREE.MathUtils.damp(
      currentLookAt.current.x,
      targetLookPos.x,
      damping,
      safeDelta
    );
    currentLookAt.current.y = THREE.MathUtils.damp(
      currentLookAt.current.y,
      targetLookPos.y,
      damping,
      safeDelta
    );
    currentLookAt.current.z = THREE.MathUtils.damp(
      currentLookAt.current.z,
      targetLookPos.z,
      damping,
      safeDelta
    );

    camera.lookAt(currentLookAt.current);
  });

  return null;
}

class WebGLErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function isWebGLSupported(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

interface UniverseCanvasProps {
  activeSection: SectionId;
  onSelectSection: (id: SectionId) => void;
  pointer: MutableRefObject<PointerState>;
  reducedMotion: boolean;
  fallback: ReactNode;
}

export function UniverseCanvas({
  activeSection,
  onSelectSection,
  pointer,
  reducedMotion,
  fallback,
}: UniverseCanvasProps) {
  const positionRegistry = useRef<Record<string, THREE.Vector3>>({});
  const [contextLost, setContextLost] = useState(false);
  const webglAvailable = useMemo(() => isWebGLSupported(), []);

  if (!webglAvailable || contextLost) {
    return <>{fallback}</>;
  }

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <div className="universe-viewport" aria-hidden="true">
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 14.6, 31.5], fov: 40, near: 0.1, far: 350 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.15,
          }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              setContextLost(true);
            });
          }}
        >
          <color attach="background" args={['#040508']} />

          {/* Galactic starlight & planetshine fill keeps dark-side geology legible without flattening terminators */}
          <ambientLight intensity={0.28} color="#2B3B56" />
          <hemisphereLight args={['#5273A3', '#1C2536', 0.85]} />

          {/* Central Solar Point Light calibrated for Three.js r169 physical lighting units */}
          <pointLight
            position={[0, 0, 0]}
            intensity={12.0}
            distance={170}
            decay={0.14}
            color="#FFF4E0"
          />

          {/* Subtle cool cosmic rim light to carve planetary limbs and surface relief */}
          <directionalLight
            position={[-16, 20, -24]}
            intensity={0.95}
            color="#89B4EB"
          />

          <DeepSpaceEnvironment pointer={pointer} reducedMotion={reducedMotion} />

          {CELESTIAL_SECTIONS.map((section, idx) => (
            <CelestialBody
              key={section.id}
              section={section}
              seed={(idx + 1) * 19}
              isSelected={activeSection === section.id}
              isDimmed={activeSection !== 'sun' && activeSection !== section.id}
              reducedMotion={reducedMotion}
              onSelect={onSelectSection}
              positionRegistry={positionRegistry}
            />
          ))}

          <CameraController
            activeSection={activeSection}
            pointer={pointer}
            positionRegistry={positionRegistry}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
