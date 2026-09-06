import { mulberry32 } from "@/components/hero/shared/rng";
import type { Vec3 } from "@/components/hero/shared/types";

type MeshBuild = {
  positions: number[];
  normals: number[];
  colors: number[];
  flex: number[];
  uvs: number[];
  indices: number[];
};

function blade(mesh: MeshBuild, origin: Vec3, dir: Vec3, h: number, w: number, flex: number, tint: Vec3) {
  const [ox, oy, oz] = origin;
  const side: Vec3 = [dir[2], 0, -dir[0]];
  const sl = Math.hypot(side[0], side[2]) || 1;
  side[0] /= sl;
  side[2] /= sl;
  const tip: Vec3 = [ox + dir[0] * h * 0.12, oy + h, oz + dir[2] * h * 0.12];
  const b0: Vec3 = [ox - side[0] * w, oy, oz - side[2] * w];
  const b1: Vec3 = [ox + side[0] * w, oy, oz + side[2] * w];
  const n: Vec3 = [dir[2], 0.4, -dir[0]];
  const nl = Math.hypot(n[0], n[1], n[2]) || 1;
  n[0] /= nl;
  n[1] /= nl;
  n[2] /= nl;
  const i = mesh.positions.length / 3;
  for (const [p, f, uv] of [
    [b0, 0, [0, 0]],
    [b1, 0, [1, 0]],
    [tip, flex, [0.5, 1]],
  ] as Array<[Vec3, number, [number, number]]>) {
    mesh.positions.push(p[0], p[1], p[2]);
    mesh.normals.push(n[0], n[1], n[2]);
    mesh.colors.push(tint[0], tint[1], tint[2]);
    mesh.flex.push(f);
    mesh.uvs.push(uv[0], uv[1]);
  }
  mesh.indices.push(i, i + 1, i + 2);
}

export function buildGrass(seed: number, portrait: boolean) {
  const rng = mulberry32(seed);
  const mesh: MeshBuild = { positions: [], normals: [], colors: [], flex: [], uvs: [], indices: [] };
  const count = portrait ? 420 : 640;
  for (let i = 0; i < count; i++) {
    const x = (rng() - 0.5) * 5.4;
    const z = -1.55 - rng() * 2.4;
    const h = 0.12 + rng() * 0.28;
    const lean = (rng() - 0.5) * 0.4;
    const g = 0.22 + rng() * 0.18;
    blade(
      mesh,
      [x, -1.72, z],
      [lean, 1, -0.15 - rng() * 0.2],
      h,
      0.006 + rng() * 0.008,
      0.45 + rng() * 0.55,
      [g * 0.7, g, g * 0.45],
    );
  }
  return {
    positions: new Float32Array(mesh.positions),
    normals: new Float32Array(mesh.normals),
    colors: new Float32Array(mesh.colors),
    flex: new Float32Array(mesh.flex),
    uvs: new Float32Array(mesh.uvs),
    indices: new Uint16Array(mesh.indices),
  };
}
