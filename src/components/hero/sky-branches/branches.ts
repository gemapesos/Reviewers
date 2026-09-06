import type { BranchOptions, LeafAnchor, TreePart, Vec3 } from "./types";

type Rng = () => number;

function mulberry32(seed: number): Rng {
  let t = seed >>> 0;
  return () => {
    t |= 0;
    const next = Math.imul((t = (t + 0x6d2b79f5) | 0) ^ (t >>> 15), 1 | t);
    const mixed =
      (next + Math.imul(next ^ (next >>> 7), 61 | next)) ^ next;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 0x100000000;
  };
}

function add(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function scale(a: Vec3, s: number): Vec3 {
  return [a[0] * s, a[1] * s, a[2] * s];
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

const UP: Vec3 = [0, 1, 0];

export const DEFAULT_BRANCH: Omit<
  BranchOptions,
  "origin" | "rootDir" | "trunkLen" | "trunkRadius" | "portraitDrop"
> = {
  segLen: 0.06,
  wobble: 0.36,
  maxDepth: 3,
  childrenByDepth: [6, 4, 2],
  radialByDepth: [16, 12, 9, 7],
  childAngle: [0.55, 1],
  leafDensity: 0.95,
  twigLift: 0.05,
  tipLift: 0.1,
  barkDark: [1.18, 1.06, 1.04],
  barkLight: [1.66, 1.54, 1.5],
};

export const TREE_LAYOUTS: Array<
  Pick<BranchOptions, "origin" | "rootDir" | "trunkLen" | "trunkRadius"> & {
    leafDensity?: number;
    childrenByDepth?: number[];
    portraitDrop: number;
  }
> = [
  {
    origin: [-1.35, -1.6, -2.55],
    rootDir: [0.62, 1, 0.08],
    trunkLen: 2,
    trunkRadius: 0.017,
    portraitDrop: 0.35,
  },
  {
    origin: [1.4, -1.78, -2.8],
    rootDir: [-0.5, 1, -0.02],
    trunkLen: 2.1,
    trunkRadius: 0.019,
    portraitDrop: 0.35,
  },
  {
    origin: [0.35, -1.9, -3.15],
    rootDir: [0.22, 1, 0.25],
    trunkLen: 1.7,
    trunkRadius: 0.015,
    portraitDrop: 0.35,
  },
  {
    origin: [1.75, -0.15, -2.3],
    rootDir: [-1, 0.3, 0.08],
    trunkLen: 1.9,
    trunkRadius: 0.034,
    leafDensity: 0.5,
    childrenByDepth: [4, 3, 2],
    portraitDrop: 0.5,
  },
];

type MeshBuild = {
  positions: number[];
  normals: number[];
  colors: number[];
  flex: number[];
  uvs: number[];
  indices: number[];
  min: Vec3;
  max: Vec3;
  vert: (p: Vec3, n: Vec3, c: Vec3, flex: number, uv?: [number, number]) => number;
  tri: (a: number, b: number, c: number) => void;
};

type AnchorList = LeafAnchor[] & { perches?: Array<{ flex: number }> };

export function generateTree(seed: number, options: Partial<BranchOptions>): TreePart {
  const cfg: BranchOptions = {
    origin: [0, 0, 0],
    rootDir: null,
    trunkLen: 1,
    trunkRadius: 0.045,
    ...DEFAULT_BRANCH,
    ...options,
  };

  const rng = mulberry32(seed);
  const mesh: MeshBuild = {
    positions: [],
    normals: [],
    colors: [],
    flex: [],
    uvs: [],
    indices: [],
    min: [Infinity, Infinity, Infinity],
    max: [-Infinity, -Infinity, -Infinity],
    vert(p, n, c, flex, uv) {
      this.positions.push(p[0], p[1], p[2]);
      this.normals.push(n[0], n[1], n[2]);
      this.colors.push(c[0], c[1], c[2]);
      this.flex.push(flex || 0);
      this.uvs.push(uv ? uv[0] : 0.5, uv ? uv[1] : 0);
      for (let i = 0; i < 3; i++) {
        if (p[i] < this.min[i]) this.min[i] = p[i];
        if (p[i] > this.max[i]) this.max[i] = p[i];
      }
      return this.positions.length / 3 - 1;
    },
    tri(a, b, c) {
      this.indices.push(a, b, c);
    },
  };

  const anchors: AnchorList = [];
  const rootDir = cfg.rootDir
    ? normalize(cfg.rootDir)
    : normalize([0.92, 0.3, (rng() - 0.5) * 0.3]);

  grow(
    rng,
    mesh,
    anchors,
    cfg.origin.slice() as Vec3,
    rootDir,
    cfg.trunkLen,
    cfg.trunkRadius,
    0,
    0,
    cfg,
    false,
  );

  let maxFlex = 1e-6;
  for (const value of mesh.flex) if (value > maxFlex) maxFlex = value;
  for (const leaf of anchors) if (leaf.flex > maxFlex) maxFlex = leaf.flex;

  const flex = new Float32Array(mesh.flex.length);
  for (let i = 0; i < mesh.flex.length; i++) {
    flex[i] = Math.pow(mesh.flex[i] / maxFlex, 1.4);
  }
  for (const leaf of anchors) {
    leaf.flex = Math.pow(leaf.flex / maxFlex, 1.4);
  }

  const count = mesh.positions.length / 3;
  const IndexArray = count > 65535 ? Uint32Array : Uint16Array;

  return {
    positions: new Float32Array(mesh.positions),
    normals: new Float32Array(mesh.normals),
    colors: new Float32Array(mesh.colors),
    flex,
    uvs: new Float32Array(mesh.uvs),
    indices: new IndexArray(mesh.indices),
    anchors,
  };
}

function grow(
  rng: Rng,
  mesh: MeshBuild,
  anchors: AnchorList,
  origin: Vec3,
  direction: Vec3,
  length: number,
  radius: number,
  depth: number,
  flexBase: number,
  cfg: BranchOptions,
  isStub: boolean,
): void {
  const segs = clamp(Math.round(length / cfg.segLen), 4, 16);
  const segLen = length / segs;
  const path: Vec3[] = [origin.slice() as Vec3];
  const tangents: Vec3[] = [];
  let dir = normalize(direction);
  let cursor = origin.slice() as Vec3;
  let side = cross(dir, UP);
  if (Math.hypot(side[0], side[1], side[2]) < 1e-4) side = [1, 0, 0];
  side = scale(normalize(side), rng() < 0.5 ? 1 : -1);
  const curl = (0.02 + 0.05 * rng()) * (depth === 0 ? 1.5 : 1);

  for (let i = 0; i < segs; i++) {
    const t = (i + 1) / segs;
    const wobble = cfg.wobble * (0.75 + 0.45 * depth);
    let kick: Vec3 = [
      (rng() - 0.5) * wobble,
      (rng() - 0.5) * wobble,
      (rng() - 0.5) * wobble,
    ];
    kick = add(kick, [
      0,
      depth >= 2 ? cfg.twigLift : depth === 0 ? mix(-0.04, cfg.tipLift, t) : 0.01,
      0,
    ]);
    dir = normalize(add(add(dir, kick), scale(side, curl)));
    cursor = add(cursor, scale(dir, segLen));
    path.push(cursor.slice() as Vec3);
    tangents.push(dir.slice() as Vec3);
  }
  tangents.push(tangents[tangents.length - 1].slice() as Vec3);
  tangents.unshift(tangents[0].slice() as Vec3);

  let normal = cross(tangents[0], Math.abs(tangents[0][1]) < 0.9 ? UP : [1, 0, 0]);
  normal = normalize(normal);
  const frames: Array<{ t: Vec3; n: Vec3; b: Vec3 }> = [];
  for (let i = 0; i <= segs; i++) {
    const tangent = tangents[i];
    normal = normalize(add(normal, scale(tangent, -dot(tangent, normal))));
    frames.push({ t: tangent, n: normal.slice() as Vec3, b: normalize(cross(tangent, normal)) });
  }

  const tip = depth >= cfg.maxDepth - 1;
  const tipRadius = tip ? Math.max(0.18 * radius, 0.0014) : 0.38 * radius;
  const radii: number[] = [];
  for (let i = 0; i <= segs; i++) {
    radii.push(mix(radius, tipRadius, Math.pow(i / segs, 0.72)));
  }

  const depthT = clamp(depth / cfg.maxDepth, 0, 1);
  const tintRoll = rng();
  const tint: Vec3 =
    tintRoll < 0.35
      ? [0.015, 0.05, -0.02]
      : tintRoll < 0.7
        ? [0.055, 0.005, -0.012]
        : [-0.025, -0.015, 0.012];
  let bark: Vec3 = [
    mix(cfg.barkDark[0], cfg.barkLight[0], depthT) + tint[0],
    mix(cfg.barkDark[1], cfg.barkLight[1], depthT) + tint[1],
    mix(cfg.barkDark[2], cfg.barkLight[2], depthT) + tint[2],
  ];
  if (isStub) bark = [0.6, 0.58, 0.55];

  const radial = Math.max(
    4,
    cfg.radialByDepth[Math.min(depth, cfg.radialByDepth.length - 1)],
  );
  const rings: number[] = [];
  const phase = rng() * Math.PI * 2;
  const bulge = 0.05 + 0.06 * rng();
  const lobes = Math.min(4 + Math.floor(4 * rng()), Math.floor(radial / 2));
  const lobePhase = rng() * Math.PI * 2;
  const lobeTwist = (rng() - 0.5) * 2;
  const lobeAmp = 0.5 + 0.8 * rng();
  const ridge = tip ? 0.05 : depth === 0 ? 0.17 : 0.15;
  const oval = 0.05 + 0.09 * rng();
  const ovalPhase = rng() * Math.PI;
  const pinchAt = Math.floor(rng() * segs * 2.5);

  for (let i = 0; i <= segs; i++) {
    rings.push(mesh.positions.length / 3);
    const frame = frames[i];
    const t = i / segs;
    const along = flexBase + t * length;
    const v = along / 0.3;
    let swell =
      1 +
      bulge * Math.sin(1.9 * i + phase) +
      0.13 * Math.pow(Math.max(0, Math.sin(0.83 * i + 1.7 * phase)), 10);
    const pinched = i === pinchAt;
    if (pinched) swell *= 0.8;
    const wrap = 2 * Math.PI * radii[i] * swell;
    let firstR = 0;
    let firstJitter = 0;
    for (let j = 0; j <= radial; j++) {
      const last = j === radial;
      const angle = (j / radial) * Math.PI * 2;
      const outward = add(scale(frame.n, Math.cos(angle)), scale(frame.b, Math.sin(angle)));
      const groove = Math.pow(
        0.5 +
          0.5 *
            Math.cos(
              angle * lobes +
                lobeTwist * along * 6 +
                lobePhase +
                lobeAmp * Math.sin(9 * along + phase),
            ),
        2.2,
      );
      let rad =
        radii[i] *
        swell *
        (1 + oval * Math.cos(2 * angle + ovalPhase)) *
        (1 + ridge * (0.55 - groove)) *
        (1 + (rng() - 0.5) * 0.1);
      let jitter = (rng() - 0.5) * 0.05;
      if (j === 0) {
        firstR = rad;
        firstJitter = jitter;
      }
      if (last) {
        rad = firstR;
        jitter = firstJitter;
      }
      const pos = add(path[i], scale(outward, rad));
      const flare = (rad / (radii[i] * swell) - 1) * 1.9;
      const shade = depth > 0 ? 1 - 0.3 * Math.exp(-(0.8 * i)) : 1;
      const lift = jitter + 0.12 * flare + (pinched ? -0.09 : 0);
      let color: Vec3 = [
        (bark[0] + lift) * shade,
        (bark[1] + lift) * shade,
        (bark[2] + 0.8 * lift) * shade,
      ];
      if (tip) {
        const fade = 0.4 * t;
        color = [mix(color[0], 0.42, fade), mix(color[1], 0.48, fade), mix(color[2], 0.29, fade)];
      }
      mesh.vert(pos, outward, color, along, [(j / radial) * (wrap / 0.3), v]);
    }
  }

  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < radial; j++) {
      const a = rings[i] + j;
      const b = rings[i] + j + 1;
      const c = rings[i + 1] + j;
      const d = rings[i + 1] + j + 1;
      mesh.tri(a, c, b);
      mesh.tri(b, c, d);
    }
  }

  {
    const frame = frames[segs];
    const tipPos = add(path[segs], scale(frame.t, 0.7 * radii[segs]));
    const tipIndex = mesh.vert(tipPos, frame.t, bark, flexBase + length);
    for (let i = 0; i < radial; i++) {
      mesh.tri(rings[segs] + i, tipIndex, rings[segs] + i + 1);
    }
  }

  if (depth === 0) {
    const frame = frames[0];
    const inward = scale(frame.t, -1);
    const center = mesh.vert(path[0], inward, [0.62, 0.52, 0.38], 0);
    const start = mesh.positions.length / 3;
    for (let i = 0; i < radial; i++) {
      const angle = (i / radial) * Math.PI * 2;
      const outward = add(scale(frame.n, Math.cos(angle)), scale(frame.b, Math.sin(angle)));
      mesh.vert(add(path[0], scale(outward, radii[0])), inward, [0.58, 0.48, 0.35], 0);
    }
    for (let i = 0; i < radial; i++) {
      mesh.tri(start + i, start + ((i + 1) % radial), center);
    }
  }

  const radiusAt = (t: number) => mix(radius, tipRadius, Math.pow(t, 0.72));
  const frameAt = (t: number) => frames[clamp(Math.round(t * segs), 0, segs)];
  const pointAt = (t: number): Vec3 => {
    const raw = t * segs;
    const i = clamp(Math.floor(raw), 0, segs - 1);
    const f = raw - i;
    return add(scale(path[i], 1 - f), scale(path[i + 1], f));
  };

  if (!isStub && depth <= 1) {
    const stubs = +(rng() < 0.32);
    for (let i = 0; i < stubs; i++) {
      const t = 0.15 + 0.7 * rng();
      const angle = rng() * Math.PI * 2;
      const frame = frameAt(t);
      const outward = add(scale(frame.n, Math.cos(angle)), scale(frame.b, Math.sin(angle)));
      const tilt = 0.9 + 0.5 * rng();
      const stubDir = normalize(
        add(add(scale(frame.t, Math.cos(tilt)), scale(outward, Math.sin(tilt))), [
          0,
          -0.15 * rng(),
          0,
        ]),
      );
      grow(
        rng,
        mesh,
        anchors,
        pointAt(t),
        stubDir,
        0.035 + 0.05 * rng(),
        Math.max(0.42 * radiusAt(t), 0.0015),
        cfg.maxDepth,
        flexBase + t * length,
        cfg,
        true,
      );
    }
  }

  if (!isStub && depth < cfg.maxDepth) {
    const childCount = Math.max(
      0,
      Math.round(
        cfg.childrenByDepth[Math.min(depth, cfg.childrenByDepth.length - 1)] +
          (rng() - 0.5) * 1.5,
      ),
    );
    let yaw = rng() * Math.PI * 2;
    for (let i = 0; i < childCount; i++) {
      const t = clamp(0.14 + 0.78 * ((i + 0.8 * rng()) / Math.max(1, childCount)), 0.12, 0.92);
      yaw += 2.39996323 + (rng() - 0.5) * 0.9;
      const frame = frameAt(t);
      const outward = add(scale(frame.n, Math.cos(yaw)), scale(frame.b, Math.sin(yaw)));
      const angle = mix(cfg.childAngle[0], cfg.childAngle[1], rng());
      const childDir = normalize(add(scale(frame.t, Math.cos(angle)), scale(outward, Math.sin(angle))));
      const childLen = length * mix(0.4, 0.62, rng()) * (1.25 - 0.55 * t);
      const childRad = Math.max(
        Math.min(0.72 * radiusAt(t), radiusAt(t) * (0.5 + 0.25 * rng())),
        0.0022,
      );
      const childOrigin = add(pointAt(t), scale(outward, 0.6 * radiusAt(t)));
      if (childLen > 2.2 * cfg.segLen) {
        grow(
          rng,
          mesh,
          anchors,
          childOrigin,
          childDir,
          childLen,
          childRad,
          depth + 1,
          flexBase + t * length,
          cfg,
          false,
        );
      }
    }
    if (depth <= cfg.maxDepth - 2) {
      const extras = 1 + Math.round(1.5 * rng());
      for (let i = 0; i < extras; i++) {
        const t = clamp(0.1 + 0.85 * rng(), 0.1, 0.95);
        yaw += 4.079937491 + (rng() - 0.5);
        const frame = frameAt(t);
        const outward = add(scale(frame.n, Math.cos(yaw)), scale(frame.b, Math.sin(yaw)));
        const angle = mix(0.7, 1.15, rng());
        const childDir = normalize(add(scale(frame.t, Math.cos(angle)), scale(outward, Math.sin(angle))));
        const childLen = length * mix(0.1, 0.2, rng());
        if (childLen > 1.6 * cfg.segLen) {
          grow(
            rng,
            mesh,
            anchors,
            add(pointAt(t), scale(outward, 0.6 * radiusAt(t))),
            childDir,
            childLen,
            Math.max(0.3 * radiusAt(t), 0.0016),
            cfg.maxDepth - 1,
            flexBase + t * length,
            cfg,
            false,
          );
        }
      }
    }
  }

  if (!isStub && depth >= 1) {
    const leafRng = mulberry32(Math.floor(0xffffffff * rng()));
    const outer =
      depth >= (cfg.leafOuterDepth != null ? cfg.leafOuterDepth : cfg.maxDepth - 1);
    const density = outer ? cfg.leafDensity : 0.26 * cfg.leafDensity;
    const startT = outer ? 0.12 : 0.5;
    const count = Math.round((length / 0.05) * density);
    let yaw = leafRng() * Math.PI * 2;
    for (let i = 0; i < count; i++) {
      const t = clamp(
        startT + (1 - startT) * Math.pow(i / Math.max(1, count - 1), 0.78),
        0,
        1,
      );
      yaw += 2.39996323 + (leafRng() - 0.5) * 0.5;
      const cluster = leafRng() < 0.35 ? 3 : leafRng() < 0.75 ? 2 : 1;
      for (let j = 0; j < cluster; j++) {
        const st = clamp(t + (j - (cluster - 1) / 2) * 0.055, 0.05, 1);
        const frame = frameAt(st);
        const angle = yaw + j * (2.4 + 0.6 * leafRng());
        const outward = add(scale(frame.n, Math.cos(angle)), scale(frame.b, Math.sin(angle)));
        anchors.push({
          p: add(add(pointAt(st), scale(outward, 0.8 * radiusAt(st))), scale(frame.t, (leafRng() - 0.5) * 0.02)),
          out: outward,
          along: frame.t,
          c: pointAt(st),
          r: radiusAt(st),
          d: depth,
          t: st,
          size: mix(0.75, 1.15, leafRng()) * (1.05 - 0.25 * st),
          flex: flexBase + st * length,
          roll: (leafRng() - 0.5) * 2,
          droop: leafRng(),
        });
      }
    }
    const tipFrame = frames[segs];
    anchors.push({
      p: add(path[segs], scale(tipFrame.t, radii[segs])),
      out: tipFrame.n,
      along: tipFrame.t,
      c: path[segs],
      r: radii[segs],
      d: depth,
      t: 1,
      size: mix(0.85, 1.1, leafRng()),
      flex: flexBase + length,
      roll: (leafRng() - 0.5) * 2,
      droop: leafRng(),
    });
  }
}

