import {
  CanvasTexture,
  DoubleSide,
  LinearFilter,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  Vector3,
} from "three";
import type { Vec3 } from "./types";

const SIL_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vW;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vW = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SIL_FRAGMENT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vW;
  uniform sampler2D map;
  uniform vec3 uBase;
  uniform vec3 uRimCol;
  uniform vec3 uLightPos;
  uniform float uRim;
  void main() {
    vec4 tex = texture2D(map, vUv);
    float a = tex.a;
    if (a < 0.04) discard;
    vec2 texel = vec2(1.0 / 512.0, 1.0 / 1024.0);
    float ax = texture2D(map, vUv + vec2(texel.x * 2.0, 0.0)).a
             - texture2D(map, vUv - vec2(texel.x * 2.0, 0.0)).a;
    float ay = texture2D(map, vUv + vec2(0.0, texel.y * 2.0)).a
             - texture2D(map, vUv - vec2(0.0, texel.y * 2.0)).a;
    vec3 n = normalize(vec3(ax, ay, 0.35));
    vec3 L = normalize(uLightPos - vW);
    float rim = pow(clamp(length(vec2(ax, ay)) * 6.0, 0.0, 1.0), 1.2)
              * max(dot(n, L), 0.0);
    vec3 col = uBase + uRimCol * rim * uRim;
    gl_FragColor = vec4(col, a);
  }
