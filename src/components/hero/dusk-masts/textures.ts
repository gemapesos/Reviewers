import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";

export function createMetalTextures(): { albedo: CanvasTexture; normal: CanvasTexture } {
  const size = 256;
  const albedoCanvas = document.createElement("canvas");
  albedoCanvas.width = albedoCanvas.height = size;
  const ctx = albedoCanvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas is required for metal textures.");
  }

  const wash = ctx.createLinearGradient(0, 0, size, size);
  wash.addColorStop(0, "#3a3e46");
  wash.addColorStop(0.45, "#2c3038");
  wash.addColorStop(1, "#24262c");
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 36; i++) {
    const y = (i / 36) * size + (Math.random() - 0.5) * 4;
    ctx.strokeStyle = i % 4 === 0 ? "rgba(18, 20, 24, 0.45)" : "rgba(90, 96, 108, 0.18)";
    ctx.lineWidth = 0.7 + Math.random() * 1.4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(size * 0.33, y + 6, size * 0.66, y - 7, size, y + 2);
    ctx.stroke();
  }

  for (let i = 0; i < 22; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? "rgba(12, 12, 14, 0.2)" : "rgba(160, 140, 100, 0.08)";
    ctx.beginPath();
    ctx.ellipse(
      Math.random() * size,
      Math.random() * size,
      3 + Math.random() * 10,
      8 + Math.random() * 18,
      (Math.random() - 0.5) * 0.5,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }

  for (let i = 0; i < 28; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.fillStyle = "rgba(70, 74, 82, 0.55)";
    ctx.beginPath();
    ctx.arc(x, y, 1.4 + Math.random(), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(200, 204, 214, 0.25)";
    ctx.beginPath();
    ctx.arc(x - 0.4, y - 0.4, 0.6, 0, Math.PI * 2);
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
    throw new Error("2D canvas is required for metal textures.");
  }
  const height = nctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const ridges =
        0.52 +
        0.22 * Math.sin(y * 0.28 + Math.sin(x * 0.05) * 1.8) +
        0.1 * Math.sin(x * 0.55 + y * 0.09);
      const v = Math.max(0, Math.min(255, ridges * 255));
      const i = (y * size + x) * 4;
      height.data[i] = v;
      height.data[i + 1] = v;
      height.data[i + 2] = v;
      height.data[i + 3] = 255;
    }
  }

  const normalData = nctx.createImageData(size, size);
  const strength = 1.6;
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

export function createInsulatorAtlas(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas is required for insulator textures.");
  }
  ctx.clearRect(0, 0, 128, 128);

  const cells: Array<[number, number, string, string]> = [
    [0, 0, "#d8c8b0", "#8a6a4a"],
    [64, 0, "#c8b090", "#6a4a32"],
    [0, 64, "#e0d4c0", "#9a7a58"],
    [64, 64, "#bca88c", "#5a4030"],
  ];

  for (const [x, y, light, dark] of cells) {
    const cx = x + 32;
    const cy = y + 34;
    const g = ctx.createLinearGradient(cx, y + 8, cx, y + 58);
    g.addColorStop(0, light);
    g.addColorStop(0.55, dark);
    g.addColorStop(1, light);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 18, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(40, 28, 18, 0.45)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = "rgba(255, 240, 210, 0.28)";
    ctx.beginPath();
    ctx.ellipse(cx - 5, cy - 6, 6, 8, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = dark;
    ctx.fillRect(cx - 2.2, y + 8, 4.4, 16);
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 1;
  texture.generateMipmaps = true;
  return texture;
}
