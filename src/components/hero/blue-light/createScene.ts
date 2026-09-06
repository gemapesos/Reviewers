import {
  BoxGeometry,
  Color,
  DirectionalLight,
  Euler,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Quaternion,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
} from "three";
import { createPostStack } from "@/components/hero/post/createPostStack";
import { bootRenderer } from "@/components/hero/shared/boot";
import { mixColor, mixNum } from "@/components/hero/shared/color";
import { disposeObject } from "@/components/hero/shared/dispose";
import { createSilhouetteMesh, createSilhouetteTexture } from "@/components/hero/shared/silhouette";
import { createSkyRig } from "@/components/hero/shared/skyRig";
import type { CreateSceneOptions, SceneHandle, Vec4 } from "@/components/hero/shared/types";
import { applyLetterboxView, createViewState, letterAmount, phoneAmount } from "@/components/hero/shared/view";
import { createSkyline } from "./city";
import { createFeed } from "./feed";
import { DESKTOP_SEEDS, LOOKS, MOBILE_SEEDS, type LookId, type Palette } from "./looks";

const LOOK_AT = new Vector3(0, 0.55, -3);
const MOON_POS = new Vector3(40, 68, -268);
const PHONE_POS: [number, number, number] = [0.92, -0.72, -2.85];
const FIGURE_POS: [number, number, number] = [1.05, -0.95, -3.05];

function paletteColors(p: Palette) {
  return {
    zenith: new Color(p.zenith),
    horizon: new Color(p.horizon),
    glow: new Color(p.glow),
    duskMid: new Color(p.duskMid),
    duskFar: new Color(p.duskFar),
    sunDir: new Vector3(...p.sunDir).normalize(),
    sunCol: new Color(p.sunCol),
    sunInt: p.sunInt,
    hemiSky: new Color(p.hemiSky),
    hemiGround: new Color(p.hemiGround),
    hemiInt: p.hemiInt,
    cover: p.cover,
    duskK: p.duskK,
    nightK: p.nightK,
    mornK: p.mornK,
    moonGain: p.moonGain,
    phone: p.phone,
    feed: p.feed,
    trim: p.trim,
    vignette: p.vignette,
    grainMul: p.grainMul,
    grain: p.grain,
    fgAlphaBoost: p.fgAlphaBoost,
  };
}

