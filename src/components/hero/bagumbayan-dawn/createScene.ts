import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  Euler,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  DoubleSide,
} from "three";
import { generateTree, mergeTrees, shuffleInPlace } from "@/components/hero/sky-branches/branches";
import { createBarkTextures, createLeafAtlas } from "@/components/hero/sky-branches/textures";
import { createPostStack } from "@/components/hero/post/createPostStack";
import { bootRenderer } from "@/components/hero/shared/boot";
import { mixColor, mixNum } from "@/components/hero/shared/color";
import { disposeObject } from "@/components/hero/shared/dispose";
import { createInkPlane, createInkTextTexture, setInkShelters } from "@/components/hero/shared/inkText";
import { createLeafMaterial, placeLeaves } from "@/components/hero/shared/leaves";
import { createSilhouetteMesh, createSilhouetteTexture } from "@/components/hero/shared/silhouette";
import { createSkyRig } from "@/components/hero/shared/skyRig";
import type { CreateSceneOptions, SceneHandle, Vec4 } from "@/components/hero/shared/types";
import { applyLetterboxView, createViewState, letterAmount, phoneAmount } from "@/components/hero/shared/view";
import { attachWind } from "@/components/hero/shared/windMaterial";
import { buildGrass } from "./grass";
import { createLampPost } from "./lamp";
import { DESKTOP_SEEDS, INK_LINES, LOOKS, MOBILE_SEEDS, type LookId, type Palette } from "./looks";

const LOOK_AT = new Vector3(0, 0.55, -3);
const MOON_POS = new Vector3(36, 32, -268);

