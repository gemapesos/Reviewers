export type LookId = "dawn" | "before" | "sepia";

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
  inkOpacity: number;
  host: string;
  trim: [number, number, number];
  vignette: number;
  grainMul: number;
  grain: number;
  fgAlphaBoost: number;
};

export const LOOKS: Record<LookId, Palette> = {
  dawn: {
    zenith: "#4a6288",
    horizon: "#c4a090",
    glow: "#ffd0a8",
    duskMid: "#e8a080",
    duskFar: "#8a96aa",
    sunDir: [0.12, 0.16, 0.98],
    sunCol: "#ffd8b4",
    sunInt: 1.45,
    hemiSky: "#9aa8c0",
    hemiGround: "#3a342c",
    hemiInt: 0.72,
    leafSun: "#ffe0b8",
    leafSky: "#8a9ab4",
    leafGround: "#3a4030",
    cover: 0.78,
    duskK: 0.82,
    nightK: 0.12,
    mornK: 0.55,
    moonGain: 0.85,
    inkOpacity: 0.09,
    host: "#6a7a94",
    trim: [0.01, 0.006, 0.004],
    vignette: 0.2,
    grainMul: 0.85,
    grain: 0.03,
    fgAlphaBoost: 1.35,
  },
  before: {
    zenith: "#0a1224",
    horizon: "#243048",
    glow: "#8aa0c4",
    duskMid: "#6a5a68",
    duskFar: "#1c2438",
    sunDir: [0.08, 0.05, 0.99],
    sunCol: "#a8b8d4",
    sunInt: 0.18,
    hemiSky: "#182030",
    hemiGround: "#0c0e12",
    hemiInt: 0.12,
    leafSun: "#b4c4dc",
    leafSky: "#3a4a68",
    leafGround: "#141820",
    cover: 0.86,
    duskK: 0.28,
    nightK: 0.92,
    mornK: 0.05,
    moonGain: 1.25,
    inkOpacity: 0.035,
    host: "#1a2238",
    trim: [0.0, 0.0012, 0.006],
    vignette: 0.24,
    grainMul: 0.55,
    grain: 0.026,
    fgAlphaBoost: 1.4,
  },
  sepia: {
    zenith: "#6a5e4c",
    horizon: "#c4b090",
    glow: "#e8c8a0",
    duskMid: "#c4a078",
    duskFar: "#8a7a64",
    sunDir: [0.2, 0.22, 0.95],
    sunCol: "#ecd8b0",
    sunInt: 1.1,
    hemiSky: "#c4b8a0",
    hemiGround: "#4a4034",
    hemiInt: 0.85,
    leafSun: "#e8d0a8",
    leafSky: "#b0a488",
    leafGround: "#4a4434",
    cover: 0.7,
    duskK: 0.55,
    nightK: 0.08,
    mornK: 0.2,
    moonGain: 0.55,
    inkOpacity: 0.12,
    host: "#8a7a68",
    trim: [0.018, 0.012, 0.004],
    vignette: 0.22,
    grainMul: 1.15,
    grain: 0.046,
    fgAlphaBoost: 1.3,
  },
};

export const SWATCHES: { id: LookId; label: string; color: string }[] = [
  { id: "dawn", label: "Dawn", color: "#c4a090" },
  { id: "before", label: "Before dawn", color: "#1a2238" },
  { id: "sepia", label: "Sepia", color: "#8a7a68" },
];

export const DESKTOP_SEEDS = [0x49d0ba91, 0x1a30dec5];
export const MOBILE_SEEDS = [0x6ed0049a, 0x2c18f7b1, 0x51a30e44];

export const INK_LINES = [
  "Adios, Patria adorada, region del sol querida,",
  "Perla del mar de oriente, nuestro perdido Eden!",
];
