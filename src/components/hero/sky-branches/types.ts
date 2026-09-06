export type LookId = "day" | "night" | "morning";

export type Vec3 = [number, number, number];
export type Vec4 = [number, number, number, number];

export type ShelterRects = [Vec4, Vec4, Vec4];

export type LeafAnchor = {
  p: Vec3;
  out: Vec3;
  along: Vec3;
  c: Vec3;
  r: number;
  d: number;
  t: number;
  size: number;
  flex: number;
  roll: number;
  droop: number;
};

export type BranchOptions = {
  origin: Vec3;
  rootDir: Vec3 | null;
  trunkLen: number;
  trunkRadius: number;
  segLen: number;
  wobble: number;
  maxDepth: number;
  childrenByDepth: number[];
  radialByDepth: number[];
  childAngle: [number, number];
  twigLift: number;
  tipLift: number;
  leafDensity: number;
  leafOuterDepth?: number;
  barkDark: Vec3;
  barkLight: Vec3;
  portraitDrop?: number;
};

export type TreePart = {
  positions: Float32Array;
  normals: Float32Array;
  colors: Float32Array;
  flex: Float32Array;
  uvs: Float32Array;
  indices: Uint16Array | Uint32Array;
  anchors: LeafAnchor[];
};

export type SceneHandle = {
  setLook: (look: LookId) => void;
  setShelters: (title: Vec4, index: Vec4, kicker: Vec4) => void;
  setPaused: (paused: boolean) => void;
  dispose: () => void;
};

export type CreateSceneOptions = {
  look?: LookId;
  shelters?: ShelterRects;
  seed?: number;
  reducedMotion?: boolean;
};
