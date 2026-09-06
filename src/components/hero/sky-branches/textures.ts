import {
  CanvasTexture,
  RepeatWrapping,
  SRGBColorSpace,
} from "three";

function hex(channel: number, gain: number): string {
  return Math.round(channel * gain)
    .toString(16)
    .padStart(2, "0");
}

export function createBarkTextures(): { albedo: CanvasTexture; normal: CanvasTexture } {
  const size = 256;
  const albedoCanvas = document.createElement("canvas");
  albedoCanvas.width = albedoCanvas.height = size;
  const ctx = albedoCanvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas is required for bark textures.");
  }

  ctx.fillStyle = "#5a4636";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 48; i++) {
    const x = (i / 48) * size + (Math.random() - 0.5) * 6;
    ctx.strokeStyle = i % 3 === 0 ? "rgba(38, 28, 20, 0.55)" : "rgba(92, 72, 52, 0.35)";
    ctx.lineWidth = 1.2 + Math.random() * 2.4;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 8, size * 0.33, x - 10, size * 0.66, x + 4, size);
    ctx.stroke();
  }

  for (let i = 0; i < 18; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? "rgba(28, 20, 14, 0.18)" : "rgba(140, 112, 78, 0.12)";
    ctx.beginPath();
    ctx.ellipse(
      Math.random() * size,
      Math.random() * size,
      4 + Math.random() * 14,
      10 + Math.random() * 28,
      (Math.random() - 0.5) * 0.4,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }

  const albedo = new CanvasTexture(albedoCanvas);
  albedo.colorSpace = SRGBColorSpace;
  albedo.wrapS = albedo.wrapT = RepeatWrapping;
  albedo.anisotropy = 2;

  const normalCanvas = document.createElement("canvas");
  normalCanvas.width = normalCanvas.height = size;
  const nctx = normalCanvas.getContext("2d");
  if (!nctx) {
    throw new Error("2D canvas is required for bark textures.");
  }
  const height = nctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const ridges =
        0.55 +
        0.28 * Math.sin(x * 0.22 + Math.sin(y * 0.05) * 2.4) +
        0.12 * Math.sin(x * 0.7 + y * 0.11);
      const v = Math.max(0, Math.min(255, ridges * 255));
      const i = (y * size + x) * 4;
      height.data[i] = v;
      height.data[i + 1] = v;
      height.data[i + 2] = v;
      height.data[i + 3] = 255;
    }
  }

  const normalData = nctx.createImageData(size, size);
  const strength = 1.8;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const hL = height.data[(y * size + ((x - 1 + size) % size)) * 4] / 255;
      const hR = height.data[(y * size + ((x + 1) % size)) * 4] / 255;
      const hD = height.data[((((y - 1 + size) % size) * size + x) * 4)] / 255;
      const hU = height.data[((((y + 1) % size) * size + x) * 4)] / 255;
      const nx = (hL - hR) * strength;
      const ny = (hD - hU) * strength;
      const nz = 1;
      const len = Math.hypot(nx, ny, nz) || 1;
      const i = (y * size + x) * 4;
      normalData.data[i] = ((nx / len) * 0.5 + 0.5) * 255;
      normalData.data[i + 1] = ((ny / len) * 0.5 + 0.5) * 255;
      normalData.data[i + 2] = ((nz / len) * 0.5 + 0.5) * 255;
      normalData.data[i + 3] = 255;
    }
  }
  nctx.putImageData(normalData, 0, 0);

  const normal = new CanvasTexture(normalCanvas);
  normal.wrapS = normal.wrapT = RepeatWrapping;
  normal.anisotropy = 1;

  return { albedo, normal };
}

function paintBroadLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  kind: "h" | "y" | "d",
): void {
  const cx = x + 64 + (Math.random() - 0.5) * 8;
  const top = y + 16;
  const bottom = y + 128 - 26;
  const height = bottom - top;
  const scale = 0.42 + 0.08 * Math.random();
  const half = (t: number) =>
    128 *
    scale *
    Math.pow(Math.sin(Math.PI * Math.pow(Math.max(t, 0.01), 0.45) * 0.9), 1.1) *
    (1 - 0.85 * Math.pow(t, 2.5));
  const lobes = 8 + Math.floor(4 * Math.random());
  const lobeAmp = 0.11 + 0.05 * Math.random();
  const sway = (Math.random() - 0.5) * 0.16;
  const noise = () => Array.from({ length: 24 }, () => 0.55 + 0.9 * Math.random());
  const leftN = noise();
  const rightN = noise();
  const leftSeed = Math.random();
  const rightSeed = Math.random();
  const scallop = (t: number, seed: number, table: number[]) => {
    const o = t * lobes + seed;
    const i = ((Math.floor(o) % 24) + 24) % 24;
    const fade = Math.min(1, 5 * t) * Math.min(1, (1 - t) * 6 + 0.1);
    return (
      1 +
      lobeAmp *
        Math.pow(1 - Math.abs(2 * (o - Math.floor(o)) - 1), 0.65) *
        table[i] *
        fade
    );
  };

  const path: Array<[number, number]> = [];
  for (let i = 0; i <= 96; i++) {
    const t = i / 96;
    const bend = sway * Math.sin(Math.PI * t) * 23.04;
    path.push([cx + bend + half(1 - t) * scallop(t, leftSeed, leftN), top + t * height]);
  }
  for (let i = 96; i >= 0; i--) {
    const t = i / 96;
    const bend = sway * Math.sin(Math.PI * t) * 23.04;
    path.push([cx + bend - half(1 - t) * scallop(t, rightSeed, rightN), top + t * height]);
  }

  ctx.beginPath();
  ctx.moveTo(path[0][0], path[0][1]);
  for (const [px, py] of path) ctx.lineTo(px, py);
  ctx.closePath();

  const gradient = ctx.createLinearGradient(0, bottom, 0, top);
  const gain = 0.92 + 0.16 * Math.random();
  if (kind === "y") {
    gradient.addColorStop(0, "#a89a4e");
    gradient.addColorStop(0.55, "#8f8145");
    gradient.addColorStop(1, "#7a6f3c");
  } else {
    gradient.addColorStop(0, `#${hex(139, gain)}${hex(143, gain)}${hex(92, gain)}`);
    gradient.addColorStop(0.55, `#${hex(112, gain)}${hex(120, gain)}${hex(74, gain)}`);
    gradient.addColorStop(1, `#${hex(91, gain)}${hex(101, gain)}${hex(64, gain)}`);
  }
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.save();
  ctx.clip();

  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = Math.random() < 0.5 ? "rgba(70,102,44,0.10)" : "rgba(178,204,110,0.10)";
    ctx.beginPath();
    ctx.arc(x + 128 * Math.random(), top + Math.random() * height, 5 + 18 * Math.random(), 0, 7);
    ctx.fill();
  }

  const vein = (ax: number, ay: number, bx: number, by: number, width: number) => {
    ctx.strokeStyle = "rgba(58,84,36,0.55)";
    ctx.lineWidth = width + 0.8;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo((ax + bx) / 2 + (bx - ax) * 0.12, (ay + by) / 2, bx, by);
    ctx.stroke();
    ctx.strokeStyle = "rgba(196,216,140,0.8)";
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo((ax + bx) / 2 + (bx - ax) * 0.12, (ay + by) / 2, bx, by);
    ctx.stroke();
  };

  vein(cx, bottom + 8, cx, top + 4, 1.6);
  for (let i = 0; i < 6; i++) {
    const t = 0.12 + 0.15 * i;
    const yy = bottom - t * height;
    const w = 0.94 * half(t);
    vein(cx, yy, cx + w, yy - 0.13 * height, 1);
    vein(cx, yy, cx - w, yy - 0.13 * height, 1);
  }
  ctx.restore();

  if (kind === "d") {
    for (let i = 0; i < 3; i++) {
      const t = 0.22 + 0.6 * Math.random();
      const hole = i === 2;
      const side = Math.random() < 0.5 ? 1 : -1;
      const hx = hole ? cx + (Math.random() - 0.5) * half(0.5) : cx + side * half(1 - t) * 0.85;
      const hy = top + t * height;
      const r = hole ? 3 + 4 * Math.random() : 6 + 9 * Math.random();
      ctx.fillStyle = "rgba(122,84,44,0.6)";
      ctx.beginPath();
      ctx.arc(hx, hy, r + 2.5, 0, 7);
      ctx.fill();
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(hx, hy, r, 0, 7);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    }
  }

  ctx.strokeStyle = "#7d7a4a";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx, bottom + 2);
  ctx.lineTo(cx, y + 128 - 3);
  ctx.stroke();
  ctx.strokeStyle = "#96905c";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, bottom + 2);
  ctx.lineTo(cx, y + 128 - 3);
  ctx.stroke();
}

function paintBud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  index: number,
): void {
  const w = 64 * (0.36 + (index % 2) * 0.06);
  const h = 64 * (0.78 + 0.08 * (index >> 1));
  const cx = x + 32;
  const cy = y + 58.88;
  const gradient = ctx.createLinearGradient(0, cy, 0, cy - h);
  gradient.addColorStop(0, index % 2 ? "#6b4d36" : "#7a5a40");
  gradient.addColorStop(0.55, "#8a7448");
  gradient.addColorStop(1, index >> 1 ? "#b5b060" : "#a8ad5a");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.bezierCurveTo(cx - 0.62 * w, cy - 0.25 * h, cx - 0.5 * w, cy - 0.85 * h, cx, cy - h);
  ctx.bezierCurveTo(cx + 0.5 * w, cy - 0.85 * h, cx + 0.62 * w, cy - 0.25 * h, cx, cy);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(60,40,25,0.55)";
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = "rgba(255,240,190,0.22)";
  ctx.beginPath();
  ctx.ellipse(cx - 0.16 * w, cy - 0.55 * h, 0.14 * w, 0.3 * h, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function createLeafAtlas(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas is required for the leaf atlas.");
  }
  ctx.clearRect(0, 0, 256, 256);
  const kinds: Array<"h" | "y" | "d"> = ["h", "h", "y", "d"];
  const cells: Array<[number, number]> = [
    [0, 0],
    [128, 0],
    [0, 128],
    [128, 128],
  ];
  cells.forEach(([x, y], i) => paintBroadLeaf(ctx, x, y, kinds[i]));
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 1;
  texture.generateMipmaps = true;
  return texture;
}

export function createBudAtlas(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas is required for the bud atlas.");
  }
  ctx.clearRect(0, 0, 128, 128);
  const cells: Array<[number, number]> = [
    [0, 0],
    [64, 0],
    [0, 64],
    [64, 64],
  ];
  cells.forEach(([x, y], i) => paintBud(ctx, x, y, i));
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 1;
  texture.generateMipmaps = true;
  return texture;
}