export function createScene(host: HTMLElement, options: CreateSceneOptions<LookId> = {}): SceneHandle<LookId> | null {
  const reduced =
    options.reducedMotion ?? window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const portrait0 = host.clientWidth < host.clientHeight;
  const seeds = portrait0 ? MOBILE_SEEDS : DESKTOP_SEEDS;
  const seed = options.seed ?? seeds[Math.floor(Math.random() * seeds.length)];

  const booted = bootRenderer(host, "blue-hero-unsupported");
  if (!booted) return null;
  const { canvas, renderer } = booted;

  const foliage = new Scene();
  const camera = new PerspectiveCamera(21, 1, 0.1, 700);
  camera.position.set(0, 0, 0);
  const baseQuat = new Quaternion();
  camera.lookAt(LOOK_AT);
  baseQuat.copy(camera.quaternion);

  const rig = createSkyRig({
    moonPos: MOON_POS,
    cover: LOOKS.late.cover,
    moonGain: LOOKS.late.moonGain,
    duskMid: LOOKS.late.duskMid,
    duskFar: LOOKS.late.duskFar,
  });

  const sun = new DirectionalLight(LOOKS.late.sunCol, LOOKS.late.sunInt);
  sun.position.copy(rig.sunDir).multiplyScalar(10);
  foliage.add(sun);
  const hemi = new HemisphereLight(LOOKS.late.hemiSky, LOOKS.late.hemiGround, LOOKS.late.hemiInt);
  foliage.add(hemi);

  const lateP = paletteColors(LOOKS.late);
  const blueP = paletteColors(LOOKS.blue);
  const riseP = paletteColors(LOOKS.sunrise);

  const ledge = new Mesh(
    new BoxGeometry(3.6, 0.18, 0.7),
    new MeshStandardMaterial({ color: "#1a1c22", roughness: 0.88, metalness: 0.08 }),
  );
  ledge.position.set(0.85, -1.42, -3.15);
  foliage.add(ledge);

  const silTex = createSilhouetteTexture("seated-phone");
  const figure = createSilhouetteMesh(silTex, {
    size: [0.95, 1.55],
    position: FIGURE_POS,
    base: [0.03, 0.035, 0.045],
    rimCol: [0.35, 0.72, 0.95],
    rim: 0.85,
    lightPos: PHONE_POS,
  });
  foliage.add(figure);

  const phone = new Mesh(
    new PlaneGeometry(0.09, 0.16),
    new MeshStandardMaterial({
      color: "#d8f4ff",
      emissive: "#7ad8ff",
      emissiveIntensity: 2.2,
      roughness: 0.2,
      metalness: 0,
    }),
  );
  phone.position.set(...PHONE_POS);
  phone.rotation.set(-0.55, 0.35, 0.08);
  foliage.add(phone);

  const phoneLight = new PointLight("#7ad8ff", 1.35, 2.1, 2);
  phoneLight.position.set(...PHONE_POS);
  foliage.add(phoneLight);
  let phoneBase = 1.35;

  const feed = createFeed(52, PHONE_POS);
  foliage.add(feed.mesh);

  const skyline = createSkyline(seed);
  foliage.add(skyline.buildings);
  foliage.add(skyline.windows);

  const view = createViewState(portrait0);
  const post = createPostStack({
    focusFar: 1 / MOON_POS.length(),
    nearFocus: 1 / 2.4,
  });

  function applyLook(blue: number, rise: number) {
    mixColor(rig.zenith, lateP.zenith, blueP.zenith, riseP.zenith, blue, rise);
    mixColor(rig.horizon, lateP.horizon, blueP.horizon, riseP.horizon, blue, rise);
    mixColor(rig.glow, lateP.glow, blueP.glow, riseP.glow, blue, rise);
    mixColor(rig.duskMid, lateP.duskMid, blueP.duskMid, riseP.duskMid, blue, rise);
    mixColor(rig.duskFar, lateP.duskFar, blueP.duskFar, riseP.duskFar, blue, rise);
    rig.sunDir
      .set(0, 0, 0)
      .addScaledVector(lateP.sunDir, 1 - blue - rise)
      .addScaledVector(blueP.sunDir, blue)
      .addScaledVector(riseP.sunDir, rise)
      .normalize();
    sun.position.copy(rig.sunDir).multiplyScalar(10);
    mixColor(sun.color, lateP.sunCol, blueP.sunCol, riseP.sunCol, blue, rise);
    sun.intensity = mixNum(lateP.sunInt, blueP.sunInt, riseP.sunInt, blue, rise);
    mixColor(hemi.color, lateP.hemiSky, blueP.hemiSky, riseP.hemiSky, blue, rise);
    mixColor(hemi.groundColor, lateP.hemiGround, blueP.hemiGround, riseP.hemiGround, blue, rise);
    hemi.intensity = mixNum(lateP.hemiInt, blueP.hemiInt, riseP.hemiInt, blue, rise);
    rig.uNight.value = mixNum(lateP.nightK, blueP.nightK, riseP.nightK, blue, rise);
    rig.uDusk.value = mixNum(lateP.duskK, blueP.duskK, riseP.duskK, blue, rise);
    rig.uMorn.value = mixNum(lateP.mornK, blueP.mornK, riseP.mornK, blue, rise);
    rig.setCloudCover(mixNum(lateP.cover, blueP.cover, riseP.cover, blue, rise));
    rig.setMoonGain(mixNum(lateP.moonGain, blueP.moonGain, riseP.moonGain, blue, rise));
    const phoneGain = mixNum(lateP.phone, blueP.phone, riseP.phone, blue, rise);
    phoneBase = 1.35 * phoneGain;
    phoneLight.intensity = phoneBase;
    (phone.material as MeshStandardMaterial).emissiveIntensity = 2.2 * phoneGain;
    feed.setGain(phoneGain);
    skyline.uGain.value = mixNum(1, 0.7, 1.15, blue, rise);
    post.setGrade({
      trim: [
        mixNum(lateP.trim[0], blueP.trim[0], riseP.trim[0], blue, rise),
        mixNum(lateP.trim[1], blueP.trim[1], riseP.trim[1], blue, rise),
        mixNum(lateP.trim[2], blueP.trim[2], riseP.trim[2], blue, rise),
      ],
      vignette: mixNum(lateP.vignette, blueP.vignette, riseP.vignette, blue, rise),
      grainMul: mixNum(lateP.grainMul, blueP.grainMul, riseP.grainMul, blue, rise),
      grain: mixNum(lateP.grain, blueP.grain, riseP.grain, blue, rise),
      fgAlphaBoost: mixNum(lateP.fgAlphaBoost, blueP.fgAlphaBoost, riseP.fgAlphaBoost, blue, rise),
    });
  }

  const targetLook = { b: 0, r: 0 };
  const currentLook = { b: 0, r: 0 };

  function lookSunDir(look: LookId, out: Vector3) {
    if (look === "blue") out.copy(blueP.sunDir);
    else if (look === "sunrise") out.copy(riseP.sunDir);
    else out.copy(lateP.sunDir);
  }

  function setLook(look: LookId) {
    const cu = (rig.clouds.material as ShaderMaterial).uniforms;
    const from = cu.uShadeFrom.value as Vector3;
    const to = cu.uShadeTo.value as Vector3;
    from.lerp(to, cu.uShadeMix.value as number).normalize();
    lookSunDir(look, to);
    cu.uShadeMix.value = 0;
    targetLook.b = look === "blue" ? 1 : 0;
    targetLook.r = look === "sunrise" ? 1 : 0;
    if (reduced) {
      currentLook.b = targetLook.b;
      currentLook.r = targetLook.r;
      applyLook(currentLook.b, currentLook.r);
      from.copy(to);
      cu.uShadeMix.value = 1;
    }
  }

  function setShelters(title: Vec4, index: Vec4, kicker: Vec4) {
    rig.setShelters(title, index, kicker);
  }

  function applyView() {
    applyLetterboxView(camera, view);
    const letter = letterAmount(view);
    const phoneAmt = phoneAmount(view);
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const u = (rig.clouds.material as ShaderMaterial).uniforms;
    u.uDeckFine.value = lerp(1 + 0.5 * letter, 1.7, phoneAmt);
    u.uShelterReach.value = lerp(0.2 + 0.06 * letter, 0.18, phoneAmt);
    u.uCoverBoost.value = lerp(-0.08 * letter, 0.02, phoneAmt);
    rig.placeMoon(view);
  }

  const sizeState = { w: 0, h: 0, dpr: 0 };
  function resize(nextW?: number, nextH?: number) {
    const w = nextW || host.clientWidth;
    const h = nextH || host.clientHeight;
    if (!w || !h) return;
    const dpr = nextW ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    if (w === sizeState.w && h === sizeState.h && dpr === sizeState.dpr) return;
    sizeState.w = w;
    sizeState.h = h;
    sizeState.dpr = dpr;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = 21;
    view.w = w;
    view.h = h;
    applyView();
    post.resize(w * dpr, h * dpr);
  }

  const listeners: Array<() => void> = [];
  const on = (target: EventTarget, type: string, fn: EventListener, opts?: AddEventListenerOptions) => {
    target.addEventListener(type, fn, opts);
    listeners.push(() => target.removeEventListener(type, fn, opts));
  };
  let pointerX = 0;
  let pointerY = 0;
  let pointerTX = 0;
  let pointerTY = 0;
  const hostRect = { left: 0, top: 0, width: 0, height: 0 };
  const cacheHostRect = () => {
    const rect = host.getBoundingClientRect();
    hostRect.left = rect.left;
    hostRect.top = rect.top;
    hostRect.width = rect.width;
    hostRect.height = rect.height;
  };
  let paused = false;
  on(host, "pointermove", (event) => {
    if (paused) return;
    const e = event as PointerEvent;
    if (!hostRect.width) return;
    pointerTX = ((e.clientX - hostRect.left) / hostRect.width) * 2 - 1;
    pointerTY = ((e.clientY - hostRect.top) / hostRect.height) * 2 - 1;
  });
  on(window, "scroll", cacheHostRect, { passive: true });
  on(window, "resize", () => {
    cacheHostRect();
    resize();
  });
  const ro = new ResizeObserver(() => {
    cacheHostRect();
    resize();
  });
  ro.observe(host);
  listeners.push(() => ro.disconnect());
  cacheHostRect();

  let last = 0;
  let prev = 0;
  let drawn = false;
  const sway = new Euler();
  const extra = new Quaternion();
  const scratch = new Vector3();
  const inv = new Quaternion();

  setLook(options.look ?? "late");
  currentLook.b = targetLook.b;
  currentLook.r = targetLook.r;
  applyLook(currentLook.b, currentLook.r);
  {
    const cu = (rig.clouds.material as ShaderMaterial).uniforms;
    lookSunDir(options.look ?? "late", cu.uShadeFrom.value as Vector3);
    (cu.uShadeTo.value as Vector3).copy(cu.uShadeFrom.value as Vector3);
    cu.uShadeMix.value = 1;
  }
  if (options.shelters) setShelters(...options.shelters);
  resize();

  const tick = (now: number) => {
    if (now - last < 30) return;
    last = now;
    let dt = prev ? (now - prev) / 1000 : 0.016;
    prev = now;
    if (dt > 2.5) dt = 0.016;
    dt = Math.min(dt, 0.05);
    rig.uTime.value += reduced ? 0 : dt;
    const t = rig.uTime.value;
    skyline.uTime.value = t;

    if (currentLook.b !== targetLook.b || currentLook.r !== targetLook.r) {
      const k = 1 - Math.exp(-dt * (reduced ? 60 : 2.2));
      for (const key of ["b", "r"] as const) {
        currentLook[key] += (targetLook[key] - currentLook[key]) * k;
        if (Math.abs(currentLook[key] - targetLook[key]) < 0.001) currentLook[key] = targetLook[key];
      }
      applyLook(currentLook.b, currentLook.r);
    }
    const shadeMix = (rig.clouds.material as ShaderMaterial).uniforms.uShadeMix;
    if ((shadeMix.value as number) < 1) {
      const k = 1 - Math.exp(-dt * (reduced ? 60 : 2.2));
      shadeMix.value = (shadeMix.value as number) + (1 - (shadeMix.value as number)) * k;
      if ((shadeMix.value as number) > 0.999) shadeMix.value = 1;
    }
    if (!reduced) rig.uCloudT.value += dt;
    const density = mixNum(LOOKS.late.feed, LOOKS.blue.feed, LOOKS.sunrise.feed, currentLook.b, currentLook.r);
    feed.tick(dt, reduced, PHONE_POS, density);
    phoneLight.intensity = phoneBase * (0.92 + 0.08 * (0.5 + 0.5 * Math.sin(t * 7.4)));

    post.stepFocus(dt, reduced);
    const live = reduced ? 0 : 1;
    pointerX += (pointerTX - pointerX) * (1 - Math.exp(-(3 * dt)));
    pointerY += (pointerTY - pointerY) * (1 - Math.exp(-(3 * dt)));
    sway.set(
      (0.5 * Math.sin(0.083 * t + 1.2) + 0.3 * Math.sin(0.19 * t)) * 0.0018 * live - 0.00275 * pointerY * live,
      (0.55 * Math.sin(0.062 * t) + 0.3 * Math.sin(0.151 * t + 2.1)) * 0.0022 * live - 0.0045 * pointerX * live,
      0,
      "YXZ",
    );
    camera.quaternion.copy(baseQuat).multiply(extra.setFromEuler(sway));
    const shift = (rig.clouds.material as ShaderMaterial).uniforms.uShelterShift.value as Vector2;
    scratch.set(0, 0, -1).applyQuaternion(inv.copy(extra).invert()).applyMatrix4(camera.projectionMatrix);
    const sx = scratch.x;
    const sy = scratch.y;
    scratch.set(0, 0, -1).applyMatrix4(camera.projectionMatrix);
    shift.set((sx - scratch.x) * 0.5, -(0.5 * (sy - scratch.y)));
    post.setGrainTime(reduced ? 0.37 : t % 1);
    try {
      const ok = post.render(renderer, camera, {
        sky: rig.skyScene,
        clouds: rig.cloudScene,
        foreground: foliage,
        cloudsOn: rig.uClouds.value > 0.001,
      });
      if (!drawn && ok) {
        drawn = true;
        canvas.classList.add("is-drawn");
      }
    } catch (error) {
      console.error("Blue-light render failed", error);
      return;
    }
  };

  const startLoop = () => renderer.setAnimationLoop(tick);
  const stopLoop = () => renderer.setAnimationLoop(null);
  startLoop();

  return {
    setLook,
    setShelters,
    setPaused: (value) => {
      if (value === paused) return;
      paused = value;
      if (paused) stopLoop();
      else startLoop();
    },
    dispose: () => {
      stopLoop();
      for (const off of listeners) off();
      post.dispose();
      foliage.remove(feed.mesh);
      feed.dispose();
      disposeObject(foliage);
      disposeObject(rig.skyScene);
      disposeObject(rig.cloudScene);
      silTex.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
