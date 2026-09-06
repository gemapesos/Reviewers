import {
  CanvasTexture,
  DoubleSide,
  LinearFilter,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  Vector2,
  Vector4,
  type Texture,
} from "three";
import type { Vec3, Vec4 } from "./types";

const INK_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vDir;
  uniform float uTime;
  uniform vec2 uDrift;
  void main() {
    vec2 d = uDrift * uTime;
    vUv = uv + d;
    vDir = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const INK_FRAGMENT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vDir;
  uniform sampler2D map;
  uniform float uOpacity;
  uniform vec3 uTint;
  uniform vec4 uShelterA, uShelterB, uShelterC;
  uniform vec2 uRes, uShelterShift;
  uniform float uShelterReach;
  float boxDist(vec2 p, vec4 r, vec2 s) {
    if (r.z <= r.x) return 1e3;
    vec2 c = 0.5 * (r.xy + r.zw) * s, h = 0.5 * (r.zw - r.xy) * s;
    float rad = min(min(h.x, h.y), 0.12);
    vec2 d = abs(p - c) - (h - rad);
    return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - rad;
  }
  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }
  void main() {
    vec2 uv = fract(vUv);
    vec4 tex = texture2D(map, uv);
    float edge = smoothstep(0.0, 0.08, uv.x) * smoothstep(1.0, 0.92, uv.x)
               * smoothstep(0.0, 0.10, uv.y) * smoothstep(1.0, 0.88, uv.y);
    float a = tex.a * uOpacity * edge;
    vec2 sc = gl_FragCoord.xy / max(uRes, vec2(1.0));
    sc.y = 1.0 - sc.y;
    sc -= uShelterShift;
    vec2 s = vec2(uRes.x / max(uRes.y, 1.0), 1.0);
    float d = smin(smin(boxDist(sc * s, uShelterA, s), boxDist(sc * s, uShelterB, s), 0.08), boxDist(sc * s, uShelterC, s), 0.08);
    float hide = 1.0 - smoothstep(0.04, uShelterReach, d);
    a *= 1.0 - hide * 0.92;
    if (a < 0.004) discard;
    gl_FragColor = vec4(uTint * tex.rgb, a);
  }
`;

export type InkTextOptions = {
  lines: string[];
  font: string;
  vertical?: boolean;
  fill?: string;
  width?: number;
  height?: number;
};

export function createInkTextTexture(options: InkTextOptions): CanvasTexture {
  const width = options.width ?? (options.vertical ? 1024 : 2048);
  const height = options.height ?? (options.vertical ? 1536 : 1024);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas is required for ink text.");
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = options.fill ?? "#1a120c";
  ctx.textBaseline = "top";

  if (options.vertical) {
    const cols = options.lines.length;
    const colW = width / (cols + 1.4);
    const size = Math.min(92, height / 8);
    ctx.font = `${size}px ${options.font}`;
    ctx.textAlign = "center";
    for (let c = 0; c < cols; c++) {
      const x = width - colW * (c + 0.85);
      const chars = [...options.lines[c]];
      const gap = size * 1.18;
      const startY = (height - chars.length * gap) * 0.22;
      for (let i = 0; i < chars.length; i++) {
        ctx.globalAlpha = 0.72 - i * 0.04;
        ctx.fillText(chars[i], x, startY + i * gap);
      }
    }
  } else {
    const size = Math.min(64, height / (options.lines.length + 3));
    ctx.font = `${size}px ${options.font}`;
    ctx.textAlign = "left";
    const startY = height * 0.18;
    for (let i = 0; i < options.lines.length; i++) {
      ctx.globalAlpha = 0.78 - i * 0.08;
      ctx.fillText(options.lines[i], width * 0.08, startY + i * size * 1.7);
    }
  }

  const texture = new CanvasTexture(canvas);
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export function createInkPlane(
  texture: Texture,
  options: {
    size: [number, number];
    position: Vec3;
    rotation?: Vec3;
    opacity?: number;
    tint?: Vec3;
    drift?: [number, number];
  },
): Mesh {
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    uniforms: {
      map: { value: texture },
      uOpacity: { value: options.opacity ?? 0.085 },
      uTint: { value: options.tint ?? [0.12, 0.08, 0.05] },
      uTime: { value: 0 },
      uDrift: { value: new Vector2(...(options.drift ?? [0.004, 0.0012])) },
      uShelterA: { value: new Vector4() },
      uShelterB: { value: new Vector4() },
      uShelterC: { value: new Vector4() },
      uShelterShift: { value: new Vector2() },
      uShelterReach: { value: 0.2 },
      uRes: { value: new Vector2(1, 1) },
    },
    vertexShader: INK_VERTEX,
    fragmentShader: INK_FRAGMENT,
  });
  const mesh = new Mesh(new PlaneGeometry(options.size[0], options.size[1]), material);
  mesh.position.set(...options.position);
  if (options.rotation) mesh.rotation.set(...options.rotation);
  mesh.frustumCulled = false;
  return mesh;
}

export function setInkShelters(mesh: Mesh, title: Vec4, index: Vec4, kicker: Vec4) {
  const u = (mesh.material as ShaderMaterial).uniforms;
  (u.uShelterA.value as Vector4).set(...title);
  (u.uShelterB.value as Vector4).set(...index);
  (u.uShelterC.value as Vector4).set(...kicker);
}
