import * as THREE from "three";

export type DiveSceneState = {
  depth: number; // 0.0 .. 3.0
  velocity: number; // signed dive speed
  noise: boolean;
  paused: boolean;
  pulse: number;
  highlightColor?: number; // optional hex accent when inspecting memory shards
  barrierAlert?: boolean; // Crimson cyberspace alert state (persists after trigger)
  barrierShock?: boolean; // Momentary camera shake & FOV surge while modal is firing
};

export type DiveController = {
  update: (state: DiveSceneState) => void;
  dispose: () => void;
};

/* ==========================================================================
   1. POLAR / CONCENTRIC CYBERSPACE FLOOR & CEILING SHADER
   ========================================================================== */
const POLAR_SEA_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uVelocity;
  uniform float uPulse;
  varying vec2 vUv;
  varying vec2 vWorldXZ;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float wave = sin(pos.x * 0.28 + uTime * 0.9) * cos(pos.y * 0.24 - uTime * 0.7) * 0.45;
    pos.z += wave * (0.6 + abs(uVelocity) * 0.4) + sin(length(pos.xy) * 0.45 - uPulse * 10.0) * uPulse * 0.6;
    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorldXZ = wp.xz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const POLAR_SEA_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uNoise;
  uniform float uPulse;
  uniform float uAlert;
  uniform float uOpacity;
  uniform vec3 uAccent;
  varying vec2 vUv;
  varying vec2 vWorldXZ;

  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  void main() {
    vec2 p = vWorldXZ - vec2(0.0, -24.0);
    float r = length(p);
    float a = atan(p.y, p.x);

    float ringDist = abs(fract(r * 0.26 - uTime * 0.06) - 0.5);
    float ringLine = 1.0 - smoothstep(0.0, 0.045, ringDist);
    float fineRing = 1.0 - smoothstep(0.0, 0.025, abs(fract(r * 1.04) - 0.5));

    float spoke = 1.0 - smoothstep(0.0, 0.028, abs(fract(a / 6.283185 * 36.0) - 0.5));
    spoke *= smoothstep(1.5, 6.0, r);

    vec2 sectorCell = vec2(floor(r * 0.52), floor((a + 3.14159) * 5.0));
    float cellRand = hash21(sectorCell + floor(uTime * 0.4));
    float dataPatch = step(0.84 - uNoise * 0.06, cellRand) * 0.32;

    vec2 g = abs(fract(vWorldXZ * 0.45 - 0.5) - 0.5);
    float cart = (1.0 - smoothstep(0.0, 0.035, min(g.x, g.y))) * 0.16;

    vec3 cyan = vec3(0.0, 0.94, 1.0);
    vec3 white = vec3(0.92, 0.97, 1.0);
    vec3 crimson = vec3(1.0, 0.16, 0.29);
    vec3 baseCol = mix(mix(cyan, uAccent, 0.35), crimson, uAlert);

    vec3 col = baseCol * (ringLine * 0.85 + fineRing * 0.22 + spoke * 0.35 + dataPatch + cart);
    col += white * ringLine * 0.25;
    col += mix(cyan, crimson, 0.5) * uPulse * 0.35;

    float edgeFade = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x)
                   * smoothstep(0.0, 0.16, vUv.y) * smoothstep(1.0, 0.84, vUv.y);
    float alpha = (ringLine * 0.58 + fineRing * 0.14 + spoke * 0.22 + dataPatch + cart) * edgeFade * uOpacity;
    gl_FragColor = vec4(col, alpha);
  }
