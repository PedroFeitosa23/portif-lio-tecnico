import { MutableRefObject, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  CelestialSection,
  computeOrbitalPosition,
  SectionId,
} from '../data/portfolioData';
import {
  generateCoronaTexture,
  generatePlanetMaps,
  generateRingTexture,
} from './planetTextures';
import {
  createInnerRimAtmosphereMaterial,
  createOuterHaloAtmosphereMaterial,
  createRingShadowMaterial,
  createSolarSurfaceMaterial,
} from './AtmosphereShader';

interface CelestialBodyProps {
  section: CelestialSection;
  seed: number;
  isSelected: boolean;
  isDimmed: boolean;
  reducedMotion: boolean;
  onSelect: (id: SectionId) => void;
  positionRegistry: MutableRefObject<Record<string, THREE.Vector3>>;
}

export function CelestialBody({
  section,
  seed,
  isSelected,
  isDimmed,
  reducedMotion,
  onSelect,
  positionRegistry,
}: CelestialBodyProps) {
  const groupRef = useRef<THREE.Group>(null);
  const planetTiltRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const coronaRef = useRef<THREE.Sprite>(null);
  const [hovered, setHovered] = useState(false);
  const angleRef = useRef(section.initialAngle);

  const isSun = section.bodyType === 'sun';

  const planetMaps = useMemo(
    () => (isSun ? null : generatePlanetMaps(section, seed)),
    [isSun, section, seed]
  );

  const solarMaterial = useMemo(
    () => (isSun ? createSolarSurfaceMaterial() : null),
    [isSun]
  );

  const innerRimMaterial = useMemo(
    () =>
      isSun
        ? null
        : createInnerRimAtmosphereMaterial(
            section.palette.atmosphereDay,
            section.palette.atmosphereRim,
            0.55 + section.atmosphereDensity * 0.42,
            3.6
          ),
    [
      isSun,
      section.palette.atmosphereDay,
      section.palette.atmosphereRim,
      section.atmosphereDensity,
    ]
  );

  const outerHaloMaterial = useMemo(
    () =>
      createOuterHaloAtmosphereMaterial(
        section.palette.atmosphereDay,
        section.palette.atmosphereRim,
        isSun ? 0.92 : 0.25 + section.atmosphereDensity * 0.48,
        isSun
      ),
    [
      section.palette.atmosphereDay,
      section.palette.atmosphereRim,
      section.atmosphereDensity,
      isSun,
    ]
  );

  const ringTexture = useMemo(
    () =>
      section.hasRings
        ? generateRingTexture(section.palette.primary, section.palette.secondary)
        : null,
    [section.hasRings, section.palette.primary, section.palette.secondary]
  );

  const ringShaderMaterial = useMemo(
    () =>
      ringTexture ? createRingShadowMaterial(ringTexture, section.size) : null,
    [ringTexture, section.size]
  );

  const coronaTexture = useMemo(
    () => (isSun ? generateCoronaTexture() : null),
    [isSun]
  );

  const orbitLine = useMemo(() => {
    if (section.orbitRadius <= 0) return null;
    const points: THREE.Vector3[] = [];
    const segments = 240;
    const pos = { x: 0, y: 0, z: 0 };
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      computeOrbitalPosition(section, theta, pos);
      points.push(new THREE.Vector3(pos.x, pos.y, pos.z));
    }
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color: '#94A3B8',
      transparent: true,
      opacity: 0.18,
    });
    return new THREE.Line(geometry, material);
  }, [section]);

  useEffect(() => {
    if (!orbitLine) return;
    const mat = orbitLine.material as THREE.LineBasicMaterial;
    mat.opacity = hovered || isSelected ? 0.46 : isDimmed ? 0.05 : 0.18;
    mat.color.set(hovered || isSelected ? '#E6B87D' : '#94A3B8');
  }, [orbitLine, hovered, isSelected, isDimmed]);

  useEffect(() => {
    return () => {
      solarMaterial?.dispose();
      innerRimMaterial?.dispose();
      outerHaloMaterial.dispose();
      ringTexture?.dispose();
      ringShaderMaterial?.dispose();
      coronaTexture?.dispose();
      if (orbitLine) {
        orbitLine.geometry.dispose();
        (orbitLine.material as THREE.Material).dispose();
      }
    };
  }, [
    solarMaterial,
    innerRimMaterial,
    outerHaloMaterial,
    ringTexture,
    ringShaderMaterial,
    coronaTexture,
    orbitLine,
  ]);

  const tempPos = useMemo(() => ({ x: 0, y: 0, z: 0 }), []);

  useFrame((state, delta) => {
    const safeDelta = Math.min(delta, 0.05);

    if (!reducedMotion && section.orbitRadius > 0 && !isSelected) {
      angleRef.current += section.orbitSpeed * safeDelta;
    }

    computeOrbitalPosition(section, angleRef.current, tempPos);

    if (groupRef.current) {
      groupRef.current.position.set(tempPos.x, tempPos.y, tempPos.z);
      if (!positionRegistry.current[section.id]) {
        positionRegistry.current[section.id] = new THREE.Vector3();
      }
      positionRegistry.current[section.id].set(tempPos.x, tempPos.y, tempPos.z);

      const targetScale = hovered || isSelected ? 1.06 : 1.0;
      const nextScale = THREE.MathUtils.damp(
        groupRef.current.scale.x,
        targetScale,
        8,
        safeDelta
      );
      groupRef.current.scale.setScalar(nextScale);
    }

    if (ringShaderMaterial && groupRef.current) {
      ringShaderMaterial.uniforms.uPlanetCenter.value.copy(groupRef.current.position);
    }

    if (solarMaterial && !reducedMotion) {
      solarMaterial.uniforms.uTime.value = state.clock.elapsedTime;
    }

    if (meshRef.current && !reducedMotion) {
      meshRef.current.rotation.y += safeDelta * (isSun ? 0.032 : 0.12);
    }

    if (cloudsRef.current && !reducedMotion) {
      cloudsRef.current.rotation.y += safeDelta * 0.165;
    }

    if (coronaRef.current && !reducedMotion) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.15) * 0.025;
      coronaRef.current.scale.setScalar(section.size * 7.2 * pulse);
    }
  });

  const handleSelect = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    onSelect(section.id);
  };

  const emissiveIntensity =
    section.bodyType === 'arid'
      ? 0.95
      : section.bodyType === 'ice'
        ? 0.55
        : section.bodyType === 'terrestrial'
          ? 0.42
          : 0;

  return (
    <>
      {orbitLine && <primitive object={orbitLine} />}

      <group ref={groupRef}>
        {isSun && coronaTexture && (
          <sprite ref={coronaRef} scale={[section.size * 7.2, section.size * 7.2, 1]}>
            <spriteMaterial
              map={coronaTexture}
              transparent
              opacity={0.9}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </sprite>
        )}

        <group ref={planetTiltRef} rotation={[0, 0, section.axialTilt]}>
          <mesh
            ref={meshRef}
            onClick={handleSelect}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHovered(true);
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              setHovered(false);
              document.body.style.cursor = 'auto';
            }}
          >
            <sphereGeometry args={[section.size, 84, 84]} />
            {isSun && solarMaterial ? (
              <primitive object={solarMaterial} attach="material" />
            ) : planetMaps ? (
              <meshStandardMaterial
                map={planetMaps.map}
                normalMap={planetMaps.normalMap}
                normalScale={new THREE.Vector2(1.05, 1.05)}
                bumpMap={planetMaps.bumpMap}
                bumpScale={0.022}
                roughnessMap={planetMaps.roughnessMap}
                roughness={1.0}
                metalness={0.04}
                emissive={planetMaps.emissiveMap ? '#FFFFFF' : '#000000'}
                emissiveMap={planetMaps.emissiveMap}
                emissiveIntensity={emissiveIntensity}
              />
            ) : null}
          </mesh>

          {/* Dedicated 3D Cloud Sphere for Terrestrial World */}
          {section.hasClouds && planetMaps?.cloudMap && (
            <mesh ref={cloudsRef} scale={1.015}>
              <sphereGeometry args={[section.size, 64, 64]} />
              <meshStandardMaterial
                map={planetMaps.cloudMap}
                alphaMap={planetMaps.cloudMap}
                bumpMap={planetMaps.cloudMap}
                bumpScale={0.008}
                transparent
                opacity={0.88}
                roughness={0.86}
                metalness={0.0}
                depthWrite={false}
              />
            </mesh>
          )}

          {/* Inner Grazing-Angle Atmospheric Limb Scattering (FrontSide) */}
          {!isSun && innerRimMaterial && (
            <mesh scale={1.022} material={innerRimMaterial}>
              <sphereGeometry args={[section.size, 64, 64]} />
            </mesh>
          )}

          {/* Outer Exospheric / Coronal Glow Halo (BackSide) */}
          <mesh
            scale={isSun ? 1.26 : 1.085}
            material={outerHaloMaterial}
          >
            <sphereGeometry args={[section.size, 56, 56]} />
          </mesh>

          {/* Planetary Ring System with Analytical Shadow Projection */}
          {section.hasRings && ringShaderMaterial && (
            <mesh rotation={[Math.PI * 0.485, 0, 0]} material={ringShaderMaterial}>
              <ringGeometry args={[section.size * 1.38, section.size * 2.48, 180]} />
            </mesh>
          )}
        </group>

        {(hovered || isSelected) && (
          <Html
            position={[0, section.size + 0.58, 0]}
            center
            distanceFactor={20}
            style={{ pointerEvents: 'none' }}
          >
            <div className="planet-tag">
              <span className="planet-tag__index">{section.index}</span>
              <span className="planet-tag__divider" />
              <span className="planet-tag__label">{section.label}</span>
            </div>
          </Html>
        )}
      </group>
    </>
  );
}
