import * as THREE from 'three';

export function createSolarSurfaceMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uCoreColor: { value: new THREE.Color('#FFFBE8') },
      uMidColor: { value: new THREE.Color('#F79E28') },
      uLimbColor: { value: new THREE.Color('#C4420E') },
      uSunspotColor: { value: new THREE.Color('#3B1105') },
    },
    vertexShader: `
      varying vec3 vNormalObj;
      varying vec3 vViewNormal;
      varying vec3 vViewDir;

      void main() {
        vNormalObj = normalize(position);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uCoreColor;
      uniform vec3 uMidColor;
      uniform vec3 uLimbColor;
      uniform vec3 uSunspotColor;

      varying vec3 vNormalObj;
      varying vec3 vViewNormal;
      varying vec3 vViewDir;

      float hash3(vec3 p) {
        p = fract(p * vec3(443.897, 441.423, 437.195));
        p += dot(p, p.yzx + 19.19);
        return fract((p.x + p.y) * p.z);
      }

      float noise3(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);

        return mix(
          mix(
            mix(hash3(i + vec3(0.0, 0.0, 0.0)), hash3(i + vec3(1.0, 0.0, 0.0)), f.x),
            mix(hash3(i + vec3(0.0, 1.0, 0.0)), hash3(i + vec3(1.0, 1.0, 0.0)), f.x),
            f.y
          ),
          mix(
            mix(hash3(i + vec3(0.0, 0.0, 1.0)), hash3(i + vec3(1.0, 0.0, 1.0)), f.x),
            mix(hash3(i + vec3(0.0, 1.0, 1.0)), hash3(i + vec3(1.0, 1.0, 1.0)), f.x),
            f.y
          ),
          f.z
        );
      }

      float fbm(vec3 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 5; i++) {
          v += a * noise3(p);
          p = p * 2.05 + vec3(0.13, -0.17, 0.21);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 n = normalize(vNormalObj);
        float t = uTime * 0.14;

        // Multi-scale boiling plasma convection cells (granulation & supergranulation)
        vec3 warp = vec3(
          fbm(n * 3.2 + vec3(t, -t * 0.7, 0.0)),
          fbm(n * 3.2 + vec3(0.0, t * 0.8, -t)),
          fbm(n * 3.2 + vec3(-t * 0.6, 0.0, t))
        );

        float superGranules = fbm(n * 5.5 + warp * 1.45 + vec3(t * 0.4));
        float fineGranules = fbm(n * 18.0 - warp * 1.1 + vec3(-t * 0.9));
        float convection = superGranules * 0.62 + fineGranules * 0.38;

        // Magnetic sunspot active belts (concentrated in solar activity latitudes)
        float latBand = exp(-pow((abs(n.y) - 0.28) / 0.26, 2.0));
        float activeField = fbm(n * 4.4 + vec3(0.0, 0.0, t * 0.25)) * latBand;

        // Sunspot umbra & penumbra
        float spotMask = smoothstep(0.56, 0.69, activeField);
        float umbraMask = smoothstep(0.63, 0.72, activeField);

        // Bright magnetic faculae / flare filaments surrounding active regions
        float faculae = smoothstep(0.47, 0.57, activeField) * (1.0 - spotMask) * fineGranules;

        // Physical solar limb darkening (Eddington approximation)
        float mu = clamp(dot(normalize(vViewNormal), normalize(vViewDir)), 0.0, 1.0);
        float limbFactor = pow(mu, 0.52);

        vec3 plasma = mix(uLimbColor, uMidColor, smoothstep(0.15, 0.72, convection * 0.65 + limbFactor * 0.55));
        plasma = mix(plasma, uCoreColor, smoothstep(0.58, 0.96, convection * 0.5 + limbFactor * 0.65));

        // Apply sunspots & bright faculae
        plasma = mix(plasma, uMidColor * 0.65, spotMask * 0.75);
        plasma = mix(plasma, uSunspotColor, umbraMask * 0.9);
        plasma += uCoreColor * faculae * 0.65;

        // Chromospheric rim brilliance
        float chromosphere = pow(1.0 - mu, 3.6);
        plasma += vec3(1.0, 0.52, 0.14) * chromosphere * 0.65;

        // Controlled HDR radiance for ACES Filmic tone mapping
        gl_FragColor = vec4(plasma * 1.38, 1.0);
      }
    `,
  });
}

