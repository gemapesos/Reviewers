export type LookId = "late" | "blue" | "sunrise";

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
  cover: number;
  duskK: number;
  nightK: number;
  mornK: number;
  moonGain: number;
  phone: number;
  feed: number;
  host: string;
  trim: [number, number, number];
  vignette: number;
  grainMul: number;
  grain: number;
  fgAlphaBoost: number;
};

export const LOOKS: Record<LookId, Palette> = {
  late: {
    zenith: "#050814",
    horizon: "#1a2038",
    glow: "#8aa0c8",
    duskMid: "#3a3048",
    duskFar: "#12162a",
    sunDir: [0.22, 0.18, -0.96],
    sunCol: "#9eb4d4",
    sunInt: 0.14,
    hemiSky: "#141c30",
    hemiGround: "#08090e",
    hemiInt: 0.08,
    cover: 0.36,
    duskK: 0.12,
    nightK: 1,
    mornK: 0,
    moonGain: 1.2,
    phone: 1,
    feed: 1,
    host: "#0a1020",
    trim: [0.0, 0.002, 0.008],
    vignette: 0.26,
    grainMul: 0.55,
    grain: 0.028,
    fgAlphaBoost: 1.5,
  },
  blue: {
    zenith: "#061018",
    horizon: "#123040",
    glow: "#6ad0e8",
    duskMid: "#1a4860",
    duskFar: "#0c2434",
    sunDir: [0.18, 0.22, -0.96],
    sunCol: "#7ee0f4",
    sunInt: 0.22,
    hemiSky: "#102838",
    hemiGround: "#061018",
    hemiInt: 0.16,
    cover: 0.32,
    duskK: 0.08,
    nightK: 0.92,
    mornK: 0,
    moonGain: 0.95,
    phone: 1.65,
    feed: 1.35,
    host: "#0a1828",
    trim: [0.0, 0.006, 0.012],
    vignette: 0.22,
    grainMul: 0.7,
    grain: 0.03,
    fgAlphaBoost: 1.55,
  },
  sunrise: {
    zenith: "#243048",
    horizon: "#c47868",
    glow: "#ffc090",
    duskMid: "#e09070",
    duskFar: "#4a4058",
    sunDir: [0.72, 0.08, 0.68],
    sunCol: "#ffc8a0",
    sunInt: 1.15,
    hemiSky: "#6a6078",
    hemiGround: "#2a201c",
    hemiInt: 0.55,
    cover: 0.4,
    duskK: 0.75,
    nightK: 0.22,
    mornK: 0.35,
    moonGain: 0.55,
    phone: 0.7,
    feed: 0.85,
    host: "#2a2438",
    trim: [0.012, 0.004, 0.002],
    vignette: 0.2,
    grainMul: 0.8,
    grain: 0.03,
    fgAlphaBoost: 1.4,
  },
};

export const SWATCHES: { id: LookId; label: string; color: string }[] = [
  { id: "late", label: "3 AM", color: "#0a1020" },
  { id: "blue", label: "Blue light", color: "#1a6880" },
  { id: "sunrise", label: "Sunrise", color: "#c47868" },
];

export const DESKTOP_SEEDS = [0x3900c5b2, 0x81d00e39];
export const MOBILE_SEEDS = [0xc5b23900, 0x0e3981d0, 0x52aa0039];
