import {
  BoxGeometry,
  Color,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  ShaderMaterial,
  Vector3,
} from "three";
import { mulberry32 } from "@/components/hero/shared/rng";

const WINDOW_VERTEX = /* glsl */ `
  attribute float aSeed;
  varying float vSeed;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vSeed = aSeed;
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  }
`;

const WINDOW_FRAGMENT = /* glsl */ `
  varying float vSeed;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec3 uWarm;
  uniform float uGain;
  void main() {
    float flick = 0.72 + 0.28 * step(0.08, fract(sin(vSeed * 19.17 + floor(uTime * (0.4 + fract(vSeed) * 1.3))) * 43758.5453));
    float frame = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x)
                * smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.88, vUv.y);
    vec3 col = uWarm * flick * uGain;
    gl_FragColor = vec4(col, frame * flick);
  }
`;

export function createSkyline(seed: number): { buildings: Mesh; windows: InstancedMesh; uTime: { value: number }; uGain: { value: number } } {
  const rng = mulberry32(seed);
  const buildingMat = new MeshStandardMaterial({
    color: "#0c1018",
    roughness: 0.92,
    metalness: 0.05,
  });
  const groupGeo = new BoxGeometry(1, 1, 1);
  groupGeo.translate(0, 0.5, 0);
  const count = 18;
  const buildings = new InstancedMesh(groupGeo, buildingMat, count);
  buildings.frustumCulled = false;
  const matrix = new Matrix4();
  const windowAnchors: Array<{ p: Vector3; s: [number, number]; seed: number }> = [];

  for (let i = 0; i < count; i++) {
    const x = -16 + i * 1.85 + (rng() - 0.5) * 0.4;
    const h = 1.4 + rng() * 4.6;
    const w = 0.7 + rng() * 0.9;
    const d = 0.6 + rng() * 0.8;
    const z = -38 - rng() * 10;
    matrix.makeScale(w, h, d);
    matrix.setPosition(x, -2.4, z);
    buildings.setMatrixAt(i, matrix);
    const cols = Math.max(2, Math.floor(w * 4));
    const rows = Math.max(3, Math.floor(h * 3.2));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (rng() > 0.72) continue;
        windowAnchors.push({
          p: new Vector3(x - w * 0.35 + (c / Math.max(1, cols - 1)) * w * 0.7, -2.4 + 0.25 + (r / rows) * (h - 0.3), z + d * 0.51),
          s: [0.08, 0.11],
          seed: rng() * 1000,
        });
      }
    }
  }
  buildings.instanceMatrix.needsUpdate = true;

  const uTime = { value: 0 };
  const uGain = { value: 1 };
  const winMat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime,
      uWarm: { value: new Color("#e8c078") },
      uGain,
    },
    vertexShader: WINDOW_VERTEX,
    fragmentShader: WINDOW_FRAGMENT,
  });
  const windows = new InstancedMesh(new PlaneGeometry(1, 1), winMat, windowAnchors.length);
  windows.frustumCulled = false;
  const seeds = new Float32Array(windowAnchors.length);
  for (let i = 0; i < windowAnchors.length; i++) {
    const a = windowAnchors[i];
    matrix.makeScale(a.s[0], a.s[1], 1);
    matrix.setPosition(a.p);
    windows.setMatrixAt(i, matrix);
    seeds[i] = a.seed;
  }
  windows.geometry.setAttribute("aSeed", new InstancedBufferAttribute(seeds, 1));
  windows.instanceMatrix.needsUpdate = true;

  return { buildings, windows, uTime, uGain };
}