`;

/* ==========================================================================
   2. CONCENTRIC "INTER-GATE" CIRCULAR DIAL NODE SHADER
   ========================================================================== */
const DIAL_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const DIAL_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uAlert;
  uniform float uSeed;
  uniform vec3 uAccent;
  varying vec2 vUv;
  varying float vDepth;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0) discard;

    float a = atan(p.y, p.x);
    float spin1 = a + uTime * (0.28 + mod(uSeed, 0.45)) * (mod(uSeed * 10.0, 2.0) > 1.0 ? 1.0 : -1.0);
    float spin2 = a - uTime * (0.42 + mod(uSeed * 3.0, 0.35));

    float outerBand = smoothstep(0.015, 0.0, abs(r - 0.82) - 0.085);
    float outerCut = step(-0.55, sin(spin1 + uSeed * 6.0));
    float outerArc = outerBand * outerCut;

    float hairOuter = 1.0 - smoothstep(0.0, 0.014, abs(r - 0.96));

    float tickRing = smoothstep(0.012, 0.0, abs(r - 0.62) - 0.042);
    float ticks = step(0.45, sin(spin2 * 24.0));
    float dialTicks = tickRing * ticks;

    float innerRing = 1.0 - smoothstep(0.0, 0.018, abs(r - 0.42));
    float coreCircle = smoothstep(0.015, 0.0, abs(r - 0.24) - 0.032) * step(-0.2, cos(spin1 * 2.0));

    float barZone = step(abs(p.x), 0.18) * step(p.y, -0.58) * step(-0.88, p.y);
    float microBars = barZone * step(0.45, fract(p.y * 18.0));

    float backing = smoothstep(0.54, 0.44, r) * 0.22;

    vec3 white = vec3(0.95, 0.98, 1.0);
    vec3 cyan = vec3(0.0, 0.94, 1.0);
    vec3 crimson = vec3(1.0, 0.16, 0.29);
    vec3 acid = vec3(0.83, 1.0, 0.0);

    vec3 primary = mix(mix(cyan, uAccent, 0.35), crimson, uAlert);

    vec3 col = vec3(0.02, 0.04, 0.08) * backing;
    col += mix(white, primary, 0.32) * outerArc * 0.95;
    col += primary * (hairOuter * 0.65 + dialTicks * 0.78 + innerRing * 0.85);
    col += white * coreCircle * 0.85;
    col += mix(crimson, acid, step(0.5, fract(uSeed * 7.3))) * microBars * 0.95;

    float distFade = smoothstep(66.0, 7.0, vDepth) * smoothstep(1.8, 5.5, vDepth);
    float alpha = clamp(
      outerArc * 0.78 + hairOuter * 0.45 + dialTicks * 0.55 + innerRing * 0.62 + coreCircle * 0.6 + microBars * 0.75 + backing,
      0.0,
      0.92
    ) * distFade;

    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

/* ==========================================================================
   3. GLITCHING DATA MONOLITH PILLARS (外周を囲むノイズ四角柱)
   ========================================================================== */
const MONOLITH_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const MONOLITH_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uAlert;
  uniform float uNoise;
  uniform vec3 uAccent;
  varying vec2 vUv;
  varying float vDepth;

  float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 19.19);
    return fract(p.x * p.y);
  }

  void main() {
    vec2 cell = floor(vUv * vec2(8.0, 44.0));
    float colSpeed = 2.0 + hash21(vec2(cell.x, 1.0)) * 4.2;
    float drop = fract(vUv.y * 2.4 + uTime * colSpeed * 0.16 + hash21(vec2(cell.x, 7.0)));
    float glyph = step(0.45, hash21(cell + floor(uTime * 3.5)));
    float trail = smoothstep(0.0, 0.78, drop) * glyph;

    // Crisp outer column wireframe edge
    float edgeX = smoothstep(0.055, 0.0, vUv.x) + smoothstep(0.945, 1.0, vUv.x);
    float edgeY = smoothstep(0.025, 0.0, vUv.y) + smoothstep(0.975, 1.0, vUv.y);
    float border = clamp(edgeX + edgeY, 0.0, 1.0);

    // Analog horizontal block-noise glitch tear
    float tear = step(0.90, hash21(vec2(floor(vUv.y * 24.0), floor(uTime * 9.0)))) * uNoise;

    vec3 cyan = vec3(0.0, 0.94, 1.0);
    vec3 white = vec3(0.92, 0.97, 1.0);
    vec3 crimson = vec3(1.0, 0.15, 0.29);
    vec3 baseCol = mix(mix(cyan, uAccent, 0.35), crimson, uAlert);

    vec3 col = baseCol * (trail * 0.68 + border * 0.52 + 0.04);
    col += mix(white, crimson, uAlert) * tear * 0.78;

    float distFade = smoothstep(76.0, 10.0, vDepth) * smoothstep(2.0, 7.0, vDepth);
    float alpha = (trail * 0.34 + border * 0.3 + 0.04 + tear * 0.32) * distFade;
    gl_FragColor = vec4(col, alpha);
  }
`;

/* ==========================================================================
   4. 360° PANORAMIC CYBER-NET DOME WALL (空間全体を包む電脳データ奔流壁)
   ========================================================================== */
