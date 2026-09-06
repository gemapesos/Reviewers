import type { FittingAnchor, MastPart, Vec3 } from "./types";

type Rng = () => number;

function mulberry32(seed: number): Rng {
  let t = seed >>> 0;
  return () => {
    t |= 0;
    const next = Math.imul((t = (t + 0x6d2b79f5) | 0) ^ (t >>> 15), 1 | t);
    const mixed = (next + Math.imul(next ^ (next >>> 7), 61 | next)) ^ next;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 0x100000000;
  };
}

function add(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function sub(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function scale(a: Vec3, s: number): Vec3 {
  return [a[0] * s, a[1] * s, a[2] * s];
}

function mixV(a: Vec3, b: Vec3, t: number): Vec3 {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

const UP: Vec3 = [0, 1, 0];

type MeshBuild = {
  positions: number[];
  normals: number[];
  colors: number[];
  flex: number[];
  uvs: number[];
  indices: number[];
  fittings: FittingAnchor[];
  vert: (p: Vec3, n: Vec3, c: Vec3, flex: number, uv?: [number, number]) => number;
  tri: (a: number, b: number, c: number) => void;
};

type ArmLevel = {
  left: Vec3;
  right: Vec3;
  flex: number;
};

type ArmPick = {
  levels: ArmLevel[];
  peak: Vec3;
};

function createMesh(): MeshBuild {
  return {
    positions: [],
    normals: [],
    colors: [],
    flex: [],
    uvs: [],
    indices: [],
    fittings: [],
    vert(p, n, c, flex, uv) {
      this.positions.push(p[0], p[1], p[2]);
      this.normals.push(n[0], n[1], n[2]);
      this.colors.push(c[0], c[1], c[2]);
      this.flex.push(flex);
      this.uvs.push(uv ? uv[0] : 0.5, uv ? uv[1] : 0);
      return this.positions.length / 3 - 1;
    },
    tri(a, b, c) {
      this.indices.push(a, b, c);
    },
  };
}

function finish(mesh: MeshBuild): MastPart {
  const verts = mesh.positions.length / 3;
  return {
    positions: new Float32Array(mesh.positions),
    normals: new Float32Array(mesh.normals),
    colors: new Float32Array(mesh.colors),
    flex: new Float32Array(mesh.flex),
    uvs: new Float32Array(mesh.uvs),
    indices: new (verts > 65535 ? Uint32Array : Uint16Array)(mesh.indices),
    fittings: mesh.fittings,
  };
}

function addCylinder(
  mesh: MeshBuild,
  a: Vec3,
  b: Vec3,
  ra: number,
  rb: number,
  radial: number,
  color: Vec3,
  flexA: number,
  flexB: number,
) {
  const along = normalize(sub(b, a));
  let side = cross(along, UP);
  if (Math.hypot(side[0], side[1], side[2]) < 1e-5) side = [1, 0, 0];
  side = normalize(side);
  const up = normalize(cross(side, along));
  const ringA: number[] = [];
  const ringB: number[] = [];
  for (let i = 0; i < radial; i++) {
    const t = (i / radial) * Math.PI * 2;
    const c = Math.cos(t);
    const s = Math.sin(t);
    const n = normalize(add(scale(side, c), scale(up, s)));
    const u: [number, number] = [i / radial, 0];
    ringA.push(mesh.vert(add(a, scale(n, ra)), n, color, flexA, u));
    ringB.push(mesh.vert(add(b, scale(n, rb)), n, color, flexB, [u[0], 1]));
  }
  for (let i = 0; i < radial; i++) {
    const j = (i + 1) % radial;
    mesh.tri(ringA[i], ringB[i], ringA[j]);
    mesh.tri(ringA[j], ringB[i], ringB[j]);
  }
}

function addBox(
  mesh: MeshBuild,
  center: Vec3,
  along: Vec3,
  halfLen: number,
  halfW: number,
  halfD: number,
  color: Vec3,
  flex: number,
) {
  const axis = normalize(along);
  let side = cross(axis, UP);
  if (Math.hypot(side[0], side[1], side[2]) < 1e-5) side = [1, 0, 0];
  side = normalize(side);
  const up = normalize(cross(side, axis));
  const hx = [-1, 1];
  const hy = [-1, 1];
  const hz = [-1, 1];
  const corners: number[] = [];
  for (const iz of hz) {
    for (const iy of hy) {
      for (const ix of hx) {
        const p = add(
          add(add(center, scale(axis, ix * halfLen)), scale(side, iy * halfW)),
          scale(up, iz * halfD),
        );
        const n = normalize(add(add(scale(axis, ix), scale(side, iy)), scale(up, iz)));
        corners.push(mesh.vert(p, n, color, flex, [ix * 0.5 + 0.5, iy * 0.5 + 0.5]));
      }
    }
  }
  const faces = [
    [0, 1, 3, 2],
    [4, 6, 7, 5],
    [0, 4, 5, 1],
    [2, 3, 7, 6],
    [0, 2, 6, 4],
    [1, 5, 7, 3],
  ];
  for (const [a, b, c, d] of faces) {
    mesh.tri(corners[a], corners[b], corners[c]);
    mesh.tri(corners[a], corners[c], corners[d]);
  }
}

function steel(rng: Rng, warm = 0): Vec3 {
  const g = 0.34 + 0.12 * rng();
  return [g * (0.88 + 0.08 * warm), g * (0.9 + 0.04 * warm), g * 0.96];
}

function wireCol(rng: Rng): Vec3 {
  const g = 0.2 + 0.08 * rng();
  return [g * 0.9, g * 0.92, g];
}

function addInsulator(
  mesh: MeshBuild,
  hang: Vec3,
  down: Vec3,
  flex: number,
  rng: Rng,
): Vec3 {
  const dir = normalize(down);
  const tip = add(hang, scale(dir, 0.085));
  addCylinder(mesh, hang, tip, 0.007, 0.004, 4, steel(rng, 0.2), flex, flex + 0.05);
  const mid = add(hang, scale(dir, 0.04));
  addCylinder(mesh, add(mid, scale(dir, -0.012)), add(mid, scale(dir, 0.012)), 0.013, 0.013, 5, [0.16, 0.14, 0.12], flex, flex);
  mesh.fittings.push({ p: mid, axis: dir, size: 0.03, flex });
  return tip;
}

function addLatticeMast(
  mesh: MeshBuild,
  origin: Vec3,
  height: number,
  half: number,
  lean: Vec3,
  rng: Rng,
): ArmPick {
  const up = normalize(add(UP, lean));
  let side = normalize(cross(up, [0.15, 0, 1]));
  const fwd = normalize(cross(side, up));
  side = normalize(cross(up, fwd));
  const legs = 4;
  const bays = 8;
  const topHalf = half * 0.22;
  const ring = (t: number): Vec3[] => {
    const w = half + (topHalf - half) * t;
    const c = add(origin, scale(up, height * t));
    const pts: Vec3[] = [];
    for (let i = 0; i < legs; i++) {
      const a = (i / legs) * Math.PI * 2 + Math.PI / 4;
      pts.push(add(c, add(scale(side, Math.cos(a) * w), scale(fwd, Math.sin(a) * w * 0.72))));
    }
    return pts;
  };

  const rings: Vec3[][] = [];
  for (let i = 0; i <= bays; i++) rings.push(ring(i / bays));

  for (let i = 0; i < legs; i++) {
    for (let b = 0; b < bays; b++) {
      const flex0 = 0.06 + 0.5 * (b / bays);
      const flex1 = 0.06 + 0.5 * ((b + 1) / bays);
      addCylinder(mesh, rings[b][i], rings[b + 1][i], 0.01, 0.006, 4, steel(rng), flex0, flex1);
    }
  }

  for (let b = 0; b <= bays; b++) {
    const t = b / bays;
    const flex = 0.08 + 0.48 * t;
    const r = 0.0048 - 0.0014 * t;
    for (let i = 0; i < legs; i++) {
      addCylinder(mesh, rings[b][i], rings[b][(i + 1) % legs], r, r, 3, steel(rng, 0.1), flex, flex);
      if (b < bays) {
        addCylinder(
          mesh,
          rings[b][i],
          rings[b + 1][(i + 1) % legs],
          r * 0.8,
          r * 0.8,
          3,
          steel(rng, 0.12),
          flex,
          flex + 0.06,
        );
      }
    }
  }

  const armTs = [0.48, 0.66, 0.82, 0.96];
  const levels: ArmLevel[] = [];
  for (const t of armTs) {
    const c = add(origin, scale(up, height * t));
    const span = half * (2.55 - 0.45 * t);
    const a = add(c, scale(side, -span));
    const b = add(c, scale(side, span));
    const flex = 0.16 + 0.55 * t;
    addBox(mesh, c, side, span, 0.006, 0.005, steel(rng, 0.15), flex);
    addCylinder(mesh, a, b, 0.0036, 0.0036, 3, steel(rng, 0.2), flex, flex);
    const brace = add(c, scale(up, -0.06));
    addCylinder(mesh, a, brace, 0.003, 0.003, 3, steel(rng), flex, flex);
    addCylinder(mesh, b, brace, 0.003, 0.003, 3, steel(rng), flex, flex);
    levels.push({
      left: addInsulator(mesh, a, [0, -1, 0.08], flex, rng),
      right: addInsulator(mesh, b, [0, -1, -0.08], flex, rng),
      flex,
    });
  }

  const peak = add(origin, scale(up, height * 1.06));
  const crown = add(origin, scale(up, height));
  addCylinder(mesh, crown, peak, 0.005, 0.002, 4, steel(rng, 0.25), 0.72, 0.92);
  addBox(mesh, add(peak, [0, -0.03, 0]), side, 0.08, 0.0035, 0.0035, steel(rng, 0.3), 0.88);

  return { levels, peak };
}

function addCatenary(
  mesh: MeshBuild,
  start: Vec3,
  end: Vec3,
  sag: number,
  radius: number,
  segs: number,
  rng: Rng,
) {
  const pts: Vec3[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const p = mixV(start, end, t);
    p[1] -= sag * 4 * t * (1 - t);
    pts.push(p);
  }
  const col = wireCol(rng);
  for (let i = 0; i < segs; i++) {
    const t = i / segs;
    const flex0 = 0.32 + 0.52 * Math.sin(Math.PI * t);
    const flex1 = 0.32 + 0.52 * Math.sin(Math.PI * (t + 1 / segs));
    addCylinder(mesh, pts[i], pts[i + 1], radius * 0.38, radius * 0.38, 3, col, flex0, flex1);
  }
}

function addBundle(
  mesh: MeshBuild,
  a: Vec3,
  b: Vec3,
  sag: number,
  count: number,
  spread: number,
  radius: number,
  rng: Rng,
) {
  const along = normalize(sub(b, a));
  let side = cross(along, UP);
  if (Math.hypot(side[0], side[1], side[2]) < 1e-5) side = [1, 0, 0];
  side = normalize(side);
  for (let i = 0; i < count; i++) {
    const k = count === 1 ? 0 : (i / (count - 1) - 0.5) * 2;
    const off = scale(side, k * spread);
    addCatenary(mesh, add(a, off), add(b, off), sag * (0.92 + 0.14 * rng()), radius, 8, rng);
  }
}

type MastLayout = {
  origin: Vec3;
  height: number;
  half: number;
  lean: Vec3;
  portraitDrop: number;
};

const MASTS: MastLayout[] = [
  { origin: [1.12, -1.22, -2.12], height: 3.25, half: 0.1, lean: [0.035, 0, 0.02], portraitDrop: 0.28 },
  { origin: [1.72, -1.42, -2.68], height: 2.85, half: 0.085, lean: [-0.03, 0, 0.015], portraitDrop: 0.3 },
  { origin: [0.28, -1.52, -3.18], height: 2.45, half: 0.072, lean: [0.02, 0, -0.02], portraitDrop: 0.32 },
  { origin: [1.18, -1.62, -3.72], height: 2.15, half: 0.06, lean: [0.012, 0, 0.01], portraitDrop: 0.34 },
];

export function buildYard(seed: number, portrait: boolean): MastPart {
  const rng = mulberry32(seed);
  const mesh = createMesh();
  const picks: ArmPick[] = [];

  for (const layout of MASTS) {
    const origin: Vec3 = portrait
      ? [layout.origin[0], layout.origin[1] - layout.portraitDrop, layout.origin[2]]
      : layout.origin;
    picks.push(addLatticeMast(mesh, origin, layout.height, layout.half, layout.lean, rng));
    const up = normalize(add(UP, layout.lean));
    const mid = add(origin, scale(up, layout.height * 0.55));
    const groundY = origin[1] - 0.08;
    addCylinder(mesh, mid, [origin[0] + 0.72, groundY, origin[2] + 0.22], 0.0012, 0.0012, 3, wireCol(rng), 0.45, 0.1);
    addCylinder(mesh, mid, [origin[0] - 0.22, groundY, origin[2] + 0.58], 0.0012, 0.0012, 3, wireCol(rng), 0.45, 0.1);
  }

  const [a, b, c, d] = picks;
  for (let i = 0; i < a.levels.length; i++) {
    const sag = 0.16 + 0.05 * i;
    addBundle(mesh, a.levels[i].right, b.levels[i].left, sag, 1, 0.032, 0.0034, rng);
    addBundle(mesh, a.levels[i].left, c.levels[i].right, sag + 0.04, 1, 0.03, 0.0032, rng);
    addBundle(mesh, b.levels[i].right, [2.65, b.levels[i].right[1] - 0.08 * i, -2.2], sag + 0.08, 1, 0.034, 0.0031, rng);
    if (i > 0) {
      addBundle(mesh, c.levels[i].left, d.levels[i].right, sag, 1, 0.026, 0.0029, rng);
    }
  }
  addBundle(mesh, a.peak, b.peak, 0.12, 1, 0.02, 0.0028, rng);
  addBundle(mesh, b.peak, [2.85, b.peak[1] + 0.08, -2.15], 0.16, 1, 0.018, 0.0026, rng);
  addBundle(mesh, c.peak, a.peak, 0.18, 1, 0.02, 0.0027, rng);
  addCatenary(mesh, add(a.levels[0].left, [0, -0.12, 0.05]), add(c.levels[0].left, [0.08, -0.1, 0]), 0.28, 0.003, 8, rng);
  addCatenary(mesh, add(b.levels[1].left, [0, -0.1, 0]), [2.55, a.levels[0].left[1] - 0.55, -2.0], 0.32, 0.0031, 9, rng);

  return finish(mesh);
}
