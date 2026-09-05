import * as THREE from "three";
import type { UniverseSettings } from "../components/Universe";

export type UniverseController = {
  update: (settings: UniverseSettings) => void;
  dispose: () => void;
};

const vertexShader = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

// An art-directed, analytic accretion disk and photon ring, not a physical simulation.
const fragmentShader = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uTime;
uniform float uPulse;
uniform float uMode;
uniform float uWarp;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float value = 0.0, amplitude = 0.5;
  for (int i = 0; i < 4; i++) { value += amplitude * noise(p); p = p * 2.03 + 17.3; amplitude *= 0.5; }
  return value;
}
vec3 stars(vec2 uv) {
  vec2 grid = uv * 155.0;
  vec2 id = floor(grid);
  vec2 offset = vec2(hash(id), hash(id + 34.1));
  float d = length(fract(grid) - offset);
  float star = 1.0 - smoothstep(0.012, 0.075, d);
  star *= step(0.978, hash(id + 3.7));
  float twinkle = 0.78 + 0.22 * sin(uTime * 0.45 + hash(id) * 6.28);
  return vec3(0.64, 0.79, 1.0) * star * twinkle;
}
void main() {
  vec2 p = (vUv - 0.5) * vec2(uResolution.x / uResolution.y, 1.0);
  p -= uPointer * 0.035;
  p *= 1.0 - uWarp * 0.24;
  vec3 color = vec3(7.0, 13.0, 25.0) / 255.0;
  color += stars(p + vec2(uTime * 0.001, 0.0));
  float r = length(p);
  float a = -0.23 + sin(uTime * 0.12) * 0.055 + uPointer.x * 0.1;
  vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * p;
  vec3 sky = color;
  if (uMode < 0.999) {
    float radius = 0.202;
    float angle = atan(q.y, q.x);
    vec3 blue = vec3(0.12, 0.43, 1.0);
    vec3 ice = vec3(0.65, 0.85, 1.0);
    // A soft field of scattered light surrounds the event horizon.
    color += blue * exp(-abs(r - radius) * 13.0) * 0.14;
    color += blue * exp(-abs(r - radius) * 36.0) * 0.12;
    float swirl = fbm(vec2(angle * 5.0 + uTime * 0.1, r * 95.0 - uTime * 0.3));
    float ring = exp(-abs(r - radius - (swirl - 0.5) * 0.002) * 390.0);
    float outer = exp(-abs(r - radius - 0.009) * 125.0);
    float brightness = 0.65 + 0.35 * sin(angle + 0.8);
    color += blue * outer * (0.28 + swirl * 0.8) * brightness;
    color += ice * ring * (1.05 + swirl * 0.55) * brightness;
    color *= smoothstep(radius - 0.008, radius - 0.001, r);
    // Tilted disk, with its near side passing in front of the black hole.
    float dr = length(vec2(q.x, q.y * 5.6));
    float da = atan(q.y * 5.6, q.x);
    float disk = exp(-pow((dr - 0.31) * 6.5, 2.0));
    disk *= smoothstep(0.203, 0.247, dr);
    disk *= 1.0 - smoothstep(0.48, 0.72, dr);
    float streak = fbm(vec2(dr * 145.0, da * 3.0 + uTime * 0.23));
    float fine = noise(vec2(dr * 420.0 - uTime * 0.3, da * 8.0 + uTime * 0.15));
    float front = 1.0 - smoothstep(-0.018, 0.012, q.y);
    float visible = max(smoothstep(radius - 0.003, radius + 0.006, r), front);
    float beaming = 0.7 + 0.55 * (1.0 - smoothstep(-0.4, 0.4, q.x));
    vec3 diskColor = mix(blue * 0.55, ice, pow(streak, 1.9));
    color += diskColor * disk * (streak * 1.4 + fine * 0.45) * visible * beaming;
    float spine = exp(-abs(q.y + 0.012) * 190.0) * exp(-abs(q.x) * 3.8);
    color += ice * spine * visible * 0.6;
    float grain = hash(gl_FragCoord.xy) - 0.5;
    color += grain * 0.022 * smoothstep(radius, radius + 0.02, r);
    color = mix(color, sky, uMode);
  }
  color += vec3(0.07, 0.18, 0.45) * exp(-r * 6.0) * 0.5 * uMode;
  // A short tunnel of radial star trails joins the two observations.
  float rayAngle = atan(p.y, p.x);
  float ray = pow(noise(vec2(rayAngle * 110.0, 0.0)), 12.0);
  float travel = pow(0.5 + 0.5 * sin(r * 48.0 - uTime * 22.0), 5.0);
  color += vec3(0.3, 0.65, 1.0) * ray * travel * smoothstep(0.12, 0.55, r) * uWarp * 4.0;
  color += vec3(0.2, 0.48, 1.0) * exp(-abs(r - 0.25 - uWarp * 0.12) * 75.0) * uWarp * 0.35;
  if (uPulse > 0.0) {
    float waveRadius = (1.0 - uPulse) * 0.95;
    color += vec3(0.25, 0.64, 1.0) * exp(-abs(r - waveRadius) * 70.0) * uPulse * 0.55;
  }
  float edge = 1.0 - smoothstep(0.42, 0.76, length((vUv - 0.5) * vec2(1.15, 1.0)));
  color = mix(vec3(7.0, 13.0, 25.0) / 255.0, color, edge);
  gl_FragColor = vec4(color, 1.0);
}`;

// Each bit selects -1 or +1 on an axis: 16 vertices, edges differing in one bit.
const vertices4D = Array.from({ length: 16 }, (_, i) =>
  [0, 1, 2, 3].map((axis) => (i & (1 << axis) ? 1 : -1)),
);
const edges: [number, number][] = [];
for (let i = 0; i < 16; i++)
  for (let axis = 0; axis < 4; axis++)
    if (!(i & (1 << axis))) edges.push([i, i | (1 << axis)]);

export function createUniverse(
  container: HTMLDivElement,
  initial: UniverseSettings,
  onFailure: () => void,
): UniverseController | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "low-power",
    });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  container.appendChild(renderer.domElement);
  let settings = initial;
  let failed = false;
  let visible = true;
  let disposed = false;
  let time = 4;
  let previousTime = 0;
  let lastPulse = initial.pulse;
  let pulse = 0;
  let modeValue = initial.mode === "singularity" ? 0 : 1;
  let modeFrom = modeValue;
  let modeTarget = modeValue;
  let warpProgress = 1;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.z = 7.5;
  const pointer = new THREE.Vector2();
  const uniforms = {
    uResolution: { value: new THREE.Vector2(1, 1) },
    uPointer: { value: new THREE.Vector2() },
    uTime: { value: time },
    uMode: { value: modeValue },
    uWarp: { value: 0 },
    uPulse: { value: 0 },
  };
  const backgroundGeometry = new THREE.PlaneGeometry(2, 2);
  const backgroundMaterial = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    depthTest: false,
    depthWrite: false,
  });
  const background = new THREE.Mesh(backgroundGeometry, backgroundMaterial);
  background.frustumCulled = false;
  background.renderOrder = -1;
  scene.add(background);

  const tesseract = new THREE.Group();
  const edgePositions = new Float32Array(edges.length * 6);
  const edgeColors = new Float32Array(edges.length * 6);
  for (let i = 0; i < edges.length; i++) {
    const color = new THREE.Color(
      (edges[i][0] ^ edges[i][1]) === 8 ? "#448bed" : "#c4ddff",
    );
    color.toArray(edgeColors, i * 6);
    color.toArray(edgeColors, i * 6 + 3);
  }
  const edgeGeometry = new THREE.BufferGeometry();
  edgeGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(edgePositions, 3).setUsage(
      THREE.DynamicDrawUsage,
    ),
  );
  edgeGeometry.setAttribute("color", new THREE.BufferAttribute(edgeColors, 3));
  const edgeMaterial = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.8,
  });
  tesseract.add(new THREE.LineSegments(edgeGeometry, edgeMaterial));
  const nodeGeometry = new THREE.SphereGeometry(0.019, 8, 8);
  const nodeMaterial = new THREE.MeshBasicMaterial({ color: "#a3d5ff" });
  const nodes = vertices4D.map(() => {
    const node = new THREE.Mesh(nodeGeometry, nodeMaterial);
    tesseract.add(node);
    return node;
  });
  scene.add(tesseract);
  const projected = vertices4D.map(() => new THREE.Vector3());

  function projectTesseract() {
    const xw = time * 0.28 + 0.35;
    const yw = time * 0.19 + 0.2;
    vertices4D.forEach(([x, y, z, w], i) => {
      const rotatedX = x * Math.cos(xw) - w * Math.sin(xw);
      const rotatedW = x * Math.sin(xw) + w * Math.cos(xw);
      const rotatedY = y * Math.cos(yw) - rotatedW * Math.sin(yw);
      const finalW = y * Math.sin(yw) + rotatedW * Math.cos(yw);
      const perspective = 2.7 / (3.5 - finalW);
      projected[i].set(
        rotatedX * perspective,
        rotatedY * perspective,
        z * perspective,
      );
      nodes[i].position.copy(projected[i]);
    });
    edges.forEach(([a, b], i) => {
      projected[a].toArray(edgePositions, i * 6);
      projected[b].toArray(edgePositions, i * 6 + 3);
    });
    edgeGeometry.attributes.position.needsUpdate = true;
    edgeGeometry.computeBoundingSphere();
    tesseract.rotation.set(
      0.25 + pointer.y * 0.3,
      time * 0.09 + pointer.x * 0.4,
      -0.12,
    );
  }

  function draw() {
    if (disposed || failed) return;
    uniforms.uTime.value = time;
    uniforms.uMode.value = modeValue;
    uniforms.uWarp.value = Math.sin(warpProgress * Math.PI);
    uniforms.uPulse.value = pulse;
    uniforms.uPointer.value.lerp(pointer, 0.04);
    tesseract.visible = modeValue > 0.001;
    if (tesseract.visible) {
      projectTesseract();
      tesseract.scale.setScalar(0.5 + modeValue * 0.5);
      tesseract.rotation.z += (1 - modeValue) * 1.2;
      edgeMaterial.opacity = modeValue * 0.9;
      nodeMaterial.transparent = true;
      nodeMaterial.opacity = modeValue;
    }
    renderer.render(scene, camera);
  }
  function frame(now: number) {
    const delta = previousTime
      ? Math.min((now - previousTime) / 1000, 0.05)
      : 0;
    previousTime = now;
    time += delta * settings.speed;
    pulse = Math.max(0, pulse - delta * 0.55);
    warpProgress = Math.min(1, warpProgress + delta * 0.85);
    const eased = 1 - Math.pow(1 - warpProgress, 3);
    modeValue = modeFrom + (modeTarget - modeFrom) * eased;
    draw();
  }
  function synchronize() {
    previousTime = 0;
    if (settings.paused || reducedMotion.matches) {
      modeValue = modeTarget;
      modeFrom = modeTarget;
      warpProgress = 1;
      pulse = 0;
    }
    const animate =
      !failed &&
      !settings.paused &&
      !reducedMotion.matches &&
      visible &&
      !document.hidden;
    renderer.setAnimationLoop(animate ? frame : null);
    if (visible && !document.hidden) draw();
  }
  function resize() {
    // Layout dimensions stay stable while the entrance animation scales the scene.
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height);
    uniforms.uResolution.value.set(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    draw();
  }
  function move(event: PointerEvent) {
    if (settings.paused || reducedMotion.matches) return;
    const rect = container.getBoundingClientRect();
    pointer.set(
      (event.clientX - rect.left) / rect.width - 0.5,
      (event.clientY - rect.top) / rect.height - 0.5,
    );
  }
  function leave() {
    pointer.set(0, 0);
  }
  function fail() {
    failed = true;
    renderer.setAnimationLoop(null);
    onFailure();
  }
  renderer.debug.onShaderError = fail;
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    synchronize();
  });
  intersectionObserver.observe(container);
  container.addEventListener("pointermove", move);
  container.addEventListener("pointerleave", leave);
  renderer.domElement.addEventListener("webglcontextlost", fail);
  document.addEventListener("visibilitychange", synchronize);
  reducedMotion.addEventListener("change", synchronize);
  resize();
  synchronize();

  return {
    update(next) {
      if (next.mode !== settings.mode) {
        modeFrom = modeValue;
        modeTarget = next.mode === "singularity" ? 0 : 1;
        warpProgress = 0;
      }
      settings = next;
      if (next.pulse !== lastPulse) {
        lastPulse = next.pulse;
        pulse = !settings.paused && !reducedMotion.matches ? 1 : 0;
      }
      synchronize();
    },
    dispose() {
      disposed = true;
      renderer.setAnimationLoop(null);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      container.removeEventListener("pointermove", move);
      container.removeEventListener("pointerleave", leave);
      renderer.domElement.removeEventListener("webglcontextlost", fail);
      document.removeEventListener("visibilitychange", synchronize);
      reducedMotion.removeEventListener("change", synchronize);
      backgroundGeometry.dispose();
      backgroundMaterial.dispose();
      edgeGeometry.dispose();
      edgeMaterial.dispose();
      nodeGeometry.dispose();
      nodeMaterial.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
