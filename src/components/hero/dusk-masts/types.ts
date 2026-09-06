export type LookId = "twilight" | "night" | "amber";

export type Vec3 = [number, number, number];
export type Vec4 = [number, number, number, number];

export type ShelterRects = [Vec4, Vec4, Vec4];

export type FittingAnchor = {
  p: Vec3;
  axis: Vec3;
  size: number;
  flex: number;
};

export type MastPart = {
  positions: Float32Array;
  normals: Float32Array;
  colors: Float32Array;
  flex: Float32Array;
  uvs: Float32Array;
  indices: Uint16Array | Uint32Array;
  fittings: FittingAnchor[];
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
