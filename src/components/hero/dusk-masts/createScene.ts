import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  Euler,
  HemisphereLight,
  InstancedMesh,
  LinearSRGBColorSpace,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  NoToneMapping,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
  type Material,
  type Object3D,
  type WebGLRendererParameters,
} from "three";
import { createPostStack } from "@/components/hero/post/createPostStack";
import { LOOKS, DESKTOP_SEEDS, MOBILE_SEEDS, type Palette } from "./looks";
import { buildYard } from "./masts";
import { CLOUDS_FRAGMENT, CLOUDS_VERTEX } from "./shaders/clouds";
import { MOON_FRAGMENT, MOON_VERTEX, SATELLITE_FRAGMENT, SATELLITE_VERTEX } from "./shaders/moon";
import { SKY_FRAGMENT, SKY_VERTEX } from "./shaders/sky";
import { createInsulatorAtlas, createMetalTextures } from "./textures";
import type { CreateSceneOptions, FittingAnchor, LookId, SceneHandle, Vec4 } from "./types";

const MOON_POS = new Vector3(48, 74, -268);
const LOOK_AT = new Vector3(0, 0.55, -3);
const ORBIT_AXIS = new Vector3(0.42, 0.28, 0.86).normalize();

function mixColor(out: Color, a: Color, b: Color, c: Color, wb: number, wc: number) {
  const wa = 1 - wb - wc;
  out.setRGB(a.r * wa + b.r * wb + c.r * wc, a.g * wa + b.g * wb + c.g * wc, a.b * wa + b.b * wb + c.b * wc);
}

function mixNum(a: number, b: number, c: number, wb: number, wc: number) {
  return a * (1 - wb - wc) + b * wb + c * wc;
}

function paletteColors(p: Palette) {
  return {
    zenith: new Color(p.zenith),
    horizon: new Color(p.horizon),
    glow: new Color(p.glow),
    sunDir: new Vector3(...p.sunDir).normalize(),
    sunCol: new Color(p.sunCol),
    sunInt: p.sunInt,
    hemiSky: new Color(p.hemiSky),
    hemiGround: new Color(p.hemiGround),
    hemiInt: p.hemiInt,
    metalSun: new Color(p.metalSun).multiplyScalar(p.metalSunMul),
    metalSky: new Color(p.metalSky).multiplyScalar(p.metalSkyMul),
    metalGround: new Color(p.metalGround).multiplyScalar(p.metalGroundMul),
    cover: p.cover,
  };
}

