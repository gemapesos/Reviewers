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
  leafSun: string;
  leafSunMul: number;
  leafSky: string;
  leafSkyMul: number;
  leafGround: string;
  leafGroundMul: number;
  duskK: number;
  nightK: number;
  host: string;
};

export const LOOKS: Record<LookId, Palette> = {
  day: {
    zenith: "#6180c3",
    horizon: "#6483c6",
    glow: "#ffe9c4",
    sunDir: [0.45, 0.6, 0.42],
    sunCol: "#fff3dc",
    sunInt: 2.4,
    hemiSky: "#bcd6f7",
    hemiGround: "#6e6252",
    hemiInt: 1.1,
    leafSun: "#fff3dc",
    leafSunMul: 1.7,
    leafSky: "#b8c9dc",
    leafSkyMul: 0.64,
    leafGround: "#6b7355",
    leafGroundMul: 0.6,
    duskK: 0,
    nightK: 0,
    host: "#749bd0",
  },
  night: {
    zenith: "#030818",
    horizon: "#0a1631",
    glow: "#9fb0d4",
    sunDir: [0.17, 0.26, -0.95],
    sunCol: "#9fb3d8",
    sunInt: 0.1,
    hemiSky: "#182a4a",
    hemiGround: "#070b14",
    hemiInt: 0.08,
    leafSun: "#b4c6e6",
    leafSunMul: 0.45,
    leafSky: "#3a5a8c",
    leafSkyMul: 0.16,
    leafGround: "#1a2436",
    leafGroundMul: 0.12,
    duskK: 0,
    nightK: 1,
    host: "#27314b",
  },
  morning: {
    zenith: "#5f7aa4",
    horizon: "#a29aa6",
    glow: "#e8bcae",
    sunDir: [0.8, 0.22, 0.3],
    sunCol: "#ffd8b8",
    sunInt: 2.2,
    hemiSky: "#d8dcea",
    hemiGround: "#a08c84",
    hemiInt: 1.7,
    leafSun: "#ffe4b4",
    leafSunMul: 1.6,
    leafSky: "#d0dcea",
    leafSkyMul: 0.7,
    leafGround: "#7c8462",
    leafGroundMul: 0.62,
    duskK: 0,
    nightK: 0,
    host: "#aaa9bc",
  },
};

export const DUSK: Palette = {
  zenith: "#4a6cab",
  horizon: "#e59558",
  glow: "#ffb871",
  sunDir: [0.66, 0.05, -0.75],
  sunCol: "#f3c9a4",
  sunInt: 1.35,
  hemiSky: "#c3adb0",
  hemiGround: "#5a4a44",
  hemiInt: 0.75,
  leafSun: "#ffc188",
  leafSunMul: 1.7,
  leafSky: "#b9a9b4",
  leafSkyMul: 0.55,
  leafGround: "#5a4a44",
  leafGroundMul: 0.5,
  duskK: 1,
  nightK: 0,
  host: "#7a86a8",
};

export const SWATCHES: { id: LookId; label: string; color: string }[] = [
  { id: "day", label: "Noon", color: "#7ea9de" },
  { id: "night", label: "Night", color: "#1a2237" },
  { id: "morning", label: "Morning", color: "#dcc4b3" },
];

export const DESKTOP_SEEDS = [0x326eb8d5, 0x794e9d91];
export const MOBILE_SEEDS = [0xc2ed8dc, 0x371915ac, 0x641e7af9, 0x52d2dd4a];
