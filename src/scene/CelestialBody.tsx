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
  createAtmosphereMaterial,
  createRingShadowMaterial,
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
  const coronaRef = useRef<THREE.Sprite>(null);
  const [hovered, setHovered] = useState(false);
  const angleRef = useRef(section.initialAngle);

  const { map, normalMap, roughnessMap } = useMemo(
    () => generatePlanetMaps(section, seed),
    [section, seed]
  );

  const atmosphereMaterial = useMemo(
    () =>
      createAtmosphereMaterial(
        section.palette.atmosphereDay,
        section.palette.atmosphereRim,
        section.bodyType === 'sun' ? 0.95 : 0.72,
        section.bodyType === 'sun' ? 2.4 : 3.3,
        section.bodyType === 'sun'
      ),
    [section.palette.atmosphereDay, section.palette.atmosphereRim, section.bodyType]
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
    () => (section.bodyType === 'sun' ? generateCoronaTexture() : null),
    [section.bodyType]
  );

  const orbitLine = useMemo(() => {
    if (section.orbitRadius <= 0) return null;
    const points: THREE.Vector3[] = [];
    const segments = 220;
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
      opacity: 0.16,
    });
    return new THREE.Line(geometry, material);
  }, [section]);

  useEffect(() => {
    if (!orbitLine) return;
    const mat = orbitLine.material as THREE.LineBasicMaterial;
    mat.opacity = hovered || isSelected ? 0.42 : isDimmed ? 0.04 : 0.16;
    mat.color.set(hovered || isSelected ? '#E6B87D' : '#94A3B8');
  }, [orbitLine, hovered, isSelected, isDimmed]);

  useEffect(() => {
    return () => {
      map.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
      atmosphereMaterial.dispose();
      ringTexture?.dispose();
      ringShaderMaterial?.dispose();
      coronaTexture?.dispose();
      if (orbitLine) {
        orbitLine.geometry.dispose();
        (orbitLine.material as THREE.Material).dispose();
      }
    };
  }, [
    map,
    normalMap,
    roughnessMap,
    atmosphereMaterial,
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

      const targetScale = hovered || isSelected ? 1.07 : 1.0;
      const nextScale = THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 8, safeDelta);
      groupRef.current.scale.setScalar(nextScale);
    }

    if (ringShaderMaterial && groupRef.current) {
      ringShaderMaterial.uniforms.uPlanetCenter.value.copy(groupRef.current.position);
    }

    if (meshRef.current && !reducedMotion) {
      meshRef.current.rotation.y += safeDelta * (section.bodyType === 'sun' ? 0.045 : 0.14);
    }

    if (coronaRef.current && !reducedMotion) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.1) * 0.03;
      coronaRef.current.scale.setScalar(section.size * 6.8 * pulse);
    }
  });

  const handleSelect = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    onSelect(section.id);
  };

  return (
    <>
      {orbitLine && <primitive object={orbitLine} />}

      <group ref={groupRef}>
        {section.bodyType === 'sun' && coronaTexture && (
          <sprite ref={coronaRef} scale={[section.size * 6.8, section.size * 6.8, 1]}>
            <spriteMaterial
              map={coronaTexture}
              transparent
              opacity={0.85}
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
            <sphereGeometry args={[section.size, 72, 72]} />
            {section.bodyType === 'sun' ? (
              <meshBasicMaterial map={map} color="#FFF6E5" />
            ) : (
              <meshStandardMaterial
                map={map}
                normalMap={normalMap}
                normalScale={new THREE.Vector2(0.85, 0.85)}
                roughnessMap={roughnessMap}
                roughness={1}
                metalness={0.03}
              />
            )}
          </mesh>

          <mesh
            scale={section.bodyType === 'sun' ? 1.24 : 1.075}
            material={atmosphereMaterial}
          >
            <sphereGeometry args={[section.size, 48, 48]} />
          </mesh>

          {section.hasRings && ringShaderMaterial && (
            <mesh rotation={[Math.PI * 0.485, 0, 0]} material={ringShaderMaterial}>
              <ringGeometry args={[section.size * 1.38, section.size * 2.45, 160]} />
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
