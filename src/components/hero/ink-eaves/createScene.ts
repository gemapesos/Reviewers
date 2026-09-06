import {
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  Euler,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PointLight,
  Quaternion,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
} from "three";
import { generateTree, mergeTrees, shuffleInPlace } from "@/components/hero/sky-branches/branches";
import { createBarkTextures } from "@/components/hero/sky-branches/textures";
import { createPostStack } from "@/components/hero/post/createPostStack";
import { bootRenderer } from "@/components/hero/shared/boot";
import { mixColor, mixNum } from "@/components/hero/shared/color";
import { disposeObject } from "@/components/hero/shared/dispose";
import { createInkPlane, createInkTextTexture, setInkShelters } from "@/components/hero/shared/inkText";
import { createLeafMaterial, placeLeaves } from "@/components/hero/shared/leaves";
import { createSkyRig } from "@/components/hero/shared/skyRig";
import type { CreateSceneOptions, SceneHandle, Vec4 } from "@/components/hero/shared/types";
import { applyLetterboxView, createViewState, letterAmount, phoneAmount } from "@/components/hero/shared/view";
import { attachWind } from "@/components/hero/shared/windMaterial";
import { buildEaves } from "./eaves";
import { DESKTOP_SEEDS, LOOKS, MOBILE_SEEDS, POEM, type LookId, type Palette } from "./looks";
import { MOUNTAINS_FRAGMENT, MOUNTAINS_VERTEX } from "./shaders/mountains";
import { createBambooLeafAtlas } from "./textures";

