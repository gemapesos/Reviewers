import type { Vec3 } from "@/components/hero/shared/types";

type MeshBuild = {
  positions: number[];
  normals: number[];
  colors: number[];
  uvs: number[];
  indices: number[];
};

function createMesh(): MeshBuild {
  return { positions: [], normals: [], colors: [], uvs: [], indices: [] };
}

function vert(mesh: MeshBuild, p: Vec3, n: Vec3, c: Vec3, uv: [number, number]) {
  mesh.positions.push(p[0], p[1], p[2]);
  mesh.normals.push(n[0], n[1], n[2]);
  mesh.colors.push(c[0], c[1], c[2]);
  mesh.uvs.push(uv[0], uv[1]);
  return mesh.positions.length / 3 - 1;
}

function quad(mesh: MeshBuild, a: number, b: number, c: number, d: number) {
  mesh.indices.push(a, b, c, a, c, d);
}

function addBox(
  mesh: MeshBuild,
  center: Vec3,
  x: Vec3,
  y: Vec3,
  z: Vec3,
  color: Vec3,
) {
  const hx = x.map((v) => v) as Vec3;
  const hy = y.map((v) => v) as Vec3;
  const hz = z.map((v) => v) as Vec3;
  const nx: Vec3 = [x[0], x[1], x[2]];
  const ny: Vec3 = [y[0], y[1], y[2]];
  const nz: Vec3 = [z[0], z[1], z[2]];
  const nxl = Math.hypot(...nx) || 1;
  const nyl = Math.hypot(...ny) || 1;
  const nzl = Math.hypot(...nz) || 1;
  for (let i = 0; i < 3; i++) {
    nx[i] /= nxl;
    ny[i] /= nyl;
    nz[i] /= nzl;
  }

  const axes: Array<[Vec3, Vec3, Vec3]> = [
    [nx, ny, nz],
    [ny, nz, nx],
    [nz, nx, ny],
  ];
  const half = [hx, hy, hz];
  for (let a = 0; a < 3; a++) {
    const n = axes[a][0];
    const u = half[(a + 1) % 3];
    const v = half[(a + 2) % 3];
    const hn = half[a];
    for (const sign of [-1, 1] as const) {
      const c: Vec3 = [center[0] + hn[0] * sign, center[1] + hn[1] * sign, center[2] + hn[2] * sign];
      const nn: Vec3 = [n[0] * sign, n[1] * sign, n[2] * sign];
      const p00: Vec3 = [c[0] - u[0] - v[0], c[1] - u[1] - v[1], c[2] - u[2] - v[2]];
      const p10: Vec3 = [c[0] + u[0] - v[0], c[1] + u[1] - v[1], c[2] + u[2] - v[2]];
      const p11: Vec3 = [c[0] + u[0] + v[0], c[1] + u[1] + v[1], c[2] + u[2] + v[2]];
      const p01: Vec3 = [c[0] - u[0] + v[0], c[1] - u[1] + v[1], c[2] - u[2] + v[2]];
      const shade: Vec3 = [color[0] * (0.82 + 0.18 * sign), color[1] * (0.82 + 0.18 * sign), color[2] * (0.82 + 0.18 * sign)];
      const i0 = vert(mesh, p00, nn, shade, [0, 0]);
      const i1 = vert(mesh, p10, nn, shade, [1, 0]);
      const i2 = vert(mesh, p11, nn, shade, [1, 1]);
      const i3 = vert(mesh, p01, nn, shade, [0, 1]);
      quad(mesh, i0, i1, i2, i3);
    }
  }
}