const ACACIAS = [
  {
    origin: [-1.55, -1.72, -2.65] as [number, number, number],
    rootDir: [0.55, 1, 0.12] as [number, number, number],
    trunkLen: 1.55,
    trunkRadius: 0.022,
    leafDensity: 1.1,
    childrenByDepth: [7, 4, 2],
    portraitDrop: 0.32,
  },
  {
    origin: [1.72, -0.22, -2.35] as [number, number, number],
    rootDir: [-1, 0.28, 0.1] as [number, number, number],
    trunkLen: 1.85,
    trunkRadius: 0.032,
    leafDensity: 0.55,
    childrenByDepth: [5, 3, 2],
    portraitDrop: 0.48,
  },
];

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
    leafSun: new Color(p.leafSun),
    leafSky: new Color(p.leafSky),
    leafGround: new Color(p.leafGround),
    cover: p.cover,
    duskK: p.duskK,
    nightK: p.nightK,
    mornK: p.mornK,
    moonGain: p.moonGain,
    inkOpacity: p.inkOpacity,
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

  const booted = bootRenderer(host, "dawn-hero-unsupported");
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
    cover: LOOKS.dawn.cover,
    moonGain: LOOKS.dawn.moonGain,
    duskMid: LOOKS.dawn.duskMid,
    duskFar: LOOKS.dawn.duskFar,
  });

  const uWind = { value: reduced ? 0 : 0.38 };
  const windAmp = reduced ? 0 : 0.38;

  const sun = new DirectionalLight(LOOKS.dawn.sunCol, LOOKS.dawn.sunInt);
  sun.position.copy(rig.sunDir).multiplyScalar(10);
  foliage.add(sun);
  const hemi = new HemisphereLight(LOOKS.dawn.hemiSky, LOOKS.dawn.hemiGround, LOOKS.dawn.hemiInt);
  foliage.add(hemi);

  const dawnP = paletteColors(LOOKS.dawn);
  const beforeP = paletteColors(LOOKS.before);
  const sepiaP = paletteColors(LOOKS.sepia);

  const { albedo: barkMap, normal: barkNormal } = createBarkTextures();
  const leafMap = createLeafAtlas();
  const barkMat = new MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.82,
    metalness: 0,
    map: barkMap,
    normalMap: barkNormal,
    normalScale: new Vector2(0.55, 0.55),
  });
  barkMap.wrapS = barkMap.wrapT = RepeatWrapping;
  barkNormal.wrapS = barkNormal.wrapT = RepeatWrapping;
  attachWind(barkMat, rig.uTime, uWind);

  const leafMat = createLeafMaterial({
    map: { value: leafMap },
    uTime: rig.uTime,
    uWind,
    uInertia: { value: 1 },
    uNight: rig.uNight,
    uDusk: rig.uDusk,
    uSunDir: { value: rig.sunDir },
    uSunCol: { value: dawnP.leafSun.clone() },
    uSkyCol: { value: dawnP.leafSky.clone() },
    uGroundCol: { value: dawnP.leafGround.clone() },
  });

  const view = createViewState(portrait0);
  let branchMesh: Mesh | null = null;
  let leafMesh: Mesh | null = null;
  let grassMesh: Mesh | null = null;

  function rebuildFoliage() {
    if (branchMesh) {
      foliage.remove(branchMesh);
      branchMesh.geometry.dispose();
    }
    if (leafMesh) {
      foliage.remove(leafMesh);
      leafMesh.geometry.dispose();
    }
    if (grassMesh) {
      foliage.remove(grassMesh);
      grassMesh.geometry.dispose();
    }

    const parts = ACACIAS.map((layout, index) => {
      const origin = view.portrait
        ? ([layout.origin[0], layout.origin[1] - layout.portraitDrop, layout.origin[2]] as [number, number, number])
        : layout.origin;
      return generateTree(seed + 101 * index, {
        origin,
        rootDir: layout.rootDir,
        trunkLen: layout.trunkLen,
        trunkRadius: layout.trunkRadius,
        leafDensity: layout.leafDensity,
        childrenByDepth: layout.childrenByDepth,
        wobble: 0.28,
        maxDepth: 3,
        radialByDepth: [14, 11, 8, 6],
        childAngle: [0.5, 0.95],
        twigLift: 0.04,
        tipLift: 0.08,
        barkDark: [1.1, 1.02, 0.98],
        barkLight: [1.5, 1.38, 1.28],
      });
    });
    const merged = mergeTrees(parts);
    const geo = new BufferGeometry();
    geo.setAttribute("position", new BufferAttribute(merged.positions, 3));
    geo.setAttribute("normal", new BufferAttribute(merged.normals, 3));
    geo.setAttribute("color", new BufferAttribute(merged.colors, 3));
    geo.setAttribute("aFlex", new BufferAttribute(merged.flex, 1));
    geo.setAttribute("uv", new BufferAttribute(merged.uvs, 2));
    geo.setIndex(new BufferAttribute(merged.indices, 1));
    branchMesh = new Mesh(geo, barkMat);
    branchMesh.frustumCulled = false;
    foliage.add(branchMesh);

    const shuffled = shuffleInPlace(merged.anchors.slice(), seed);
    const leafCount = Math.min(shuffled.length, Math.round(merged.anchors.length / 2.4));
    leafMesh = placeLeaves(shuffled.slice(0, leafCount), leafMat, 0.088);
    if (leafMesh) foliage.add(leafMesh);

    const grass = buildGrass(seed, view.portrait);
    const ggeo = new BufferGeometry();
    ggeo.setAttribute("position", new BufferAttribute(grass.positions, 3));
    ggeo.setAttribute("normal", new BufferAttribute(grass.normals, 3));
    ggeo.setAttribute("color", new BufferAttribute(grass.colors, 3));
    ggeo.setAttribute("aFlex", new BufferAttribute(grass.flex, 1));
    ggeo.setAttribute("uv", new BufferAttribute(grass.uvs, 2));
    ggeo.setIndex(new BufferAttribute(grass.indices, 1));
    grassMesh = new Mesh(
      ggeo,
      new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, side: DoubleSide }),
    );
    attachWind(grassMesh.material as MeshStandardMaterial, rig.uTime, uWind);
    grassMesh.frustumCulled = false;
    foliage.add(grassMesh);
  }

  rebuildFoliage();

  const ground = new Mesh(
    new PlaneGeometry(40, 28),
    new MeshStandardMaterial({ color: "#1c1814", roughness: 0.95, metalness: 0 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -1.74, -8);
  foliage.add(ground);

  const water = new Mesh(
    new PlaneGeometry(220, 90),
    new MeshStandardMaterial({ color: "#1a2438", roughness: 0.55, metalness: 0.08 }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, -6.5, -70);
  rig.skyScene.add(water);

  const lamp = createLampPost();
  foliage.add(lamp);

  const silTex = createSilhouetteTexture("standing-bound");
  const figure = createSilhouetteMesh(silTex, {
    size: [1.15, 2.3],
    position: [-0.95, -0.62, -11.5],
    base: [0.03, 0.03, 0.035],
    rimCol: [0.55, 0.42, 0.32],
    rim: 0.12,
    lightPos: [0.2, 1.4, 6],
  });
  foliage.add(figure);

  const fontFamily = getComputedStyle(host).fontFamily || "cursive";
  let inkTex = createInkTextTexture({
    lines: INK_LINES,
    font: `${fontFamily}, cursive`,
    fill: "#1a120c",
  });
  const ink = createInkPlane(inkTex, {
    size: [42, 18],
    position: [4, 7.5, -48],
    opacity: LOOKS.dawn.inkOpacity,
    tint: [0.14, 0.1, 0.07],
    drift: [0.003, 0.0008],
  });
  rig.skyScene.add(ink);

  document.fonts.ready.then(() => {
    const next = createInkTextTexture({
      lines: INK_LINES,
      font: `${getComputedStyle(host).fontFamily || fontFamily}, cursive`,
      fill: "#1a120c",
    });
    (ink.material as ShaderMaterial).uniforms.map.value = next;
    inkTex.dispose();
    inkTex = next;
  });

  const post = createPostStack({
    focusFar: 1 / MOON_POS.length(),
    nearFocus: 1 / 2.4,
  });

  function applyLook(before: number, sepia: number) {
    const p0 = dawnP;
    const p1 = beforeP;
    const p2 = sepiaP;
    mixColor(rig.zenith, p0.zenith, p1.zenith, p2.zenith, before, sepia);
    mixColor(rig.horizon, p0.horizon, p1.horizon, p2.horizon, before, sepia);
    mixColor(rig.glow, p0.glow, p1.glow, p2.glow, before, sepia);
    mixColor(rig.duskMid, p0.duskMid, p1.duskMid, p2.duskMid, before, sepia);
    mixColor(rig.duskFar, p0.duskFar, p1.duskFar, p2.duskFar, before, sepia);
    rig.sunDir
      .set(0, 0, 0)
      .addScaledVector(p0.sunDir, 1 - before - sepia)
      .addScaledVector(p1.sunDir, before)
      .addScaledVector(p2.sunDir, sepia)
      .normalize();
    sun.position.copy(rig.sunDir).multiplyScalar(10);
    mixColor(sun.color, p0.sunCol, p1.sunCol, p2.sunCol, before, sepia);
    sun.intensity = mixNum(p0.sunInt, p1.sunInt, p2.sunInt, before, sepia);
    mixColor(hemi.color, p0.hemiSky, p1.hemiSky, p2.hemiSky, before, sepia);
    mixColor(hemi.groundColor, p0.hemiGround, p1.hemiGround, p2.hemiGround, before, sepia);
    hemi.intensity = mixNum(p0.hemiInt, p1.hemiInt, p2.hemiInt, before, sepia);
    mixColor(leafMat.uniforms.uSunCol.value as Color, p0.leafSun, p1.leafSun, p2.leafSun, before, sepia);
    mixColor(leafMat.uniforms.uSkyCol.value as Color, p0.leafSky, p1.leafSky, p2.leafSky, before, sepia);
    mixColor(
      leafMat.uniforms.uGroundCol.value as Color,
      p0.leafGround,
      p1.leafGround,
      p2.leafGround,
      before,
      sepia,
    );
    rig.uNight.value = mixNum(p0.nightK, p1.nightK, p2.nightK, before, sepia);
    rig.uDusk.value = mixNum(p0.duskK, p1.duskK, p2.duskK, before, sepia);
    rig.uMorn.value = mixNum(p0.mornK, p1.mornK, p2.mornK, before, sepia);
    rig.setCloudCover(mixNum(p0.cover, p1.cover, p2.cover, before, sepia));
    rig.setMoonGain(mixNum(p0.moonGain, p1.moonGain, p2.moonGain, before, sepia));
    (ink.material as ShaderMaterial).uniforms.uOpacity.value = mixNum(
      p0.inkOpacity,
      p1.inkOpacity,
      p2.inkOpacity,
      before,
      sepia,
    );
    post.setGrade({
      trim: [
        mixNum(p0.trim[0], p1.trim[0], p2.trim[0], before, sepia),
        mixNum(p0.trim[1], p1.trim[1], p2.trim[1], before, sepia),
        mixNum(p0.trim[2], p1.trim[2], p2.trim[2], before, sepia),
      ],
      vignette: mixNum(p0.vignette, p1.vignette, p2.vignette, before, sepia),
      grainMul: mixNum(p0.grainMul, p1.grainMul, p2.grainMul, before, sepia),
      grain: mixNum(p0.grain, p1.grain, p2.grain, before, sepia),
      fgAlphaBoost: mixNum(p0.fgAlphaBoost, p1.fgAlphaBoost, p2.fgAlphaBoost, before, sepia),
    });
  }

  const targetLook = { b: 0, s: 0 };
  const currentLook = { b: 0, s: 0 };

  function lookSunDir(look: LookId, out: Vector3) {
    if (look === "before") out.copy(beforeP.sunDir);
    else if (look === "sepia") out.copy(sepiaP.sunDir);
    else out.copy(dawnP.sunDir);
  }

  function setLook(look: LookId) {
    const cu = (rig.clouds.material as ShaderMaterial).uniforms;
    const from = cu.uShadeFrom.value as Vector3;
    const to = cu.uShadeTo.value as Vector3;
    from.lerp(to, cu.uShadeMix.value as number).normalize();
    lookSunDir(look, to);
    cu.uShadeMix.value = 0;
    targetLook.b = look === "before" ? 1 : 0;
    targetLook.s = look === "sepia" ? 1 : 0;
    if (reduced) {
      currentLook.b = targetLook.b;
      currentLook.s = targetLook.s;
      applyLook(currentLook.b, currentLook.s);
      from.copy(to);
      cu.uShadeMix.value = 1;
    }
  }

  function setShelters(title: Vec4, index: Vec4, kicker: Vec4) {
    rig.setShelters(title, index, kicker);
    setInkShelters(ink, title, index, kicker);
  }

  function applyView() {
    applyLetterboxView(camera, view);
    const letter = letterAmount(view);
    const phone = phoneAmount(view);
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const u = (rig.clouds.material as ShaderMaterial).uniforms;
    u.uDeckFine.value = lerp(1.2 + 0.6 * letter, 2.05, phone);
    u.uShelterReach.value = lerp(0.2 + 0.06 * letter, 0.18, phone);
    u.uCoverBoost.value = lerp(0.06 * letter, 0.12, phone);
    u.uWarmK.value = lerp(1.05, 1.1, phone);
    rig.placeMoon(view);
  }

  const sizeState = { w: 0, h: 0, dpr: 0 };

  function resize(nextW?: number, nextH?: number) {
    const w = nextW || host.clientWidth;
    const h = nextH || host.clientHeight;
    if (!w || !h) return;
    const dpr = nextW ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    if (w === sizeState.w && h === sizeState.h && dpr === sizeState.dpr) return;
    const wasPortrait = view.portrait;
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
    if (wasPortrait !== view.portrait && !nextW) rebuildFoliage();
    post.resize(w * dpr, h * dpr);
    const inkU = (ink.material as ShaderMaterial).uniforms;
    inkU.uRes.value.set(w * dpr, h * dpr);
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
    if (!hostRect.width || !hostRect.height) return;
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

  setLook(options.look ?? "dawn");
  currentLook.b = targetLook.b;
  currentLook.s = targetLook.s;
  applyLook(currentLook.b, currentLook.s);
  {
    const cu = (rig.clouds.material as ShaderMaterial).uniforms;
    lookSunDir(options.look ?? "dawn", cu.uShadeFrom.value as Vector3);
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
    uWind.value = windAmp * (0.62 + 0.28 * Math.sin(0.21 * t) + 0.1 * Math.sin(0.57 * t + 1.7));

    if (currentLook.b !== targetLook.b || currentLook.s !== targetLook.s) {
      const k = 1 - Math.exp(-dt * (reduced ? 60 : 2.2));
      for (const key of ["b", "s"] as const) {
        currentLook[key] += (targetLook[key] - currentLook[key]) * k;
        if (Math.abs(currentLook[key] - targetLook[key]) < 0.001) currentLook[key] = targetLook[key];
      }
      applyLook(currentLook.b, currentLook.s);
    }

    const shadeMix = (rig.clouds.material as ShaderMaterial).uniforms.uShadeMix;
    if ((shadeMix.value as number) < 1) {
      const k = 1 - Math.exp(-dt * (reduced ? 60 : 2.2));
      shadeMix.value = (shadeMix.value as number) + (1 - (shadeMix.value as number)) * k;
      if ((shadeMix.value as number) > 0.999) shadeMix.value = 1;
    }
    if (!reduced) rig.uCloudT.value += dt;

    post.stepFocus(dt, reduced);
    const live = reduced ? 0 : 1;
    pointerX += (pointerTX - pointerX) * (1 - Math.exp(-(3 * dt)));
    pointerY += (pointerTY - pointerY) * (1 - Math.exp(-(3 * dt)));
    const yaw =
      (0.55 * Math.sin(0.062 * t) + 0.3 * Math.sin(0.151 * t + 2.1)) * 0.0022 * live - 0.0045 * pointerX * live;
    const pitch =
      (0.5 * Math.sin(0.083 * t + 1.2) + 0.3 * Math.sin(0.19 * t)) * 0.0018 * live - 0.00275 * pointerY * live;
    sway.set(pitch, yaw, 0, "YXZ");
    camera.quaternion.copy(baseQuat).multiply(extra.setFromEuler(sway));

    const shift = (rig.clouds.material as ShaderMaterial).uniforms.uShelterShift.value as Vector2;
    scratch.set(0, 0, -1).applyQuaternion(inv.copy(extra).invert()).applyMatrix4(camera.projectionMatrix);
    const sx = scratch.x;
    const sy = scratch.y;
    scratch.set(0, 0, -1).applyMatrix4(camera.projectionMatrix);
    shift.set((sx - scratch.x) * 0.5, -(0.5 * (sy - scratch.y)));
    ((ink.material as ShaderMaterial).uniforms.uShelterShift.value as Vector2).copy(shift);
    (ink.material as ShaderMaterial).uniforms.uTime.value = t;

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
      console.error("Bagumbayan-dawn render failed", error);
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
      disposeObject(foliage);
      disposeObject(rig.skyScene);
      disposeObject(rig.cloudScene);
      barkMap.dispose();
      barkNormal.dispose();
      leafMap.dispose();
      silTex.dispose();
      inkTex.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
