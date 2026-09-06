export type LookId = "dusk" | "night" | "ink";

export type Palette = {
  zenith: string;
  horizon: string;
  glow: string;
  duskMid: string;
  duskFar: string;
  sunDir: [number, number, number];
  sunCol: string;
  sunInt: number;
  hemiSky: string;
  hemiGround: string;
  hemiInt: number;
  leafSun: string;
  leafSky: string;
  leafGround: string;
  cover: number;
  duskK: number;
  nightK: number;
  mornK: number;
  moonGain: number;
  lantern: number;
  inkOpacity: number;
  host: string;
  trim: [number, number, number];
  vignette: number;
  grainMul: number;
  grain: number;
  fgAlphaBoost: number;
};

export const LOOKS: Record<LookId, Palette> = {
  dusk: {
    zenith: "#1a243c",
    horizon: "#4a4868",
    glow: "#c4a078",
    duskMid: "#c47868",
    duskFar: "#3a3c58",
    sunDir: [0.55, 0.12, 0.82],
    sunCol: "#e8b888",
    sunInt: 0.85,
    hemiSky: "#3a4460",
    hemiGround: "#1c1410",
    hemiInt: 0.45,
    leafSun: "#d8c090",
    leafSky: "#4a5870",
    leafGround: "#243020",
    cover: 0.48,
    duskK: 0.7,
    nightK: 0.35,
    mornK: 0,
    moonGain: 1.2,
    lantern: 1,
    inkOpacity: 0.08,
    host: "#2a3048",
    trim: [0.006, 0.004, 0.008],
    vignette: 0.2,
    grainMul: 0.75,
    grain: 0.03,
    fgAlphaBoost: 1.4,
  },
  night: {
    zenith: "#050814",
    horizon: "#12182c",
    glow: "#9ab0d0",
    duskMid: "#3a4058",
    duskFar: "#101428",
    sunDir: [0.2, 0.28, -0.94],
    sunCol: "#c8d4e8",
    sunInt: 0.12,
    hemiSky: "#141c30",
    hemiGround: "#08090c",
    hemiInt: 0.08,
    leafSun: "#b8c8e0",
    leafSky: "#2a3850",
    leafGround: "#101418",
    cover: 0.38,
    duskK: 0.12,
    nightK: 1,
    mornK: 0,
    moonGain: 1.45,
    lantern: 0.55,
    inkOpacity: 0.055,
    host: "#0c101c",
    trim: [0.0, 0.0015, 0.007],
    vignette: 0.24,
    grainMul: 0.5,
    grain: 0.026,
    fgAlphaBoost: 1.45,
  },
  ink: {
    zenith: "#2c2a28",
    horizon: "#8a8278",
    glow: "#d4c8b4",
    duskMid: "#a89884",
    duskFar: "#5a544c",
    sunDir: [0.35, 0.4, -0.85],
    sunCol: "#dcd0bc",
    sunInt: 0.55,
    hemiSky: "#8a8478",
    hemiGround: "#2a2620",
    hemiInt: 0.55,
    leafSun: "#d4c8b0",
    leafSky: "#7a7468",
    leafGround: "#2c2820",
    cover: 0.42,
    duskK: 0.2,
    nightK: 0.15,
    mornK: 0,
    moonGain: 0.7,
    lantern: 0.2,
    inkOpacity: 0.14,
    host: "#3a3834",
    trim: [0.016, 0.012, 0.008],
    vignette: 0.18,
    grainMul: 1.05,
    grain: 0.04,
    fgAlphaBoost: 1.25,
  },
};

export const SWATCHES: { id: LookId; label: string; color: string }[] = [
  { id: "dusk", label: "Dusk", color: "#4a4868" },
  { id: "night", label: "Night", color: "#0c101c" },
  { id: "ink", label: "Ink", color: "#8a8278" },
];

export const DESKTOP_SEEDS = [0x47e1a0c3, 0x91d0047b];
export const MOBILE_SEEDS = [0xc0de47a1, 0x33aa91e0, 0x7b0047d1];

export const POEM = ["床前明月光", "疑是地上霜", "举头望明月", "低头思故乡"];
