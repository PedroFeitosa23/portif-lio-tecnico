import * as THREE from 'three';

export function createAtmosphereMaterial(
  dayColorHex: string,
  rimColorHex: string,
  intensity = 0.72,
  power = 3.4,
  isSun = false
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    uniforms: {
      uDayColor: { value: new THREE.Color(dayColorHex) },
      uRimColor: { value: new THREE.Color(rimColorHex) },
      uIntensity: { value: intensity },
      uPower: { value: power },
      uIsSun: { value: isSun ? 1.0 : 0.0 },
    },
    vertexShader: `
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      varying vec3 vViewNormal;
      varying vec3 vViewDir;

      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPosition.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);

        vec4 mvPos = viewMatrix * worldPosition;
        vViewNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);

        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uDayColor;
      uniform vec3 uRimColor;
      uniform float uIntensity;
      uniform float uPower;
      uniform float uIsSun;

      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      varying vec3 vViewNormal;
      varying vec3 vViewDir;

      void main() {
        float viewDot = dot(vViewNormal, -vViewDir);
        float fresnel = pow(clamp(0.68 + viewDot, 0.0, 1.0), uPower);

        if (uIsSun > 0.5) {
          gl_FragColor = vec4(uDayColor, fresnel * uIntensity);
          return;
        }

        // Light vector from planet surface toward central Sun at origin (0, 0, 0)
        vec3 toSun = normalize(-vWorldPos);
        float sunAlignment = dot(normalize(vWorldNormal), toSun);
        float dayFactor = smoothstep(-0.35, 0.65, sunAlignment);

        // Warm golden scattering on lit side, subtle cool Rayleigh rim on shadow limb
        vec3 scatterColor = mix(uRimColor, uDayColor, dayFactor);
        float directionalMask = mix(0.28, 1.0, dayFactor);

        gl_FragColor = vec4(scatterColor, fresnel * uIntensity * directionalMask);
      }
    `,
  });
}

export function createRingShadowMaterial(
  ringTexture: THREE.Texture,
  planetRadius: number
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uMap: { value: ringTexture },
      uPlanetCenter: { value: new THREE.Vector3(0, 0, 0) },
      uPlanetRadius: { value: planetRadius },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform vec3 uPlanetCenter;
      uniform float uPlanetRadius;

      varying vec2 vUv;
      varying vec3 vWorldPos;

      void main() {
        // Convert planar UV to radial distance from inner to outer ring
        vec2 centered = vUv * 2.0 - 1.0;
        float dist = length(centered);
        // Ring geometry maps inner radius ~0.58 to outer radius 1.0 in UV space
        float radialCoord = clamp((dist - 0.56) / 0.44, 0.0, 1.0);

        vec4 texColor = texture2D(uMap, vec2(radialCoord, 0.5));
        if (texColor.a < 0.01) discard;

        // Analytical sphere shadow test from Sun at world origin (0, 0, 0)
        vec3 rayDir = normalize(vWorldPos);
        float proj = dot(uPlanetCenter, rayDir);
        float shadowFactor = 1.0;

        // If fragment is behind the planet relative to the Sun
        if (proj > 0.0 && length(vWorldPos) > proj) {
          vec3 closestPoint = rayDir * proj;
          float perpDist = length(uPlanetCenter - closestPoint);
          // Soft penumbra edge
          shadowFactor = smoothstep(uPlanetRadius * 0.94, uPlanetRadius * 1.05, perpDist);
        }

        // Subtle phase brightening
        vec3 litColor = texColor.rgb * mix(0.06, 1.15, shadowFactor);
        gl_FragColor = vec4(litColor, texColor.a);
      }
    `,
  });
}