const LOOK_AT = new Vector3(0, 0.55, -3);
const MOON_POS = new Vector3(42, 62, -268);
const CJK_FONT = `"Kaiti SC", "KaiTi", "STKaiti", "Noto Serif CJK SC", serif`;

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
    lantern: p.lantern,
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

  const booted = bootRenderer(host, "eaves-hero-unsupported");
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
    cover: LOOKS.dusk.cover,
    moonGain: LOOKS.dusk.moonGain,
    duskMid: LOOKS.dusk.duskMid,
    duskFar: LOOKS.dusk.duskFar,
  });
  rig.moon.scale.setScalar(1.35);
  rig.moon.updateMatrix();

  const mountains = new Mesh(
    rig.sky.geometry,
    new ShaderMaterial({
      side: BackSide,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uInk: { value: new Color("#1c1814") },
        uMist: { value: new Color("#8a90a4") },
        uNight: rig.uNight,
        uInkLook: { value: 0 },
      },
      vertexShader: MOUNTAINS_VERTEX,
      fragmentShader: MOUNTAINS_FRAGMENT,
    }),
  );
  mountains.matrixAutoUpdate = false;
  mountains.updateMatrix();
  rig.skyScene.add(mountains);

  const uWind = { value: reduced ? 0 : 0.28 };
  const windAmp = reduced ? 0 : 0.28;

  const sun = new DirectionalLight(LOOKS.dusk.sunCol, LOOKS.dusk.sunInt);
  sun.position.copy(rig.sunDir).multiplyScalar(10);
  foliage.add(sun);
  const hemi = new HemisphereLight(LOOKS.dusk.hemiSky, LOOKS.dusk.hemiGround, LOOKS.dusk.hemiInt);
  foliage.add(hemi);

  const duskP = paletteColors(LOOKS.dusk);
  const nightP = paletteColors(LOOKS.night);
  const inkP = paletteColors(LOOKS.ink);

  const { albedo: barkMap, normal: barkNormal } = createBarkTextures();
  const leafMap = createBambooLeafAtlas();
  const barkMat = new MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.78,
    metalness: 0,
    map: barkMap,
    normalMap: barkNormal,
    normalScale: new Vector2(0.4, 0.4),
  });
  barkMap.wrapS = barkMap.wrapT = RepeatWrapping;
  barkNormal.wrapS = barkNormal.wrapT = RepeatWrapping;
  attachWind(barkMat, rig.uTime, uWind);

  const tileMat = new MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.62,
    metalness: 0.04,
  });

  const leafMat = createLeafMaterial({
    map: { value: leafMap },
    uTime: rig.uTime,
    uWind,
    uInertia: { value: 0.7 },
    uNight: rig.uNight,
    uDusk: rig.uDusk,
    uSunDir: { value: rig.sunDir },
    uSunCol: { value: duskP.leafSun.clone() },
    uSkyCol: { value: duskP.leafSky.clone() },
    uGroundCol: { value: duskP.leafGround.clone() },
  });

  const view = createViewState(portrait0);
  let bambooMesh: Mesh | null = null;
  let leafMesh: Mesh | null = null;
  let roofMesh: Mesh | null = null;
  const lanternMeshes: Mesh[] = [];
  const lanternLights: PointLight[] = [];
  const lanternBase: Vector3[] = [];

  function rebuild() {
    if (bambooMesh) {
      foliage.remove(bambooMesh);
      bambooMesh.geometry.dispose();
    }
    if (leafMesh) {
      foliage.remove(leafMesh);
      leafMesh.geometry.dispose();
    }
    if (roofMesh) {
      foliage.remove(roofMesh);
      roofMesh.geometry.dispose();
    }
    for (const mesh of lanternMeshes) {
      foliage.remove(mesh);
      mesh.geometry.dispose();
    }
    lanternMeshes.length = 0;
    for (const light of lanternLights) foliage.remove(light);
    lanternLights.length = 0;
    lanternBase.length = 0;

    const drop = view.portrait ? 0.28 : 0;
    const parts = [
      generateTree(seed + 3, {
        origin: [-1.55, -1.75 - drop, -2.7],
        rootDir: [0.08, 1, 0.04],
        trunkLen: 2.35,
        trunkRadius: 0.012,
        wobble: 0.08,
        maxDepth: 3,
        childrenByDepth: [3, 3, 2],
        radialByDepth: [8, 7, 6, 5],
        childAngle: [0.18, 0.42],
        leafDensity: 0.7,
        twigLift: 0.12,
        tipLift: 0.16,
        barkDark: [0.7, 0.95, 0.62],
        barkLight: [1.1, 1.25, 0.85],
      }),
      generateTree(seed + 9, {
        origin: [-1.28, -1.8 - drop, -3.05],
        rootDir: [-0.05, 1, 0.08],
        trunkLen: 2.05,
        trunkRadius: 0.01,
        wobble: 0.07,
        maxDepth: 3,
        childrenByDepth: [2, 3, 2],
        radialByDepth: [8, 7, 6, 5],
        childAngle: [0.16, 0.4],
        leafDensity: 0.65,
        twigLift: 0.12,
        tipLift: 0.16,
        barkDark: [0.7, 0.95, 0.62],
        barkLight: [1.1, 1.25, 0.85],
      }),
    ];
    const merged = mergeTrees(parts);
    const geo = new BufferGeometry();
    geo.setAttribute("position", new BufferAttribute(merged.positions, 3));
    geo.setAttribute("normal", new BufferAttribute(merged.normals, 3));
    geo.setAttribute("color", new BufferAttribute(merged.colors, 3));
    geo.setAttribute("aFlex", new BufferAttribute(merged.flex, 1));
    geo.setAttribute("uv", new BufferAttribute(merged.uvs, 2));
    geo.setIndex(new BufferAttribute(merged.indices, 1));
    bambooMesh = new Mesh(geo, barkMat);
    bambooMesh.frustumCulled = false;
    foliage.add(bambooMesh);
    const shuffled = shuffleInPlace(merged.anchors.slice(), seed);
    leafMesh = placeLeaves(shuffled.slice(0, Math.min(shuffled.length, 900)), leafMat, 0.12);
    if (leafMesh) foliage.add(leafMesh);

    const eaves = buildEaves(view.portrait);
    const rgeo = new BufferGeometry();
    rgeo.setAttribute("position", new BufferAttribute(eaves.positions, 3));
    rgeo.setAttribute("normal", new BufferAttribute(eaves.normals, 3));
    rgeo.setAttribute("color", new BufferAttribute(eaves.colors, 3));
    rgeo.setAttribute("uv", new BufferAttribute(eaves.uvs, 2));
    rgeo.setIndex(new BufferAttribute(eaves.indices, 1));
    roofMesh = new Mesh(rgeo, tileMat);
    roofMesh.frustumCulled = false;
    foliage.add(roofMesh);

    const lanternMat = new MeshStandardMaterial({
      color: "#c43a28",
      emissive: "#e06030",
      emissiveIntensity: 1.4,
      roughness: 0.45,
      metalness: 0,
    });
    for (const anchor of eaves.lanterns) {
      const mesh = new Mesh(new SphereGeometry(0.055, 14, 12), lanternMat);
      mesh.scale.set(1, 1.25, 1);
      mesh.position.set(...anchor.p);
      mesh.frustumCulled = false;
      foliage.add(mesh);
      lanternMeshes.push(mesh);
      lanternBase.push(new Vector3(...anchor.p));
      const light = new PointLight("#ffb070", 0.85, 2.4, 2);
      light.position.copy(mesh.position);
      foliage.add(light);
      lanternLights.push(light);
    }
  }

  rebuild();

  const inkTex = createInkTextTexture({
    lines: POEM,
    font: CJK_FONT,
    vertical: true,
    fill: "#1a1410",
    width: 1024,
    height: 1536,
  });
  const ink = createInkPlane(inkTex, {
    size: [16, 22],
    position: [-11, 6.2, -42],
    opacity: LOOKS.dusk.inkOpacity,
    tint: [0.1, 0.08, 0.07],
    drift: [0.001, 0.0025],
  });
  rig.skyScene.add(ink);

  const post = createPostStack({
    focusFar: 1 / MOON_POS.length(),
    nearFocus: 1 / 2.4,
  });

  function applyLook(night: number, inkLook: number) {
    mixColor(rig.zenith, duskP.zenith, nightP.zenith, inkP.zenith, night, inkLook);
    mixColor(rig.horizon, duskP.horizon, nightP.horizon, inkP.horizon, night, inkLook);
    mixColor(rig.glow, duskP.glow, nightP.glow, inkP.glow, night, inkLook);
    mixColor(rig.duskMid, duskP.duskMid, nightP.duskMid, inkP.duskMid, night, inkLook);
    mixColor(rig.duskFar, duskP.duskFar, nightP.duskFar, inkP.duskFar, night, inkLook);
    rig.sunDir
      .set(0, 0, 0)
      .addScaledVector(duskP.sunDir, 1 - night - inkLook)
      .addScaledVector(nightP.sunDir, night)
      .addScaledVector(inkP.sunDir, inkLook)
      .normalize();
    sun.position.copy(rig.sunDir).multiplyScalar(10);
    mixColor(sun.color, duskP.sunCol, nightP.sunCol, inkP.sunCol, night, inkLook);
    sun.intensity = mixNum(duskP.sunInt, nightP.sunInt, inkP.sunInt, night, inkLook);
    mixColor(hemi.color, duskP.hemiSky, nightP.hemiSky, inkP.hemiSky, night, inkLook);
    mixColor(hemi.groundColor, duskP.hemiGround, nightP.hemiGround, inkP.hemiGround, night, inkLook);
    hemi.intensity = mixNum(duskP.hemiInt, nightP.hemiInt, inkP.hemiInt, night, inkLook);
    mixColor(leafMat.uniforms.uSunCol.value as Color, duskP.leafSun, nightP.leafSun, inkP.leafSun, night, inkLook);
    mixColor(leafMat.uniforms.uSkyCol.value as Color, duskP.leafSky, nightP.leafSky, inkP.leafSky, night, inkLook);
    mixColor(
      leafMat.uniforms.uGroundCol.value as Color,
      duskP.leafGround,
      nightP.leafGround,
      inkP.leafGround,
      night,
      inkLook,
    );
    rig.uNight.value = mixNum(duskP.nightK, nightP.nightK, inkP.nightK, night, inkLook);
    rig.uDusk.value = mixNum(duskP.duskK, nightP.duskK, inkP.duskK, night, inkLook);
    rig.uMorn.value = mixNum(duskP.mornK, nightP.mornK, inkP.mornK, night, inkLook);
    rig.setCloudCover(mixNum(duskP.cover, nightP.cover, inkP.cover, night, inkLook));
    rig.setMoonGain(mixNum(duskP.moonGain, nightP.moonGain, inkP.moonGain, night, inkLook));
    const lantern = mixNum(duskP.lantern, nightP.lantern, inkP.lantern, night, inkLook);
    for (const light of lanternLights) light.intensity = 0.85 * lantern;
    (mountains.material as ShaderMaterial).uniforms.uInkLook.value = inkLook;
    (ink.material as ShaderMaterial).uniforms.uOpacity.value = mixNum(
      duskP.inkOpacity,
      nightP.inkOpacity,
      inkP.inkOpacity,
      night,
      inkLook,
    );
    post.setGrade({
      trim: [
        mixNum(duskP.trim[0], nightP.trim[0], inkP.trim[0], night, inkLook),
        mixNum(duskP.trim[1], nightP.trim[1], inkP.trim[1], night, inkLook),
        mixNum(duskP.trim[2], nightP.trim[2], inkP.trim[2], night, inkLook),
      ],
      vignette: mixNum(duskP.vignette, nightP.vignette, inkP.vignette, night, inkLook),
      grainMul: mixNum(duskP.grainMul, nightP.grainMul, inkP.grainMul, night, inkLook),
      grain: mixNum(duskP.grain, nightP.grain, inkP.grain, night, inkLook),
      fgAlphaBoost: mixNum(duskP.fgAlphaBoost, nightP.fgAlphaBoost, inkP.fgAlphaBoost, night, inkLook),
    });
  }

  const targetLook = { n: 0, i: 0 };
  const currentLook = { n: 0, i: 0 };

  function lookSunDir(look: LookId, out: Vector3) {
    if (look === "night") out.copy(nightP.sunDir);
    else if (look === "ink") out.copy(inkP.sunDir);
    else out.copy(duskP.sunDir);
  }

  function setLook(look: LookId) {
    const cu = (rig.clouds.material as ShaderMaterial).uniforms;
    const from = cu.uShadeFrom.value as Vector3;
    const to = cu.uShadeTo.value as Vector3;
    from.lerp(to, cu.uShadeMix.value as number).normalize();
    lookSunDir(look, to);
    cu.uShadeMix.value = 0;
    targetLook.n = look === "night" ? 1 : 0;
    targetLook.i = look === "ink" ? 1 : 0;
    if (reduced) {
      currentLook.n = targetLook.n;
      currentLook.i = targetLook.i;
      applyLook(currentLook.n, currentLook.i);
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
    u.uDeckFine.value = lerp(1.05 + 0.5 * letter, 1.8, phone);
    u.uShelterReach.value = lerp(0.2 + 0.06 * letter, 0.18, phone);
    u.uCoverBoost.value = lerp(-0.04 * letter, 0.04, phone);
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
    if (wasPortrait !== view.portrait && !nextW) rebuild();
    post.resize(w * dpr, h * dpr);
    (ink.material as ShaderMaterial).uniforms.uRes.value.set(w * dpr, h * dpr);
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

  setLook(options.look ?? "dusk");
  currentLook.n = targetLook.n;
  currentLook.i = targetLook.i;
  applyLook(currentLook.n, currentLook.i);
  {
    const cu = (rig.clouds.material as ShaderMaterial).uniforms;
    lookSunDir(options.look ?? "dusk", cu.uShadeFrom.value as Vector3);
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
    uWind.value = windAmp * (0.7 + 0.2 * Math.sin(0.18 * t) + 0.1 * Math.sin(0.51 * t + 1.2));

    if (currentLook.n !== targetLook.n || currentLook.i !== targetLook.i) {
      const k = 1 - Math.exp(-dt * (reduced ? 60 : 2.2));
      for (const key of ["n", "i"] as const) {
        currentLook[key] += (targetLook[key] - currentLook[key]) * k;
        if (Math.abs(currentLook[key] - targetLook[key]) < 0.001) currentLook[key] = targetLook[key];
      }
      applyLook(currentLook.n, currentLook.i);
    }
    const shadeMix = (rig.clouds.material as ShaderMaterial).uniforms.uShadeMix;
    if ((shadeMix.value as number) < 1) {
      const k = 1 - Math.exp(-dt * (reduced ? 60 : 2.2));
      shadeMix.value = (shadeMix.value as number) + (1 - (shadeMix.value as number)) * k;
      if ((shadeMix.value as number) > 0.999) shadeMix.value = 1;
    }
    if (!reduced) rig.uCloudT.value += dt;

    if (!reduced) {
      for (let i = 0; i < lanternMeshes.length; i++) {
        const base = lanternBase[i];
        const ox = Math.sin(t * 1.3 + i * 2.1) * 0.028;
        const oz = Math.cos(t * 1.1 + i * 1.6) * 0.016;
        lanternMeshes[i].position.set(base.x + ox, base.y, base.z + oz);
        lanternLights[i].position.copy(lanternMeshes[i].position);
      }
    }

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
      console.error("Ink-eaves render failed", error);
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
      inkTex.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
