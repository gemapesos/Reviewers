import { CanvasTexture, SRGBColorSpace } from "three";

export function createBambooLeafAtlas(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas is required for bamboo leaves.");
  ctx.clearRect(0, 0, 256, 256);
  const cells: Array<[number, number]> = [
    [0, 0],
    [128, 0],
    [0, 128],
    [128, 128],
  ];
  for (const [x, y] of cells) {
    ctx.save();
    ctx.translate(x + 64, y + 118);
    ctx.beginPath();
    ctx.moveTo(0, -96);
    ctx.quadraticCurveTo(18, -20, 6, 8);
    ctx.quadraticCurveTo(0, 14, -6, 8);
    ctx.quadraticCurveTo(-18, -20, 0, -96);
    ctx.fillStyle = "#3a5a32";
    ctx.fill();
    ctx.strokeStyle = "rgba(20, 40, 18, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -90);
    ctx.lineTo(0, 4);
    ctx.stroke();
    ctx.restore();
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.generateMipmaps = true;
  return texture;
}
