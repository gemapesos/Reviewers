export type Vec3 = [number, number, number];
export type Vec4 = [number, number, number, number];
export type ShelterRects = [Vec4, Vec4, Vec4];

export type SceneHandle<Look extends string = string> = {
  setLook: (look: Look) => void;
  setShelters: (title: Vec4, index: Vec4, kicker: Vec4) => void;
  setPaused: (paused: boolean) => void;
  dispose: () => void;
};

export type CreateSceneOptions<Look extends string = string> = {
  look?: Look;
  shelters?: ShelterRects;
  seed?: number;
  reducedMotion?: boolean;
};