function placeFittings(anchors: FittingAnchor[], material: MeshStandardMaterial): InstancedMesh | null {
  if (anchors.length === 0) return null;
  const geo = new SphereGeometry(1, 8, 6);
  const mesh = new InstancedMesh(geo, material, anchors.length);
  mesh.frustumCulled = false;
  const matrix = new Matrix4();
  const quat = new Quaternion();
  const y = new Vector3(0, 1, 0);
  const axis = new Vector3();
  for (let i = 0; i < anchors.length; i++) {
    const a = anchors[i];
    axis.set(a.axis[0], a.axis[1], a.axis[2]).normalize();
    quat.setFromUnitVectors(y, axis);
    matrix.compose(new Vector3(a.p[0], a.p[1], a.p[2]), quat, new Vector3(a.size * 0.45, a.size, a.size * 0.45));
    mesh.setMatrixAt(i, matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return mesh;
}

export function createScene(host: HTMLElement, options: CreateSceneOptions = {}): SceneHandle | null {
  const reduced =
    options.reducedMotion ?? window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const portrait0 = host.clientWidth < host.clientHeight;
  const seeds = portrait0 ? MOBILE_SEEDS : DESKTOP_SEEDS;
  const seed = options.seed ?? seeds[Math.floor(Math.random() * seeds.length)];

  const canvas = document.createElement("canvas");
  canvas.className = "sky-hero-canvas";
  canvas.setAttribute("aria-hidden", "true");
  host.prepend(canvas);

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: "high-performance",
    } satisfies WebGLRendererParameters);
    renderer.getContext().getExtension("EXT_color_buffer_float");
    renderer.getContext().getExtension("OES_texture_float_linear");
  } catch {
    canvas.remove();
    host.classList.add("dusk-hero-unsupported");
    return null;
  }

  renderer.toneMapping = NoToneMapping;
  renderer.outputColorSpace = LinearSRGBColorSpace;

  const foliage = new Scene();
  const skyScene = new Scene();
  const cloudScene = new Scene();
  const camera = new PerspectiveCamera(21, 1, 0.1, 700);
  camera.position.set(0, 0, 0);
  const baseQuat = new Quaternion();
  camera.lookAt(LOOK_AT);
  baseQuat.copy(camera.quaternion);

  const uTime = { value: 0 };
  const uNight = { value: 0 };
  const uAmber = { value: 0 };
  const uClouds = { value: 1 };
  const uCloudT = { value: 0 };

  const sunDir = new Vector3(...LOOKS.twilight.sunDir).normalize();
  const zenith = new Color(LOOKS.twilight.zenith);
  const horizon = new Color(LOOKS.twilight.horizon);
  const glow = new Color(LOOKS.twilight.glow);
  const amberCol = new Color("#c48a4a");
  const moonDir = MOON_POS.clone().normalize();
  const moonLight = new Vector3(-0.86, 0.34, 0.18).normalize();

  const skyUniforms = {
    uZenith: { value: zenith },
    uHorizon: { value: horizon },
    uSunDir: { value: sunDir },
    uSunGlow: { value: glow },
    uSkyVar: { value: 1 },
    uMoonDir: { value: moonDir.clone() },
    uNight,
    uAmber,
    uTime,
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
  skyScene.add(sky);

  const moon = new Mesh(
    new SphereGeometry(10.2, 48, 32),
    new ShaderMaterial({
      transparent: true,
      depthWrite: true,
      uniforms: {
        ...skyUniforms,
        uMoonLight: { value: moonLight },
        uMoonGain: { value: 1.15 },
        uOrbitAxis: { value: ORBIT_AXIS.clone() },
      },
      vertexShader: MOON_VERTEX,
      fragmentShader: MOON_FRAGMENT,
    }),
  );
  moon.position.copy(MOON_POS);
  sky.matrixAutoUpdate = false;
  sky.updateMatrix();
  moon.matrixAutoUpdate = false;
  moon.updateMatrix();
  skyScene.add(moon);

  const satellite = new Mesh(
    new PlaneGeometry(9, 3.8),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      side: DoubleSide,
      uniforms: {
        uFlare: { value: new Color("#f0c48a") },
        uGain: { value: 1.35 },
      },
      vertexShader: SATELLITE_VERTEX,
      fragmentShader: SATELLITE_FRAGMENT,
    }),
  );
  skyScene.add(satellite);

  const clouds = new Mesh(
    new SphereGeometry(200, 48, 24),
    new ShaderMaterial({
      side: BackSide,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uClouds,
        uCover: { value: LOOKS.twilight.cover },
        uCloudT,
        uNight,
        uAmber,
        uDeckFine: { value: 1.15 },
        uCoverBoost: { value: 0.08 },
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
        uAmberCol: { value: amberCol },
      },
      vertexShader: CLOUDS_VERTEX,
      fragmentShader: CLOUDS_FRAGMENT,
    }),
  );
  clouds.matrixAutoUpdate = false;
  clouds.updateMatrix();
  cloudScene.add(clouds);

  const sun = new DirectionalLight("#e8b06a", 1.15);
  sun.position.copy(sunDir).multiplyScalar(10);
  foliage.add(sun);
  const hemi = new HemisphereLight("#2a3558", "#1c1612", 0.55);
  foliage.add(hemi);

  const twilightP = paletteColors(LOOKS.twilight);
  const nightP = paletteColors(LOOKS.night);
  const amberP = paletteColors(LOOKS.amber);

  const { albedo: metalMap, normal: metalNormal } = createMetalTextures();
  const insulatorMap = createInsulatorAtlas();

  const metalMat = new MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.62,
    metalness: 0.28,
    map: metalMap,
    normalMap: metalNormal,
    normalScale: new Vector2(0.45, 0.45),
  });
  metalMap.wrapS = metalMap.wrapT = RepeatWrapping;
  metalNormal.wrapS = metalNormal.wrapT = RepeatWrapping;

  const fitMat = new MeshStandardMaterial({
    map: insulatorMap,
    roughness: 0.35,
    metalness: 0.05,
  });

  const view = {
    w: 0,
    h: 0,
    portrait: portrait0,
    zoom: 1,
    cx: 0.62,
    cy: 0,
    min: -1,
    max: 1,
  };

  let mastMesh: Mesh | null = null;
  let fitMesh: Mesh | null = null;

  function rebuildMasts() {
    if (mastMesh) {
      foliage.remove(mastMesh);
      mastMesh.geometry.dispose();
    }
    if (fitMesh) {
      foliage.remove(fitMesh);
      fitMesh.geometry.dispose();
    }

    const merged = buildYard(seed, view.portrait);
    const geo = new BufferGeometry();
    geo.setAttribute("position", new BufferAttribute(merged.positions, 3));
    geo.setAttribute("normal", new BufferAttribute(merged.normals, 3));
    geo.setAttribute("color", new BufferAttribute(merged.colors, 3));
    geo.setAttribute("uv", new BufferAttribute(merged.uvs, 2));
    geo.setIndex(new BufferAttribute(merged.indices, 1));
    mastMesh = new Mesh(geo, metalMat);
    mastMesh.frustumCulled = false;
    mastMesh.matrixAutoUpdate = false;
    mastMesh.updateMatrix();
    foliage.add(mastMesh);

    fitMesh = placeFittings(merged.fittings, fitMat);
    if (fitMesh) {
      fitMesh.matrixAutoUpdate = false;
      fitMesh.updateMatrix();
      foliage.add(fitMesh);
    }
  }

  rebuildMasts();

  const post = createPostStack({
    focusFar: 1 / MOON_POS.length(),
    nearFocus: 1 / 2.4,
  });

  function applyGrade(night: number, amber: number) {
    post.setGrade({
      trim: [
        0.004 * (1 - night) + 0.008 * amber,
        0.0045 * (1 - night) + 0.0012 * night + 0.003 * amber,
        0.008 * (1 - night) + 0.006 * night,
      ],
      vignette: 0.18 + 0.06 * night,
      grainMul: 1 - night * 0.45,
      fgAlphaBoost: 1.55,
    });
  }

  function applyLook(night: number, amber: number) {
    uNight.value = night;
    uAmber.value = amber;
    mixColor(zenith, twilightP.zenith, nightP.zenith, amberP.zenith, night, amber);
    mixColor(horizon, twilightP.horizon, nightP.horizon, amberP.horizon, night, amber);
    mixColor(glow, twilightP.glow, nightP.glow, amberP.glow, night, amber);
    mixColor(amberCol, twilightP.glow, nightP.glow, amberP.glow, night, amber);
    sunDir
      .set(0, 0, 0)
      .addScaledVector(twilightP.sunDir, 1 - night - amber)
      .addScaledVector(nightP.sunDir, night)
      .addScaledVector(amberP.sunDir, amber)
      .normalize();
    sun.position.copy(sunDir).multiplyScalar(10);
    mixColor(sun.color, twilightP.sunCol, nightP.sunCol, amberP.sunCol, night, amber);
    sun.intensity = mixNum(twilightP.sunInt, nightP.sunInt, amberP.sunInt, night, amber);
    mixColor(hemi.color, twilightP.hemiSky, nightP.hemiSky, amberP.hemiSky, night, amber);
    mixColor(hemi.groundColor, twilightP.hemiGround, nightP.hemiGround, amberP.hemiGround, night, amber);
    hemi.intensity = mixNum(twilightP.hemiInt, nightP.hemiInt, amberP.hemiInt, night, amber);
    (clouds.material as ShaderMaterial).uniforms.uCover.value = mixNum(
      twilightP.cover,
      nightP.cover,
      amberP.cover,
      night,
      amber,
    );
    (satellite.material as ShaderMaterial).uniforms.uGain.value = mixNum(1.35, 0.55, 1.7, night, amber);
    applyGrade(night, amber);
  }

  const targetLook = { n: 0, a: 0 };
  const currentLook = { n: 0, a: 0 };
  let targetLookId: LookId = "twilight";

  function lookSunDir(look: LookId, out: Vector3) {
    if (look === "night") out.copy(nightP.sunDir);
    else if (look === "amber") out.copy(amberP.sunDir);
    else out.copy(twilightP.sunDir);
  }

  function setLook(look: LookId) {
    const cu = (clouds.material as ShaderMaterial).uniforms;
    const from = cu.uShadeFrom.value as Vector3;
    const to = cu.uShadeTo.value as Vector3;
    from.lerp(to, cu.uShadeMix.value as number).normalize();
    lookSunDir(look, to);
    cu.uShadeMix.value = 0;
    targetLookId = look;
    targetLook.n = look === "night" ? 1 : 0;
    targetLook.a = look === "amber" ? 1 : 0;
    if (reduced) {
      currentLook.n = targetLook.n;
      currentLook.a = targetLook.a;
      applyLook(currentLook.n, currentLook.a);
      from.copy(to);
      cu.uShadeMix.value = 1;
    }
  }

  function setShelters(title: Vec4, index: Vec4, kicker: Vec4) {
    const u = (clouds.material as ShaderMaterial).uniforms;
    (u.uShelterA.value as Vector4).set(...title);
    (u.uShelterB.value as Vector4).set(...index);
    (u.uShelterC.value as Vector4).set(...kicker);
  }

  function placeMoon() {
    const pos = MOON_POS.clone();
    if (view.portrait) {
      pos.set(88.4 * ((view.min + view.max) / 2 + 0.06), (0.66 / view.zoom + view.cy) * 49.6 + 49, -268);
    } else {
      pos.set(MOON_POS.x, MOON_POS.y + 49.6 * view.cy, MOON_POS.z);
    }
    moon.position.copy(pos);
    moon.updateMatrix();
    const dir = pos.clone().normalize();
    moonDir.copy(dir);
    nightP.sunDir.copy(dir);
    const cu = (clouds.material as ShaderMaterial).uniforms;
    if (targetLookId === "night") {
      (cu.uShadeTo.value as Vector3).copy(dir);
      if ((cu.uShadeMix.value as number) >= 1) {
        (cu.uShadeFrom.value as Vector3).copy(dir);
      }
    }
    for (const mesh of [sky, moon, clouds]) {
      const u = (mesh.material as ShaderMaterial).uniforms;
      if (u.uMoonDir) (u.uMoonDir.value as Vector3).copy(dir);
    }

    const tangent = new Vector3().crossVectors(ORBIT_AXIS, dir).normalize();
    satellite.position.copy(pos).addScaledVector(tangent, 22.0).addScaledVector(dir, 3.4);
    satellite.lookAt(camera.position);
    satellite.updateMatrix();
  }

  function applyView() {
    const w = view.w;
    const h = view.h;
    view.portrait = w / h < 1;
    const zoom = view.portrait ? view.zoom : 1;
    const aspect = w / h;
    const letter = Math.min(1, Math.max(0, (16 / 9 - aspect) / (16 / 9 - 1)));
    const lift = view.portrait ? 0 : 0.35 * letter;
    const u = (clouds.material as ShaderMaterial).uniforms;
    const phone = Math.min(1, Math.max(0, (1 - aspect) / 0.5));
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    u.uDeckFine.value = lerp(1.15 + 0.7 * letter, 2.1, phone);
    u.uShelterReach.value = lerp(0.2 + 0.06 * letter, 0.18, phone);
    u.uCoverBoost.value = lerp(0.04 * letter, 0.1, phone);

    if (aspect < 16 / 9) {
      const viewH = h * zoom;
      const viewW = (16 * viewH) / 9;
      const ox = Math.max(0, Math.min(viewW - w, viewW * (view.portrait ? view.cx : 0.5) - w / 2));
      const oy = view.portrait ? viewH - h : -lift * h;
      camera.setViewOffset(viewW, viewH, ox, oy, w, h);
      view.min = (ox / viewW) * 2 - 1;
      view.max = ((ox + w) / viewW) * 2 - 1;
      view.cy = view.portrait ? -1 + 1 / zoom : 2 * lift;
    } else {
      camera.clearViewOffset();
      view.min = -1;
      view.max = 1;
      view.cy = 0;
    }
    placeMoon();
    camera.updateProjectionMatrix();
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
    if (wasPortrait !== view.portrait && !nextW) rebuildMasts();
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
  let paused = false;
  const sway = new Euler();
  const extra = new Quaternion();
  const scratch = new Vector3();
  const inv = new Quaternion();

  setLook(options.look ?? "twilight");
  currentLook.n = targetLook.n;
  currentLook.a = targetLook.a;
  applyLook(currentLook.n, currentLook.a);
  {
    const cu = (clouds.material as ShaderMaterial).uniforms;
    lookSunDir(options.look ?? "twilight", cu.uShadeFrom.value as Vector3);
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
    uTime.value += reduced ? 0 : dt;
    const t = uTime.value;

    if (currentLook.n !== targetLook.n || currentLook.a !== targetLook.a) {
      const k = 1 - Math.exp(-dt * (reduced ? 60 : 2.2));
      for (const key of ["n", "a"] as const) {
        currentLook[key] += (targetLook[key] - currentLook[key]) * k;
        if (Math.abs(currentLook[key] - targetLook[key]) < 0.001) currentLook[key] = targetLook[key];
      }
      applyLook(currentLook.n, currentLook.a);
    }

    const shadeMix = (clouds.material as ShaderMaterial).uniforms.uShadeMix;
    if ((shadeMix.value as number) < 1) {
      const k = 1 - Math.exp(-dt * (reduced ? 60 : 2.2));
      shadeMix.value = (shadeMix.value as number) + (1 - (shadeMix.value as number)) * k;
      if ((shadeMix.value as number) > 0.999) shadeMix.value = 1;
    }

    if (!reduced) uCloudT.value += dt;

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

    const shift = (clouds.material as ShaderMaterial).uniforms.uShelterShift.value as Vector2;
    scratch.set(0, 0, -1).applyQuaternion(inv.copy(extra).invert()).applyMatrix4(camera.projectionMatrix);
    const sx = scratch.x;
    const sy = scratch.y;
    scratch.set(0, 0, -1).applyMatrix4(camera.projectionMatrix);
    shift.set((sx - scratch.x) * 0.5, -(0.5 * (sy - scratch.y)));

    satellite.lookAt(camera.position);
    satellite.updateMatrix();

    post.setGrainTime(reduced ? 0.37 : t % 1);
    try {
      const ok = post.render(renderer, camera, {
        sky: skyScene,
        clouds: cloudScene,
        foreground: foliage,
        cloudsOn: uClouds.value > 0.001,
      });
      if (!drawn && ok) {
        drawn = true;
        canvas.classList.add("is-drawn");
      }
    } catch (error) {
      console.error("Dusk-masts render failed", error);
      return;
    }
  };

  const startLoop = () => {
    renderer.setAnimationLoop(tick);
  };

  const stopLoop = () => {
    renderer.setAnimationLoop(null);
  };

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
      foliage.traverse((obj: Object3D) => {
        const mesh = obj as Mesh;
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
        for (const mat of mats as Material[]) {
          for (const key of Object.keys(mat)) {
            const value = (mat as unknown as Record<string, { isTexture?: boolean; dispose?: () => void }>)[key];
            if (value?.isTexture) value.dispose?.();
          }
          mat.dispose();
        }
      });
      for (const mesh of [sky, moon, clouds, satellite]) {
        mesh.geometry.dispose();
        (mesh.material as Material).dispose();
      }
      metalMap.dispose();
      metalNormal.dispose();
      insulatorMap.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