function addRoof(
  mesh: MeshBuild,
  origin: Vec3,
  ridge: Vec3,
  out: Vec3,
  width: number,
  depth: number,
  pitch: number,
  curl: number,
  tilesW: number,
  tilesD: number,
  color: Vec3,
) {
  const up: Vec3 = [0, 1, 0];
  const ridgeN = Math.hypot(...ridge) || 1;
  const r: Vec3 = [ridge[0] / ridgeN, ridge[1] / ridgeN, ridge[2] / ridgeN];
  const outN = Math.hypot(out[0], out[2]) || 1;
  const o: Vec3 = [out[0] / outN, 0, out[2] / outN];
  for (const side of [-1, 1]) {
    for (let iw = 0; iw < tilesW; iw++) {
      for (let id = 0; id < tilesD; id++) {
        const u = (iw + 0.5) / tilesW - 0.5;
        const v = (id + 0.5) / tilesD;
        const lift = v * pitch;
        const flare = curl * v * v;
        const cx = origin[0] + r[0] * u * width + o[0] * side * (v * depth) + up[0] * (lift + flare);
        const cy = origin[1] + r[1] * u * width + o[1] * side * (v * depth) + up[1] * (lift + flare);
        const cz = origin[2] + r[2] * u * width + o[2] * side * (v * depth) + up[2] * (lift + flare);
        const slope: Vec3 = [o[0] * side * depth + up[0] * (pitch + 2 * curl * v), pitch + 2 * curl * v, o[2] * side * depth];
        const sl = Math.hypot(...slope) || 1;
        slope[0] /= sl;
        slope[1] /= sl;
        slope[2] /= sl;
        const across: Vec3 = [r[0], r[1], r[2]];
        const bitan: Vec3 = [
          across[1] * slope[2] - across[2] * slope[1],
          across[2] * slope[0] - across[0] * slope[2],
          across[0] * slope[1] - across[1] * slope[0],
        ];
        const bl = Math.hypot(...bitan) || 1;
        bitan[0] /= bl;
        bitan[1] /= bl;
        bitan[2] /= bl;
        const tw = (width / tilesW) * 0.56;
        const td = (depth / tilesD) * 0.62;
        const th = 0.012;
        const edge = v > 0.82 ? 1.15 : 1;
        addBox(
          mesh,
          [cx, cy, cz],
          [across[0] * tw, across[1] * tw, across[2] * tw],
          [bitan[0] * th, bitan[1] * th, bitan[2] * th],
          [slope[0] * td * edge, slope[1] * td * edge, slope[2] * td * edge],
          color,
        );
      }
    }
  }
  addBox(
    mesh,
    origin,
    [r[0] * width * 0.52, r[1] * width * 0.52, r[2] * width * 0.52],
    [0, 0.03, 0],
    [o[0] * 0.04, 0.02, o[2] * 0.04],
    [color[0] * 0.7, color[1] * 0.7, color[2] * 0.7],
  );
  addBox(
    mesh,
    [origin[0], origin[1] + 0.12, origin[2]],
    [r[0] * 0.04, 0, r[2] * 0.04],
    [0, 0.1, 0],
    [o[0] * 0.04, 0, o[2] * 0.04],
    [color[0] * 0.55, color[1] * 0.5, color[2] * 0.45],
  );
}

function addBody(mesh: MeshBuild, origin: Vec3, radius: number, height: number, color: Vec3, segs = 8) {
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2;
    const a1 = ((i + 1) / segs) * Math.PI * 2;
    const x0 = Math.cos(a0) * radius;
    const z0 = Math.sin(a0) * radius;
    const x1 = Math.cos(a1) * radius;
    const z1 = Math.sin(a1) * radius;
    const n0: Vec3 = [Math.cos(a0), 0, Math.sin(a0)];
    const n1: Vec3 = [Math.cos(a1), 0, Math.sin(a1)];
    const p00: Vec3 = [origin[0] + x0, origin[1], origin[2] + z0];
    const p10: Vec3 = [origin[0] + x1, origin[1], origin[2] + z1];
    const p11: Vec3 = [origin[0] + x1, origin[1] + height, origin[2] + z1];
    const p01: Vec3 = [origin[0] + x0, origin[1] + height, origin[2] + z0];
    const i0 = vert(mesh, p00, n0, color, [0, 0]);
    const i1 = vert(mesh, p10, n1, color, [1, 0]);
    const i2 = vert(mesh, p11, n1, color, [1, 1]);
    const i3 = vert(mesh, p01, n0, color, [0, 1]);
    quad(mesh, i0, i1, i2, i3);
  }
}

export type LanternAnchor = { p: Vec3 };

export function buildEaves(portrait: boolean): {
  positions: Float32Array;
  normals: Float32Array;
  colors: Float32Array;
  uvs: Float32Array;
  indices: Uint32Array;
  lanterns: LanternAnchor[];
} {
  const mesh = createMesh();
  const tile: Vec3 = [0.42, 0.22, 0.18];
  const drop = portrait ? 0.35 : 0;
  addRoof(mesh, [1.45, -0.05 - drop, -2.35], [0.92, 0, -0.38], [0.38, 0, 0.92], 2.35, 1.15, 0.42, 0.28, 18, 8, tile);
  addRoof(mesh, [-7.4, -1.1, -26], [1, 0, 0.15], [0, 0, 1], 3.4, 1.6, 0.55, 0.4, 12, 6, [0.22, 0.16, 0.14]);
  addRoof(mesh, [-7.4, -0.05, -26], [1, 0, 0.15], [0, 0, 1], 2.6, 1.25, 0.48, 0.36, 10, 5, [0.24, 0.17, 0.15]);
  addRoof(mesh, [-7.4, 0.85, -26], [1, 0, 0.15], [0, 0, 1], 1.9, 0.95, 0.4, 0.32, 8, 4, [0.26, 0.18, 0.16]);
  addBody(mesh, [-7.4, -2.15, -26], 0.42, 1.15, [0.08, 0.07, 0.07]);
  addBody(mesh, [-7.4, -1.05, -26], 0.32, 1.05, [0.09, 0.08, 0.08]);
  addBody(mesh, [-7.4, 0.05, -26], 0.22, 0.85, [0.1, 0.08, 0.08]);

  const lanterns: LanternAnchor[] = [
    { p: [1.05, -0.42 - drop, -2.15] },
    { p: [1.55, -0.38 - drop, -2.42] },
    { p: [0.72, -0.48 - drop, -1.95] },
  ];

  return {
    positions: new Float32Array(mesh.positions),
    normals: new Float32Array(mesh.normals),
    colors: new Float32Array(mesh.colors),
    uvs: new Float32Array(mesh.uvs),
    indices: new Uint32Array(mesh.indices),
    lanterns,
  };
}