const DOME_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const DOME_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uPulse;
  uniform float uAlert;
  uniform float uNoise;
  uniform vec3 uAccent;
  varying vec2 vUv;
  varying float vDepth;

  float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 19.19);
    return fract(p.x * p.y);
  }

  void main() {
    // Cylindrical wrap: vUv.x = circumference, vUv.y = Z-depth along tunnel
    float trackY = vUv.y * 42.0;
    float trackId = floor(trackY);
    float dir = mod(trackId, 2.0) > 0.5 ? 1.0 : -1.0;
    float speed = (0.08 + hash21(vec2(trackId, 3.1)) * 0.22) * dir;

    // Sweeping horizontal data-streams wrapping around the cylinder (Image 3)
    float flowX = fract(vUv.x * 6.0 + uTime * speed);
    float bandMask = smoothstep(0.42, 0.48, abs(fract(trackY) - 0.5));
    float segHash = hash21(vec2(floor(flowX * 18.0), trackId));
    float dataDash = (1.0 - bandMask) * step(0.58, segHash);

    // Thin latitude & longitude net lines
    float latLine = 1.0 - smoothstep(0.0, 0.035, abs(fract(vUv.y * 24.0) - 0.5));
    float lonLine = 1.0 - smoothstep(0.0, 0.022, abs(fract(vUv.x * 32.0) - 0.5));

    // Sweeping optical pulse wave down the tunnel
    float wave = exp(-abs(fract(vUv.y * 2.0 - uTime * 0.28) - 0.5) * 18.0);
    float burstWave = exp(-abs(fract(vUv.y * 3.0 - uPulse * 2.5) - 0.5) * 14.0) * uPulse;

    // Subtle analog block shimmer
    float glitch = step(0.94, hash21(vec2(floor(vUv.x * 24.0), floor(vUv.y * 18.0) + floor(uTime * 5.0)))) * uNoise;

    vec3 cyan = vec3(0.0, 0.94, 1.0);
    vec3 white = vec3(0.92, 0.97, 1.0);
    vec3 crimson = vec3(1.0, 0.16, 0.29);
    vec3 baseCol = mix(mix(cyan, uAccent, 0.35), crimson, uAlert);

    vec3 col = baseCol * (dataDash * 0.55 + latLine * 0.28 + lonLine * 0.14 + wave * 0.45);
    col += white * (dataDash * wave * 0.65 + burstWave * 0.8);
    col += mix(crimson, white, 0.4) * glitch * 0.55;

    float endFade = smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
    float distFade = smoothstep(82.0, 12.0, vDepth);
    float alpha = (dataDash * 0.22 + latLine * 0.12 + lonLine * 0.06 + wave * 0.16 + burstWave * 0.28 + glitch * 0.18) * endFade * distFade;
    gl_FragColor = vec4(col, alpha);
  }