// FrontSide grazing-angle Fresnel rim: 0.0 at center (no surface washout), luminous at sunlit limb
export function createInnerRimAtmosphereMaterial(
  dayColorHex: string,
  rimColorHex: string,
  intensity = 0.75,
  power = 3.8
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
    uniforms: {
      uDayColor: { value: new THREE.Color(dayColorHex) },
      uRimColor: { value: new THREE.Color(rimColorHex) },
      uIntensity: { value: intensity },
      uPower: { value: power },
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

      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      varying vec3 vViewNormal;
      varying vec3 vViewDir;

      void main() {
        float ndotv = clamp(dot(normalize(vViewNormal), normalize(vViewDir)), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, uPower);

        vec3 toSun = normalize(-vWorldPos);
        float sunAlignment = dot(normalize(vWorldNormal), toSun);
        float dayFactor = smoothstep(-0.32, 0.68, sunAlignment);

        vec3 scatterColor = mix(uRimColor, uDayColor, dayFactor);
        float directionalMask = mix(0.24, 1.0, dayFactor);

        gl_FragColor = vec4(scatterColor, fresnel * uIntensity * directionalMask);
      }
    `,
  });
}

// BackSide outer atmospheric/coronal glow: peaks behind planet limb and fades cleanly to 0 at sphere boundary
export function createOuterHaloAtmosphereMaterial(
  dayColorHex: string,
  rimColorHex: string,
  intensity = 0.55,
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
      uniform float uIsSun;

      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      varying vec3 vViewNormal;
      varying vec3 vViewDir;

      void main() {
        // On BackSide, -vViewNormal points toward camera at center (1.0) and perpendicular at outer sphere edge (0.0)
        float radial = clamp(dot(-normalize(vViewNormal), normalize(vViewDir)), 0.0, 1.0);
        float halo = pow(radial, uIsSun > 0.5 ? 2.6 : 3.4);

        if (uIsSun > 0.5) {
          gl_FragColor = vec4(uDayColor, halo * uIntensity);
          return;
        }

        vec3 toSun = normalize(-vWorldPos);
        float sunAlignment = dot(-normalize(vWorldNormal), toSun);
        float dayFactor = smoothstep(-0.35, 0.7, sunAlignment);

        vec3 glowColor = mix(uRimColor, uDayColor, dayFactor);
        float directionalMask = mix(0.22, 1.0, dayFactor);

        gl_FragColor = vec4(glowColor, halo * uIntensity * directionalMask);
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
        vec2 centered = vUv * 2.0 - 1.0;
        float dist = length(centered);
        float radialCoord = clamp((dist - 0.56) / 0.44, 0.0, 1.0);

        vec4 texColor = texture2D(uMap, vec2(radialCoord, 0.5));
        if (texColor.a < 0.01) discard;

        // Analytical planet shadow projection onto rings from central Sun at (0, 0, 0)
        vec3 rayDir = normalize(vWorldPos);
        float proj = dot(uPlanetCenter, rayDir);
        float shadowFactor = 1.0;

        if (proj > 0.0 && length(vWorldPos) > proj) {
          vec3 closestPoint = rayDir * proj;
          float perpDist = length(uPlanetCenter - closestPoint);
          shadowFactor = smoothstep(uPlanetRadius * 0.94, uPlanetRadius * 1.06, perpDist);
        }

        // Lit ring particles scatter sunlight warmly; shadowed arc retains subtle starlight translucency
        vec3 litColor = texColor.rgb * mix(0.14, 1.32, shadowFactor);
        gl_FragColor = vec4(litColor, texColor.a);
      }
    `,
  });
}
