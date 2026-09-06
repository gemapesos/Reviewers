import {
  BackSide,
  Color,
  Mesh,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  Vector4,
} from "three";
import { CLOUDS_FRAGMENT, CLOUDS_VERTEX } from "./shaders/clouds";
import { MOON_FRAGMENT, MOON_VERTEX } from "./shaders/moon";
import { SKY_FRAGMENT, SKY_VERTEX } from "./shaders/sky";
import type { Vec4 } from "./types";

export type SkyRig = {
  skyScene: Scene;
  cloudScene: Scene;
  sky: Mesh;
  moon: Mesh;
  clouds: Mesh;
  sunDir: Vector3;
  zenith: Color;
  horizon: Color;
  glow: Color;
  duskMid: Color;
  duskFar: Color;
  moonDir: Vector3;
  moonLight: Vector3;
  uTime: { value: number };
  uNight: { value: number };
  uDusk: { value: number };
  uMorn: { value: number };
  uClouds: { value: number };
  uCloudT: { value: number };
  moonPos: Vector3;
  setShelters: (title: Vec4, index: Vec4, kicker: Vec4) => void;
  placeMoon: (view: { portrait: boolean; min: number; max: number; zoom: number; cy: number }) => void;
  setCloudCover: (cover: number) => void;
  setMoonGain: (gain: number) => void;
};

export function createSkyRig(options: {
  moonPos?: Vector3;
  cover?: number;
  moonGain?: number;
  duskMid?: string;
  duskFar?: string;
}): SkyRig {
  const moonPos = (options.moonPos ?? new Vector3(48, 74, -268)).clone();
  const skyScene = new Scene();
  const cloudScene = new Scene();

  const uTime = { value: 0 };
  const uNight = { value: 0 };
  const uDusk = { value: 0 };
  const uMorn = { value: 0 };
  const uClouds = { value: 1 };
  const uCloudT = { value: 0 };

  const sunDir = new Vector3(0.45, 0.6, 0.42).normalize();
  const zenith = new Color("#6180c3");
  const horizon = new Color("#6483c6");
  const glow = new Color("#ffe9c4");
  const duskMid = new Color(options.duskMid ?? "#e89a88");
  const duskFar = new Color(options.duskFar ?? "#9aa6bc");
  const moonDir = moonPos.clone().normalize();
  const moonLight = new Vector3(-0.86, 0.34, 0.18).normalize();

  const skyUniforms = {
    uZenith: { value: zenith },
    uHorizon: { value: horizon },
    uSunDir: { value: sunDir },
    uSunGlow: { value: glow },
    uSkyVar: { value: 1 },
    uMoonDir: { value: moonDir.clone() },
    uNight,
    uDusk,
    uTime,
    uDuskMid: { value: duskMid },
    uDuskFar: { value: duskFar },
  };

  const sky = new Mesh(
    new SphereGeometry(600, 48, 24),
    new ShaderMaterial({
      side: BackSide,
      uniforms: skyUniforms,
      vertexShader: SKY_VERTEX,
      fragmentShader: SKY_FRAGMENT,
    }),
  );
  sky.matrixAutoUpdate = false;
  sky.updateMatrix();
  skyScene.add(sky);

  const moon = new Mesh(
    new SphereGeometry(10.2, 48, 32),
    new ShaderMaterial({
      transparent: true,
      depthWrite: true,
      uniforms: {
        ...skyUniforms,
        uMoonLight: { value: moonLight },
        uMoonGain: { value: options.moonGain ?? 1 },
      },
      vertexShader: MOON_VERTEX,
      fragmentShader: MOON_FRAGMENT,
    }),
  );
  moon.position.copy(moonPos);
  moon.matrixAutoUpdate = false;
  moon.updateMatrix();
  skyScene.add(moon);

  const clouds = new Mesh(
    new SphereGeometry(200, 48, 24),
    new ShaderMaterial({
      side: BackSide,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uClouds,
        uCover: { value: options.cover ?? 0.7 },
        uCloudT,
        uNight,
        uDusk,
        uMorn,
        uDeckFine: { value: 1 },
        uCoverBoost: { value: 0 },
        uWarmK: { value: 1 },
        uShelterReach: { value: 0.2 },
        uShelterA: { value: new Vector4() },
        uShelterB: { value: new Vector4() },
        uShelterC: { value: new Vector4() },
        uShelterShift: { value: new Vector2() },
        uRes: { value: new Vector2(1, 1) },
        uSunDir: { value: sunDir },
        uShadeFrom: { value: sunDir.clone() },
        uShadeTo: { value: sunDir.clone() },
        uShadeMix: { value: 1 },
        uSunGlow: { value: glow },
        uMoonDir: { value: moonDir.clone() },
      },
      vertexShader: CLOUDS_VERTEX,
      fragmentShader: CLOUDS_FRAGMENT,
    }),
  );
  clouds.matrixAutoUpdate = false;
  clouds.updateMatrix();
  cloudScene.add(clouds);

  function syncMoonDir(dir: Vector3) {
    moonDir.copy(dir);
    for (const mesh of [sky, moon, clouds]) {
      const u = (mesh.material as ShaderMaterial).uniforms;
      if (u.uMoonDir) (u.uMoonDir.value as Vector3).copy(dir);
    }
  }

  return {
    skyScene,
    cloudScene,
    sky,
    moon,
    clouds,
    sunDir,
    zenith,
    horizon,
    glow,
    duskMid,
    duskFar,
    moonDir,
    moonLight,
    uTime,
    uNight,
    uDusk,
    uMorn,
    uClouds,
    uCloudT,
    moonPos,
    setShelters: (title, index, kicker) => {
      const u = (clouds.material as ShaderMaterial).uniforms;
      (u.uShelterA.value as Vector4).set(...title);
      (u.uShelterB.value as Vector4).set(...index);
      (u.uShelterC.value as Vector4).set(...kicker);
    },
    placeMoon: (view) => {
      const pos = moonPos.clone();
      if (view.portrait) {
        pos.set(
          88.4 * ((view.min + view.max) / 2 + 0.06),
          (0.66 / view.zoom + view.cy) * 49.6 + 49,
          moonPos.z,
        );
      } else {
        pos.set(moonPos.x, moonPos.y + 49.6 * view.cy, moonPos.z);
      }
      moon.position.copy(pos);
      moon.updateMatrix();
      syncMoonDir(pos.clone().normalize());
    },
    setCloudCover: (cover) => {
      (clouds.material as ShaderMaterial).uniforms.uCover.value = cover;
    },
    setMoonGain: (gain) => {
      (moon.material as ShaderMaterial).uniforms.uMoonGain.value = gain;
    },
  };
}
