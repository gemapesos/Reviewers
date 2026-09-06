import {
  CanvasTexture,
  DoubleSide,
  Euler,
  InstancedBufferAttribute,
  InstancedMesh,
  LinearFilter,
  Matrix4,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  Vector3,
} from "three";
import { mulberry32 } from "@/components/hero/shared/rng";
import type { Vec3 } from "@/components/hero/shared/types";

const CARD_VERTEX = /* glsl */ `
  attribute float aCell;
  attribute float aFade;
  varying vec2 vUv;
  varying float vFade;
  void main() {
    vUv = vec2(uv.x * 0.5 + mod(aCell, 2.0) * 0.5, uv.y * 0.5 + floor(aCell / 2.0) * 0.5);
    vFade = aFade;
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  }
`;

const CARD_FRAGMENT = /* glsl */ `
  varying vec2 vUv;
  varying float vFade;
  uniform sampler2D map;
  uniform float uGain;
  void main() {
    vec4 tex = texture2D(map, vUv);
    float a = tex.a * vFade;
    if (a < 0.02) discard;
    vec3 col = tex.rgb * (0.55 + 0.7 * uGain);
    gl_FragColor = vec4(col, a);
  }
`;

function paintCard(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, rng: () => number) {
  ctx.fillStyle = "#1a1e28";
  roundRect(ctx, x + 8, y + 8, w - 16, h - 16, 18);
  ctx.fill();
  ctx.fillStyle = "#3a4458";
  ctx.beginPath();
  ctx.arc(x + 36, y + 36, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2a3448";
  const bars = 2 + Math.floor(rng() * 2);
  for (let i = 0; i < bars; i++) {
    const bw = 70 + rng() * 70;
    roundRect(ctx, x + 58, y + 26 + i * 14, bw, 8, 4);
    ctx.fill();
  }
  if (rng() > 0.35) {
    ctx.fillStyle = rng() > 0.5 ? "#243044" : "#2c3850";
    roundRect(ctx, x + 22, y + 64, w - 44, h - 92, 10);
    ctx.fill();
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createFeedAtlas(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas is required for feed cards.");
  ctx.clearRect(0, 0, 512, 512);
  const rng = mulberry32(0xfeedc0de);
  const cells: Array<[number, number]> = [
    [0, 0],
    [256, 0],
    [0, 256],
    [256, 256],
  ];
  for (const [x, y] of cells) paintCard(ctx, x, y, 256, 256, rng);
  const texture = new CanvasTexture(canvas);
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export type FeedHandle = {
  mesh: InstancedMesh;
  tick: (dt: number, reduced: boolean, origin: Vec3, density: number) => void;
  setGain: (gain: number) => void;
  dispose: () => void;
};

export function createFeed(count: number, origin: Vec3): FeedHandle {
  const atlas = createFeedAtlas();
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    uniforms: { map: { value: atlas }, uGain: { value: 1 } },
    vertexShader: CARD_VERTEX,
    fragmentShader: CARD_FRAGMENT,
  });
  const mesh = new InstancedMesh(new PlaneGeometry(0.22, 0.3), material, count);
  mesh.frustumCulled = false;
  const cells = new Float32Array(count);
  const fades = new Float32Array(count);
  const states = Array.from({ length: count }, (_, i) => ({
    t: i / count,
    cell: i % 4,
    spin: (i * 1.7) % Math.PI,
    drift: ((i * 0.37) % 1) - 0.5,
    lift: 2.4 + (i % 7) * 0.18,
  }));
  const matrix = new Matrix4();
  const quat = new Quaternion();
  const euler = new Euler();
  const pos = new Vector3();
  const scale = new Vector3();
  let spawn: Vec3 = origin;

  mesh.geometry.setAttribute("aCell", new InstancedBufferAttribute(cells, 1));
  mesh.geometry.setAttribute("aFade", new InstancedBufferAttribute(fades, 1));

  function place(density: number) {
    for (let i = 0; i < count; i++) {
      const s = states[i];
      const live = Math.min(1, density);
      const shown = i < Math.floor(count * (0.55 + 0.45 * live));
      const t = s.t;
      const fade = shown ? Math.sin(Math.min(1, t) * Math.PI) : 0;
      fades[i] = fade;
      cells[i] = s.cell;
      pos.set(
        spawn[0] + s.drift * 0.55 * t + 0.12 * t,
        spawn[1] + t * s.lift,
        spawn[2] - t * 1.8 - t * t * 0.4,
      );
      euler.set(t * 0.4, s.spin + t * 0.7, s.drift * 0.3);
      quat.setFromEuler(euler);
      const sc = 0.55 + t * 0.9;
      scale.set(sc, sc, sc);
      matrix.compose(pos, quat, scale);
      mesh.setMatrixAt(i, matrix);
    }
    (mesh.geometry.getAttribute("aFade") as InstancedBufferAttribute).needsUpdate = true;
    (mesh.geometry.getAttribute("aCell") as InstancedBufferAttribute).needsUpdate = true;
    mesh.instanceMatrix.needsUpdate = true;
  }

  place(1);

  return {
    mesh,
    tick: (dt, reduced, nextOrigin, density) => {
      if (!reduced) {
        for (const s of states) {
          s.t += dt * (0.09 + density * 0.04);
          if (s.t > 1) {
            s.t -= 1;
            s.cell = (s.cell + 1 + (Math.random() * 3) | 0) % 4;
            s.spin = Math.random() * Math.PI * 2;
            s.drift = Math.random() - 0.5;
            s.lift = 2.2 + Math.random() * 1.1;
          }
        }
      }
      spawn = nextOrigin;
      place(density);
    },
    setGain: (gain) => {
      material.uniforms.uGain.value = gain;
    },
    dispose: () => {
      mesh.geometry.dispose();
      material.dispose();
      atlas.dispose();
    },
  };
}