`;

export type SilhouetteKind = "standing-bound" | "seated-phone";

function fill(ctx: CanvasRenderingContext2D, path: () => void) {
  ctx.beginPath();
  path();
  ctx.fill();
}

function drawStandingBound(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#050403";
  const cx = w * 0.5;
  const ground = h * 0.92;
  const headY = h * 0.22;
  const hatY = h * 0.145;

  fill(ctx, () => {
    ctx.ellipse(cx, hatY + 18, 62, 22, 0, 0, Math.PI * 2);
  });
  fill(ctx, () => {
    ctx.ellipse(cx, hatY, 44, 38, 0, 0, Math.PI * 2);
  });
  fill(ctx, () => {
    ctx.moveTo(cx - 78, hatY + 16);
    ctx.quadraticCurveTo(cx, hatY + 38, cx + 78, hatY + 16);
    ctx.quadraticCurveTo(cx, hatY + 8, cx - 78, hatY + 16);
  });
  fill(ctx, () => {
    ctx.ellipse(cx, headY + 28, 36, 42, 0, 0, Math.PI * 2);
  });
  fill(ctx, () => {
    ctx.moveTo(cx - 18, headY + 62);
    ctx.quadraticCurveTo(cx, headY + 78, cx + 18, headY + 62);
    ctx.lineTo(cx + 22, headY + 92);
    ctx.lineTo(cx - 22, headY + 92);
  });
  fill(ctx, () => {
    ctx.moveTo(cx - 92, headY + 108);
    ctx.quadraticCurveTo(cx - 110, headY + 150, cx - 78, headY + 230);
    ctx.lineTo(cx - 48, ground - 8);
    ctx.lineTo(cx + 48, ground - 8);
    ctx.lineTo(cx + 78, headY + 230);
    ctx.quadraticCurveTo(cx + 110, headY + 150, cx + 92, headY + 108);
    ctx.quadraticCurveTo(cx, headY + 92, cx - 92, headY + 108);
  });
  fill(ctx, () => {
    ctx.moveTo(cx - 28, headY + 150);
    ctx.quadraticCurveTo(cx - 8, headY + 168, cx + 6, headY + 188);
    ctx.quadraticCurveTo(cx + 22, headY + 210, cx + 8, headY + 228);
    ctx.quadraticCurveTo(cx - 18, headY + 214, cx - 36, headY + 186);
    ctx.quadraticCurveTo(cx - 48, headY + 164, cx - 28, headY + 150);
  });
  fill(ctx, () => {
    ctx.moveTo(cx + 30, headY + 148);
    ctx.quadraticCurveTo(cx + 48, headY + 166, cx + 38, headY + 196);
    ctx.quadraticCurveTo(cx + 18, headY + 214, cx - 2, headY + 226);
    ctx.quadraticCurveTo(cx + 8, headY + 198, cx + 16, headY + 176);
    ctx.quadraticCurveTo(cx + 20, headY + 158, cx + 30, headY + 148);
  });
  fill(ctx, () => {
    ctx.moveTo(cx - 36, ground - 10);
    ctx.lineTo(cx - 52, ground);
    ctx.lineTo(cx - 18, ground);
    ctx.lineTo(cx - 8, headY + 250);
    ctx.lineTo(cx - 28, headY + 250);
  });
  fill(ctx, () => {
    ctx.moveTo(cx + 12, headY + 250);
    ctx.lineTo(cx + 8, ground);
    ctx.lineTo(cx + 44, ground);
    ctx.lineTo(cx + 36, ground - 10);
    ctx.lineTo(cx + 28, headY + 250);
  });
}

function drawSeatedPhone(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#05060a";
  const cx = w * 0.58;
  const ground = h * 0.9;

  fill(ctx, () => {
    ctx.ellipse(cx + 18, h * 0.34, 34, 38, -0.35, 0, Math.PI * 2);
  });
  fill(ctx, () => {
    ctx.moveTo(cx + 8, h * 0.4);
    ctx.quadraticCurveTo(cx - 10, h * 0.52, cx - 28, h * 0.68);
    ctx.quadraticCurveTo(cx - 8, h * 0.72, cx + 36, h * 0.62);
    ctx.quadraticCurveTo(cx + 48, h * 0.5, cx + 28, h * 0.4);
  });
  fill(ctx, () => {
    ctx.moveTo(cx - 30, h * 0.66);
    ctx.quadraticCurveTo(cx - 70, h * 0.7, cx - 88, ground - 20);
    ctx.lineTo(cx - 40, ground);
    ctx.lineTo(cx + 8, h * 0.7);
  });
  fill(ctx, () => {
    ctx.moveTo(cx - 8, h * 0.68);
    ctx.quadraticCurveTo(cx + 20, h * 0.78, cx + 8, ground);
    ctx.lineTo(cx + 52, ground);
    ctx.quadraticCurveTo(cx + 62, h * 0.74, cx + 28, h * 0.64);
  });
  fill(ctx, () => {
    ctx.moveTo(cx - 6, h * 0.5);
    ctx.quadraticCurveTo(cx - 40, h * 0.56, cx - 52, h * 0.64);
    ctx.quadraticCurveTo(cx - 20, h * 0.62, cx + 10, h * 0.58);
  });
  fill(ctx, () => {
    ctx.moveTo(cx + 22, h * 0.48);
    ctx.quadraticCurveTo(cx - 8, h * 0.55, cx - 36, h * 0.6);
    ctx.quadraticCurveTo(cx - 10, h * 0.66, cx + 18, h * 0.58);
  });
}

export function createSilhouetteTexture(kind: SilhouetteKind): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas is required for silhouettes.");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (kind === "standing-bound") drawStandingBound(ctx, canvas.width, canvas.height);
  else drawSeatedPhone(ctx, canvas.width, canvas.height);

  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const { data, width, height } = image;
  const copy = new Uint8ClampedArray(data);
  const radius = 2;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let a = 0;
      let n = 0;
      for (let oy = -radius; oy <= radius; oy++) {
        for (let ox = -radius; ox <= radius; ox++) {
          const xx = Math.min(width - 1, Math.max(0, x + ox));
          const yy = Math.min(height - 1, Math.max(0, y + oy));
          a += copy[(yy * width + xx) * 4 + 3];
          n += 1;
        }
      }
      data[(y * width + x) * 4 + 3] = a / n;
    }
  }
  ctx.putImageData(image, 0, 0);

  const texture = new CanvasTexture(canvas);
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export function createSilhouetteMesh(
  texture: CanvasTexture,
  options: {
    size: [number, number];
    position: Vec3;
    rotation?: Vec3;
    base?: Vec3;
    rimCol?: Vec3;
    rim?: number;
    lightPos?: Vec3;
  },
): Mesh {
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: true,
    side: DoubleSide,
    uniforms: {
      map: { value: texture },
      uBase: { value: new Vector3(...(options.base ?? [0.02, 0.02, 0.025])) },
      uRimCol: { value: new Vector3(...(options.rimCol ?? [0.35, 0.42, 0.55])) },
      uLightPos: { value: new Vector3(...(options.lightPos ?? [0, 2, 4])) },
      uRim: { value: options.rim ?? 0.35 },
    },
    vertexShader: SIL_VERTEX,
    fragmentShader: SIL_FRAGMENT,
  });
  const mesh = new Mesh(new PlaneGeometry(options.size[0], options.size[1]), material);
  mesh.position.set(...options.position);
  if (options.rotation) mesh.rotation.set(...options.rotation);
  mesh.frustumCulled = false;
  return mesh;
}