export function buildForest(seed: number, portrait: boolean): TreePart[] {
  return TREE_LAYOUTS.map((layout, index) => {
    const richness = Math.pow(1, 0.55);
    const children = (layout.childrenByDepth ?? DEFAULT_BRANCH.childrenByDepth).map(
      (count, depth) => Math.max(depth === 0 ? 1 : 0, count * richness),
    );
    const origin: Vec3 = portrait && layout.portraitDrop
      ? [layout.origin[0], layout.origin[1] - layout.portraitDrop, layout.origin[2]]
      : layout.origin;

    return generateTree(seed + 101 * index, {
      ...DEFAULT_BRANCH,
      ...layout,
      origin,
      leafDensity: (layout.leafDensity ?? DEFAULT_BRANCH.leafDensity) * 2.2,
      childrenByDepth: [...children, -0.3],
      maxDepth: 4,
      leafOuterDepth: 2,
    });
  });
}

export function mergeTrees(parts: TreePart[]): {
  positions: Float32Array;
  normals: Float32Array;
  colors: Float32Array;
  flex: Float32Array;
  uvs: Float32Array;
  indices: Uint16Array | Uint32Array;
  anchors: LeafAnchor[];
} {
  let verts = 0;
  let tris = 0;
  for (const part of parts) {
    verts += part.positions.length / 3;
    tris += part.indices.length;
  }

  const positions = new Float32Array(verts * 3);
  const normals = new Float32Array(verts * 3);
  const colors = new Float32Array(verts * 3);
  const flex = new Float32Array(verts);
  const uvs = new Float32Array(verts * 2);
  const indices = new (verts > 65535 ? Uint32Array : Uint16Array)(tris);
  const anchors: LeafAnchor[] = [];

  let v = 0;
  let i = 0;
  for (const part of parts) {
    positions.set(part.positions, v * 3);
    normals.set(part.normals, v * 3);
    colors.set(part.colors, v * 3);
    flex.set(part.flex, v);
    uvs.set(part.uvs, v * 2);
    for (let n = 0; n < part.indices.length; n++) {
      indices[i + n] = part.indices[n] + v;
    }
    v += part.positions.length / 3;
    i += part.indices.length;
    anchors.push(...part.anchors);
  }

  return { positions, normals, colors, flex, uvs, indices, anchors };
}

export function shuffleInPlace<T>(items: T[], seed: number): T[] {
  let t = (seed >>> 0) || 1;
  const rng = () => (t = (Math.imul(1664525, t) + 0x3c6ef35f) >>> 0) / 0x100000000;
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = items[i];
    items[i] = items[j];
    items[j] = tmp;
  }
  return items;
}