`;

export function createDiveScene(
  container: HTMLElement,
  initial: DiveSceneState,
  onFallback: () => void,
): DiveController | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch {
    onFallback();
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x04060b, 1);
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.display = "block";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x04060b, 0.021);

  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 160);
  camera.position.set(0, 0, 10);

  let state: DiveSceneState = { ...initial };
  let lastPulse = initial.pulse;
  let pulseEnergy = 0;
  let elapsed = 0;
  let lastNow = performance.now();
  let frameId = 0;
  let disposed = false;

  const pointer = new THREE.Vector2(0, 0);
  const pointerTarget = new THREE.Vector2(0, 0);
  const accentColor = new THREE.Color(0x00f0ff);
  const targetAccent = new THREE.Color(0x00f0ff);

  const DEPTH_SPAN = 20;

  // =========================================================================
  // 1. CONCENTRIC POLAR CYBERSPACE FLOOR & CEILING
  // =========================================================================
  const seaUniforms = {
    uTime: { value: 0 },
    uVelocity: { value: 0 },
    uPulse: { value: 0 },
    uNoise: { value: initial.noise ? 1 : 0 },
    uAlert: { value: 0 },
    uOpacity: { value: 0.85 },
    uAccent: { value: accentColor.clone() },
  };

  const seaGeo = new THREE.PlaneGeometry(76, 110, 48, 64);
  const seaMat = new THREE.ShaderMaterial({
    vertexShader: POLAR_SEA_VERTEX,
    fragmentShader: POLAR_SEA_FRAGMENT,
    uniforms: seaUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });

  const seaFloor = new THREE.Mesh(seaGeo, seaMat);
  seaFloor.rotation.x = -Math.PI / 2;
  seaFloor.position.set(0, -6.8, -24);
  scene.add(seaFloor);

  const seaCeiling = new THREE.Mesh(seaGeo, seaMat);
  seaCeiling.rotation.x = Math.PI / 2;
  seaCeiling.position.set(0, 6.8, -24);
  scene.add(seaCeiling);

  // =========================================================================
  // 1B. 360° PANORAMIC CYBER-NET DOME WALL (視界を包む曲面データ奔流壁)
  // =========================================================================
  const domeUniforms = {
    uTime: { value: 0 },
    uPulse: { value: 0 },
    uAlert: { value: 0 },
    uNoise: { value: initial.noise ? 1 : 0 },
    uAccent: { value: accentColor.clone() },
  };
  const domeGeo = new THREE.CylinderGeometry(16.8, 16.8, 98, 64, 1, true);
  const domeMat = new THREE.ShaderMaterial({
    vertexShader: DOME_VERTEX,
    fragmentShader: DOME_FRAGMENT,
    uniforms: domeUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
  });
  const cyberDome = new THREE.Mesh(domeGeo, domeMat);
  cyberDome.rotation.x = Math.PI / 2;
  cyberDome.position.set(0, 0, -28);
  scene.add(cyberDome);

  // =========================================================================
  // 2. OUTER GLITCHING DATA MONOLITH PILLARS (背景外周のノイズ四角柱)
  // =========================================================================
  const monolithGroup = new THREE.Group();
  scene.add(monolithGroup);

  const monolithUniforms = {
    uTime: { value: 0 },
    uAlert: { value: 0 },
    uNoise: { value: initial.noise ? 1 : 0 },
    uAccent: { value: accentColor.clone() },
  };
  const monolithMat = new THREE.ShaderMaterial({
    vertexShader: MONOLITH_VERTEX,
    fragmentShader: MONOLITH_FRAGMENT,
    uniforms: monolithUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });

  const monolithGeo = new THREE.BoxGeometry(1.45, 14.5, 1.45);
  for (let i = 0; i < 14; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const mesh = new THREE.Mesh(monolithGeo, monolithMat);
    // Placed along the outer architectural perimeter so they harmonize cleanly with the circular dials
    const xOffset = side * (9.2 + (i % 3) * 2.4);
    const yOffset = ((i % 3) - 1) * 0.9;
    const zOffset = 1 - i * 5.1;
    mesh.position.set(xOffset, yOffset, zOffset);
    mesh.scale.set(
      0.85 + (i % 3) * 0.25,
      0.95 + (i % 4) * 0.18,
      0.85 + (i % 3) * 0.25,
    );
    monolithGroup.add(mesh);
  }

  // =========================================================================
  // 3. SWEEPING CYLINDRICAL ORBITAL NET BANDS
  // =========================================================================
  const orbitGroup = new THREE.Group();
  scene.add(orbitGroup);

  const orbitRings: { mesh: THREE.Mesh; speed: number }[] = [];
  const orbitGeos: THREE.BufferGeometry[] = [];
  const orbitMats: THREE.MeshBasicMaterial[] = [];

  for (let i = 0; i < 16; i++) {
    const radius = 9.2 + (i % 4) * 2.1;
    const arcLen = Math.PI * (0.9 + (i % 3) * 0.45);
    const tube = i % 3 === 0 ? 0.03 : 0.014;
    const geo = new THREE.TorusGeometry(radius, tube, 6, 128, arcLen);
    const isCrimson = i % 5 === 3;
    const isWhite = i % 4 === 0;
    const mat = new THREE.MeshBasicMaterial({
      color: isCrimson ? 0xff2a4b : isWhite ? 0xdff6ff : 0x00f0ff,
      transparent: true,
      opacity: isCrimson ? 0.32 : isWhite ? 0.28 : 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(geo, mat);
    ring.position.z = 6 - i * 4.5;
    ring.rotation.z = i * 0.85;
    orbitGroup.add(ring);
    orbitRings.push({
      mesh: ring,
      speed: (i % 2 === 0 ? 1 : -1) * (0.08 + (i % 4) * 0.04),
    });
    orbitGeos.push(geo);
    orbitMats.push(mat);
  }

  // =========================================================================
  // 4. FLOATING "INTER-GATE" CONCENTRIC DIAL NODES
  // =========================================================================
  const dialGroup = new THREE.Group();
  scene.add(dialGroup);

  const dialGeo = new THREE.PlaneGeometry(1, 1);
  const dialMaterials: THREE.ShaderMaterial[] = [];
  const dialMeshes: { mesh: THREE.Mesh; baseY: number; phase: number }[] = [];

  const dialCount = 36;
  for (let i = 0; i < dialCount; i++) {
    const seed = (i * 0.6180339) % 1;
    const mat = new THREE.ShaderMaterial({
      vertexShader: DIAL_VERTEX,
      fragmentShader: DIAL_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uAlert: { value: 0 },
        uSeed: { value: seed },
        uAccent: { value: accentColor.clone() },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const mesh = new THREE.Mesh(dialGeo, mat);

    const angle = (i / dialCount) * Math.PI * 6 + seed * 1.4;
    const ringRadius = 4.6 + (i % 5) * 1.65;
    const x = Math.cos(angle) * ringRadius * 1.15;
    const y = Math.sin(angle) * ringRadius * 0.62;
    const z = 4 - (i / dialCount) * 68;
    const size = i % 7 === 0 ? 3.1 : i % 3 === 0 ? 2.0 : 1.2;

    mesh.position.set(x, y, z);
    mesh.scale.setScalar(size);
    mesh.rotation.y = -x * 0.03;
    mesh.rotation.x = y * 0.024;

    dialGroup.add(mesh);
    dialMaterials.push(mat);
    dialMeshes.push({ mesh, baseY: y, phase: seed * Math.PI * 2 });
  }

  // =========================================================================
  // 5. ELECTRIC LASER DATA-BEAMS & LUMINOUS NET PARTICLES
  // =========================================================================
  const streamCount = 140;
  const streamPositions = new Float32Array(streamCount * 2 * 3);
  const streamColors = new Float32Array(streamCount * 2 * 3);
  const streamMeta: { x: number; y: number; z: number; len: number; speed: number }[] = [];

  const cCyan = new THREE.Color(0x00f0ff);
  const cCrimson = new THREE.Color(0xff2a4b);
  const cAcid = new THREE.Color(0xd4ff00);
  const cWhite = new THREE.Color(0xeef8ff);

  for (let i = 0; i < streamCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 3.4 + Math.random() * 12.0;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius * 0.65;
    const z = 14 - Math.random() * 88;
    const len = 2.4 + Math.random() * 5.6;
    const speed = 0.8 + Math.random() * 1.5;
    streamMeta.push({ x, y, z, len, speed });

    const pick =
      i % 9 === 0 ? cCrimson : i % 13 === 0 ? cAcid : i % 2 === 0 ? cWhite : cCyan;
    for (let v = 0; v < 2; v++) {
      const idx = (i * 2 + v) * 3;
      streamPositions[idx] = x;
      streamPositions[idx + 1] = y;
      streamPositions[idx + 2] = z - v * len;
      const fade = v === 0 ? 1.0 : 0.12;
      streamColors[idx] = pick.r * fade;
      streamColors[idx + 1] = pick.g * fade;
      streamColors[idx + 2] = pick.b * fade;
    }
  }

  const streamGeo = new THREE.BufferGeometry();
  streamGeo.setAttribute("position", new THREE.BufferAttribute(streamPositions, 3));
  streamGeo.setAttribute("color", new THREE.BufferAttribute(streamColors, 3));
  const streamMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.76,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const dataStreams = new THREE.LineSegments(streamGeo, streamMat);
  scene.add(dataStreams);

  const particleCount = 950;
  const pPos = new Float32Array(particleCount * 3);
  const pCol = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const r = 2.4 + Math.random() * 18.0;
    const theta = Math.random() * Math.PI * 2;
    pPos[i * 3] = Math.cos(theta) * r;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 16.0;
    pPos[i * 3 + 2] = 16 - Math.random() * 94;

    const pick = i % 11 === 0 ? cCrimson : i % 17 === 0 ? cAcid : i % 2 === 0 ? cCyan : cWhite;
    pCol[i * 3] = pick.r;
    pCol[i * 3 + 1] = pick.g;
    pCol[i * 3 + 2] = pick.b;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  particleGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));
  const particleMat = new THREE.PointsMaterial({
    size: 0.082,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const seaParticles = new THREE.Points(particleGeo, particleMat);
  scene.add(seaParticles);

  // =========================================================================
  // 6. UNIFIED CONCENTRIC LANDMARKS (Option 1: All-Circular GitS Hubs!)
  //    - 120m: Net Trace Portal Ring
  //    - 260m: Gyroscopic Concentric Memory Hub
  //    - 400m: Monumental Multi-Axis Ghost Core Sanctuary
  // =========================================================================
  const landmarkGeos: THREE.BufferGeometry[] = [];
  const landmarkMats: THREE.Material[] = [];

  // 120m Portal Gate
  const portalGroup = new THREE.Group();
  portalGroup.position.set(0, 0, -17.5);
  scene.add(portalGroup);

  const pRing1Geo = new THREE.TorusGeometry(4.4, 0.024, 12, 128);
  const pRing1Mat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.55 });
  const portalRing = new THREE.Mesh(pRing1Geo, pRing1Mat);
  portalGroup.add(portalRing);

  const pRing2Geo = new THREE.TorusGeometry(3.2, 0.018, 12, 96, Math.PI * 1.5);
  const pRing2Mat = new THREE.MeshBasicMaterial({ color: 0xff2a4b, transparent: true, opacity: 0.65 });
  const portalInner = new THREE.Mesh(pRing2Geo, pRing2Mat);
  portalGroup.add(portalInner);
  landmarkGeos.push(pRing1Geo, pRing2Geo);
  landmarkMats.push(pRing1Mat, pRing2Mat);

  // 260m Gyroscopic Concentric Memory Hub (replaces polyhedron)
  const memoryHub = new THREE.Group();
  memoryHub.position.set(-2.4, 0.1, -37.5);
  scene.add(memoryHub);

  const mDialMat = new THREE.ShaderMaterial({
    vertexShader: DIAL_VERTEX,
    fragmentShader: DIAL_FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uAlert: { value: 0 },
      uSeed: { value: 0.27 },
      uAccent: { value: accentColor.clone() },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const mDial = new THREE.Mesh(dialGeo, mDialMat);
  mDial.scale.setScalar(4.8);
  memoryHub.add(mDial);

  const mGyro1Geo = new THREE.TorusGeometry(2.7, 0.022, 8, 96, Math.PI * 1.65);
  const mGyro1Mat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.68 });
  const mGyro1 = new THREE.Mesh(mGyro1Geo, mGyro1Mat);
  mGyro1.rotation.set(0.95, 0.35, 0);
  memoryHub.add(mGyro1);

  const mGyro2Geo = new THREE.TorusGeometry(2.15, 0.018, 8, 96, Math.PI * 1.25);
  const mGyro2Mat = new THREE.MeshBasicMaterial({ color: 0xd4ff00, transparent: true, opacity: 0.62 });
  const mGyro2 = new THREE.Mesh(mGyro2Geo, mGyro2Mat);
  mGyro2.rotation.set(-0.75, 0.8, 0.4);
  memoryHub.add(mGyro2);

  landmarkGeos.push(mGyro1Geo, mGyro2Geo);
  landmarkMats.push(mDialMat, mGyro1Mat, mGyro2Mat);

  // 400m Monumental Multi-Axis Ghost Core Sanctuary (replaces liquid droplet)
  const coreSanctuary = new THREE.Group();
  coreSanctuary.position.set(0, 0, -59.5);
  scene.add(coreSanctuary);

  const cDialMat = new THREE.ShaderMaterial({
    vertexShader: DIAL_VERTEX,
    fragmentShader: DIAL_FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uAlert: { value: 0 },
      uSeed: { value: 0.73 },
      uAccent: { value: accentColor.clone() },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const cDial = new THREE.Mesh(dialGeo, cDialMat);
  cDial.scale.setScalar(8.6);
  coreSanctuary.add(cDial);

  const cRing1Geo = new THREE.TorusGeometry(4.8, 0.035, 10, 128, Math.PI * 1.55);
  const cRing1Mat = new THREE.MeshBasicMaterial({ color: 0xeef8ff, transparent: true, opacity: 0.72 });
  const cRing1 = new THREE.Mesh(cRing1Geo, cRing1Mat);
  cRing1.rotation.set(0.32, 0.28, 0);
  coreSanctuary.add(cRing1);

  const cRing2Geo = new THREE.TorusGeometry(5.6, 0.026, 10, 128, Math.PI * 1.25);
  const cRing2Mat = new THREE.MeshBasicMaterial({ color: 0xff2a4b, transparent: true, opacity: 0.75 });
  const cRing2 = new THREE.Mesh(cRing2Geo, cRing2Mat);
  cRing2.rotation.set(-0.48, 0.42, 0.5);
  coreSanctuary.add(cRing2);

  const cRing3Geo = new THREE.TorusGeometry(3.6, 0.02, 10, 96, Math.PI * 1.75);
  const cRing3Mat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.65 });
  const cRing3 = new THREE.Mesh(cRing3Geo, cRing3Mat);
  cRing3.rotation.set(1.05, -0.35, 0.2);
  coreSanctuary.add(cRing3);

  landmarkGeos.push(cRing1Geo, cRing2Geo, cRing3Geo);
  landmarkMats.push(cDialMat, cRing1Mat, cRing2Mat, cRing3Mat);

  // =========================================================================
  // Resize & Pointer Listeners
  // =========================================================================
  function resize() {
    if (disposed) return;
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  function onPointerMove(event: PointerEvent) {
    const nx = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const ny = -(event.clientY / Math.max(1, window.innerHeight)) * 2 + 1;
    pointerTarget.set(
      Math.max(-1, Math.min(1, nx)),
      Math.max(-1, Math.min(1, ny)),
    );
  }
  window.addEventListener("pointermove", onPointerMove, { passive: true });

  function onVisibilityChange() {
    lastNow = performance.now();
    schedule();
  }
  document.addEventListener("visibilitychange", onVisibilityChange);

  // =========================================================================
  // Frame Update
  // =========================================================================
  let alertBlend = 0;

  function renderFrame(dt: number) {
    elapsed += dt;
    pulseEnergy = Math.max(0, pulseEnergy - dt * 1.15);
    pointer.lerp(pointerTarget, Math.min(1, dt * 5.0));

    alertBlend += ((state.barrierAlert ? 1 : 0) - alertBlend) * Math.min(1, dt * 10);

    if (state.barrierAlert) {
      targetAccent.setHex(0xff1a3c);
    } else if (state.highlightColor !== undefined) {
      targetAccent.setHex(state.highlightColor);
    } else {
      targetAccent.setHex(0x00f0ff);
    }
    accentColor.lerp(targetAccent, Math.min(1, dt * 8.0));

    const targetCamZ = 10 - state.depth * DEPTH_SPAN;
    const speedMag = Math.min(3.5, Math.abs(state.velocity));
    const shakeX = state.barrierShock ? (Math.random() - 0.5) * 0.36 : 0;
    const shakeY = state.barrierShock ? (Math.random() - 0.5) * 0.3 : 0;

    camera.position.z += (targetCamZ - camera.position.z) * Math.min(1, dt * 10);
    camera.position.x = pointer.x * 1.15 + shakeX;
    camera.position.y = pointer.y * 0.72 + Math.sin(elapsed * 0.65) * 0.14 + shakeY;
    camera.rotation.z = -pointer.x * 0.045 + state.velocity * 0.015;
    camera.lookAt(pointer.x * 0.4, pointer.y * 0.25, camera.position.z - 14);

    const targetFov =
      50 + speedMag * 7.5 + pulseEnergy * 5.0 + (state.barrierShock ? 7.0 : 0);
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 8);
      camera.updateProjectionMatrix();
    }

    // Polar floor & ceiling
    seaUniforms.uTime.value = elapsed;
    seaUniforms.uVelocity.value = state.velocity;
    seaUniforms.uPulse.value = state.barrierAlert ? 0.9 : pulseEnergy;
    seaUniforms.uNoise.value =
      state.noise || state.barrierAlert ? (state.barrierAlert ? 1.8 : 1.0) : 0.0;
    seaUniforms.uAlert.value = alertBlend;
    seaUniforms.uOpacity.value = 0.85;
    seaUniforms.uAccent.value.copy(accentColor);

    // 360° Panoramic Cyber-Net Dome Wall
    domeUniforms.uTime.value = elapsed;
    domeUniforms.uPulse.value = state.barrierAlert ? 0.85 : pulseEnergy;
    domeUniforms.uAlert.value = alertBlend;
    domeUniforms.uNoise.value = state.noise || state.barrierAlert ? 1.0 : 0.0;
    domeUniforms.uAccent.value.copy(accentColor);
    cyberDome.rotation.z = elapsed * 0.018;

    // Outer glitching Data Monoliths
    monolithUniforms.uTime.value = elapsed;
    monolithUniforms.uAlert.value = alertBlend;
    monolithUniforms.uNoise.value = state.noise || state.barrierAlert ? 1.0 : 0.0;
    monolithUniforms.uAccent.value.copy(accentColor);

    // Orbital bands
    for (let i = 0; i < orbitRings.length; i++) {
      orbitRings[i].mesh.rotation.z += dt * orbitRings[i].speed;
    }

    // Inter-Gate dials
    for (let i = 0; i < dialMaterials.length; i++) {
      const u = dialMaterials[i].uniforms;
      u.uTime.value = elapsed;
      u.uAlert.value = alertBlend;
      u.uAccent.value.copy(accentColor);
      dialMeshes[i].mesh.position.y =
        dialMeshes[i].baseY + Math.sin(elapsed * 0.55 + dialMeshes[i].phase) * 0.18;
    }

    // Laser data-beams
    const posAttr = streamGeo.getAttribute("position") as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const stretch = 1 + speedMag * 2.4 + pulseEnergy * 1.6;
    const flowDir = state.velocity >= -0.05 ? 1 : -1;

    for (let i = 0; i < streamCount; i++) {
      const m = streamMeta[i];
      m.z += dt * (m.speed * 3.4 + speedMag * 12.5) * flowDir;
      if (m.z > camera.position.z + 12) {
        m.z = camera.position.z - 72 - Math.random() * 14;
      } else if (m.z < camera.position.z - 78) {
        m.z = camera.position.z + 8 + Math.random() * 6;
      }
      const idx = i * 6;
      arr[idx + 2] = m.z;
      arr[idx + 5] = m.z - m.len * stretch;
    }
    posAttr.needsUpdate = true;

    seaParticles.rotation.z = elapsed * 0.025;

    // 120m Portal
    portalRing.rotation.z = elapsed * 0.2;
    portalInner.rotation.z = -elapsed * 0.36;
    portalGroup.scale.setScalar(1 + pulseEnergy * 0.12);

    // 260m Gyroscopic Memory Hub
    mDialMat.uniforms.uTime.value = elapsed;
    mDialMat.uniforms.uAlert.value = alertBlend;
    mDialMat.uniforms.uAccent.value.copy(accentColor);
    mGyro1.rotation.z = elapsed * 0.42;
    mGyro1.rotation.y = 0.35 + pointer.x * 0.25;
    mGyro1Mat.color.copy(accentColor);
    mGyro2.rotation.z = -elapsed * 0.56;
    memoryHub.scale.setScalar(1 + pulseEnergy * 0.14);

    // 400m Monumental Ghost Core Sanctuary
    cDialMat.uniforms.uTime.value = elapsed;
    cDialMat.uniforms.uAlert.value = alertBlend;
    cDialMat.uniforms.uAccent.value.copy(accentColor);
    cRing1.rotation.z = elapsed * 0.22;
    cRing2.rotation.z = -elapsed * 0.32;
    cRing3.rotation.z = elapsed * 0.44;
    coreSanctuary.rotation.y = pointer.x * 0.18;
    coreSanctuary.rotation.x = -pointer.y * 0.14;
    coreSanctuary.scale.setScalar(1 + pulseEnergy * 0.12);

    renderer.render(scene, camera);
  }

  function tick(now: number) {
    frameId = 0;
    if (disposed) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    renderFrame(dt);
    if (!state.paused && !document.hidden) {
      frameId = requestAnimationFrame(tick);
    }
  }

  function schedule() {
    if (disposed) return;
    if (state.paused || document.hidden) {
      if (frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
      renderFrame(0.001);
      return;
    }
    if (!frameId) {
      lastNow = performance.now();
      frameId = requestAnimationFrame(tick);
    }
  }

  renderFrame(0.016);
  schedule();

  return {
    update(next: DiveSceneState) {
      if (next.pulse !== lastPulse) {
        lastPulse = next.pulse;
        pulseEnergy = 1.0;
      }
      state = { ...next };
      schedule();
    },
    dispose() {
      disposed = true;
      if (frameId) cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibilityChange);

      seaGeo.dispose();
      seaMat.dispose();
      domeGeo.dispose();
      domeMat.dispose();
      monolithGeo.dispose();
      monolithMat.dispose();
      orbitGeos.forEach((g) => g.dispose());
      orbitMats.forEach((m) => m.dispose());
      dialGeo.dispose();
      dialMaterials.forEach((m) => m.dispose());
      streamGeo.dispose();
      streamMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      landmarkGeos.forEach((g) => g.dispose());
      landmarkMats.forEach((m) => m.dispose());

      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
