import type { LookId } from "./types";

export type Palette = {
  zenith: string;
  horizon: string;
  glow: string;
  sunDir: [number, number, number];
  sunCol: string;
  sunInt: number;
  hemiSky: string;
  hemiGround: string;
  hemiInt: number;
  metalSun: string;
  metalSunMul: number;
  metalSky: string;
  metalSkyMul: number;
  metalGround: string;
  metalGroundMul: number;
  cover: number;
  host: string;
};

export const LOOKS: Record<LookId, Palette> = {
  twilight: {
    zenith: "#0b1020",
    horizon: "#4a5574",
    glow: "#c48a4a",
    sunDir: [0.42, 0.11, 0.9],
    sunCol: "#e8b06a",
    sunInt: 1.15,
    hemiSky: "#2a3558",
    hemiGround: "#1c1612",
    hemiInt: 0.55,
    metalSun: "#e8b06a",
    metalSunMul: 1.35,
    metalSky: "#6a7a9a",
    metalSkyMul: 0.42,
    metalGround: "#3a2a1c",
    metalGroundMul: 0.38,
    cover: 0.62,
    host: "#1b2438",
  },
  night: {
    zenith: "#03060f",
    horizon: "#12182c",
    glow: "#6a4a2c",
    sunDir: [0.17, 0.26, -0.95],
    sunCol: "#9fb3d8",
    sunInt: 0.12,
    hemiSky: "#101828",
    hemiGround: "#07080c",
    hemiInt: 0.07,
    metalSun: "#b4c6e6",
    metalSunMul: 0.4,
    metalSky: "#3a4a6c",
    metalSkyMul: 0.14,
    metalGround: "#141820",
    metalGroundMul: 0.1,
    cover: 0.7,
    host: "#0c111c",
  },
  amber: {
    zenith: "#14101c",
    horizon: "#6a5348",
    glow: "#e0a05a",
    sunDir: [0.62, 0.08, 0.78],
    sunCol: "#ffc078",
    sunInt: 1.65,
    hemiSky: "#3a2c28",
    hemiGround: "#2a1c14",
    hemiInt: 0.72,
    metalSun: "#ffc188",
    metalSunMul: 1.7,
    metalSky: "#8a6a58",
    metalSkyMul: 0.5,
    metalGround: "#4a3224",
    metalGroundMul: 0.48,
    cover: 0.58,
    host: "#2a221c",
  },
};

export const SWATCHES: { id: LookId; label: string; color: string }[] = [
  { id: "twilight", label: "Twilight", color: "#3d4a68" },
  { id: "night", label: "Night", color: "#0c111c" },
  { id: "amber", label: "Amber", color: "#c48a4a" },
];

export const DESKTOP_SEEDS = [0x81c0081a, 0x5a3d9e17];
export const MOBILE_SEEDS = [0xc081d05c, 0x3a1e7af9, 0x52d2aa4a];
