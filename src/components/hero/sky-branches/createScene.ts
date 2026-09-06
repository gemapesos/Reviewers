import {
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  InstancedMesh,
  Matrix4,
  DirectionalLight,
  DoubleSide,
  Euler,
  HemisphereLight,
  InstancedBufferAttribute,
  LinearSRGBColorSpace,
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
import { buildForest, mergeTrees, shuffleInPlace } from "./branches";
import { DESKTOP_SEEDS, DUSK, LOOKS, MOBILE_SEEDS, type Palette } from "./looks";
import { CLOUDS_FRAGMENT, CLOUDS_VERTEX } from "./shaders/clouds";
import { LEAF_FRAGMENT, LEAF_VERTEX } from "./shaders/leaf";
import { MOON_FRAGMENT, MOON_VERTEX } from "./shaders/moon";
import { SKY_FRAGMENT, SKY_VERTEX } from "./shaders/sky";
import { WIND_GLSL } from "./shaders/wind";
import { createBarkTextures, createBudAtlas, createLeafAtlas } from "./textures";
import type {
  CreateSceneOptions,
  LeafAnchor,
  LookId,
  SceneHandle,
  Vec4,
} from "./types";

const MOON_POS = new Vector3(48, 74, -268);
const LOOK_AT = new Vector3(0, 0.55, -3);
const CELLS: Array<[number, number]> = [
  [0, 0],
  [0.5, 0],
  [0, 0.5],
  [0.5, 0.5],
];

function mixColor(out: Color, a: Color, b: Color, c: Color, d: Color, wb: number, wc: number, wd: number) {
  const wa = 1 - wb - wc - wd;
  out.setRGB(
    a.r * wa + b.r * wb + c.r * wc + d.r * wd,
    a.g * wa + b.g * wb + c.g * wc + d.g * wd,
    a.b * wa + b.b * wb + c.b * wc + d.b * wd,
  );
}

function mixNum(a: number, b: number, c: number, d: number, wb: number, wc: number, wd: number) {
  return a * (1 - wb - wc - wd) + b * wb + c * wc + d * wd;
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
    leafSun: new Color(p.leafSun).multiplyScalar(p.leafSunMul),
    leafSky: new Color(p.leafSky).multiplyScalar(p.leafSkyMul),
    leafGround: new Color(p.leafGround).multiplyScalar(p.leafGroundMul),
  };
}

function makeLeafGeometry(): BufferGeometry {
  const plane = new PlaneGeometry(1, 1, 1, 2);
  plane.translate(0, 0.5, 0);
  const pos = plane.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, -0.16 * y * y + 0.09 * Math.abs(x));
  }
  plane.translate(0, 0.16, 0);
  const uv = plane.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setY(i, 0.105 + 0.895 * uv.getY(i));
  }
  plane.computeVertexNormals();

  const p = plane.attributes.position.array as Float32Array;
  const n = plane.attributes.normal.array as Float32Array;
  const u = plane.attributes.uv.array as Float32Array;
  const idx = plane.index!.array;
  const extra = p.length / 3;
  const positions = new Float32Array(p.length + 12);
  positions.set(p);
  positions.set([-0.02, 0, 0, 0.02, 0, 0, -0.014, 0.16, 0, 0.014, 0.16, 0], p.length);
  const normals = new Float32Array(n.length + 12);
  normals.set(n);
  normals.set([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], n.length);
  const uvs = new Float32Array(u.length + 8);
  uvs.set(u);
  uvs.set([0.485, 0.01, 0.515, 0.01, 0.485, 0.095, 0.515, 0.095], u.length);
  const indices = new Uint16Array(idx.length + 6);
  indices.set(idx);
  indices.set([extra, extra + 1, extra + 2, extra + 1, extra + 3, extra + 2], idx.length);

  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(positions, 3));
  geo.setAttribute("normal", new BufferAttribute(normals, 3));
  geo.setAttribute("uv", new BufferAttribute(uvs, 2));
  geo.setIndex(new BufferAttribute(indices, 1));
  plane.dispose();
  return geo;
}

function placeLeaves(
  anchors: LeafAnchor[],
  material: ShaderMaterial,
): InstancedMesh | null {
  if (anchors.length === 0) return null;
  const leaf = makeLeafGeometry();
  const count = anchors.length;
  const mesh = new InstancedMesh(leaf, material, count);
  mesh.frustumCulled = false;

  const tints = new Float32Array(count * 3);
  const winds = new Float32Array(count * 3);
  const cells = new Float32Array(count * 2);
  const along = new Vector3();
  const out = new Vector3();
  const side = new Vector3();
  const up = new Vector3();
  const quat = new Quaternion();
  const matrix = new Matrix4();

  for (let i = 0; i < count; i++) {
    const a = anchors[i];
    out.set(a.out[0], a.out[1], a.out[2]).addScaledVector(along.set(a.along[0], a.along[1], a.along[2]), 0.55);
    out.y += 0.05 - 0.6 * a.droop;
    out.normalize();
    side.crossVectors(out, along.set(0, 1, 0));
    if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
    side.normalize();
    up.crossVectors(side, out).normalize();
    quat.setFromAxisAngle(out, 0.8 * a.roll);
    up.applyQuaternion(quat);
    side.crossVectors(out, up).normalize();
    up.crossVectors(side, out).normalize();

    const size = 0.094 * a.size;
    const sx = size * (0.85 + 0.3 * Math.random());
    const sz = size * (0.7 + 0.9 * Math.random());
    matrix.makeBasis(side.multiplyScalar(sx), out.multiplyScalar(size), up.multiplyScalar(sz));
    matrix.setPosition(a.p[0], a.p[1], a.p[2]);
    mesh.setMatrixAt(i, matrix);

    const roll = Math.random();
    const tint =
      roll < 0.1
        ? [1.14, 1.05, 0.7]
        : roll < 0.48
          ? [0.36, 0.41, 0.28]
          : roll < 0.68
            ? [0.62, 0.68, 0.5]
            : [1, 1, 1];
    const gain = (0.85 + 0.35 * Math.random()) * (0.62 + 0.42 * a.flex);
    tints.set([tint[0] * gain, tint[1] * gain, tint[2] * gain], i * 3);
    winds.set([Math.random() * Math.PI * 2, a.flex, 0.5 + 0.55 * Math.random()], i * 3);
    cells.set(CELLS[(4 * Math.random()) | 0], i * 2);
  }

  mesh.geometry.setAttribute("aTint", new InstancedBufferAttribute(tints, 3));
  mesh.geometry.setAttribute("aWindI", new InstancedBufferAttribute(winds, 3));
  mesh.geometry.setAttribute("aUvCell", new InstancedBufferAttribute(cells, 2));
  mesh.instanceMatrix.needsUpdate = true;
  return mesh;
}

function placeBuds(anchors: LeafAnchor[], material: ShaderMaterial, seed: number): InstancedMesh | null {
  if (anchors.length === 0) return null;
  let t = ((7 * seed + 13) >>> 0) || 1;
  const rng = () => (t = (Math.imul(1664525, t) + 0x3c6ef35f) >>> 0) / 0x100000000;
  const picked = anchors.filter(() => rng() < Math.min(1, 1300 / anchors.length));
  if (picked.length === 0) return null;

  const plane = new PlaneGeometry(1, 1, 1, 1);
  plane.translate(0, 0.5, 0);
  const count = picked.length;
  const mesh = new InstancedMesh(plane, material, count);
  mesh.frustumCulled = false;

  const tints = new Float32Array(count * 3);
  const winds = new Float32Array(count * 3);
  const cells = new Float32Array(count * 2);
  const along = new Vector3();
  const out = new Vector3();
  const side = new Vector3();
  const up = new Vector3();
  const matrix = new Matrix4();

  for (let i = 0; i < count; i++) {
    const a = picked[i];
    along.set(a.along[0], a.along[1], a.along[2]).addScaledVector(out.set(a.out[0], a.out[1], a.out[2]), 0.7).normalize();
    side.crossVectors(along, out.set(0, 1, 0));
    if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
    side.normalize();
    up.crossVectors(side, along).normalize();
    const size = 0.013 + 0.01 * rng();
    matrix.makeBasis(
      side.clone().multiplyScalar(size * 0.55),
      along.clone().multiplyScalar(size),
      up.clone().multiplyScalar(size * 0.55),
    );
    matrix.setPosition(a.p[0], a.p[1], a.p[2]);
    mesh.setMatrixAt(i, matrix);
    const g = 0.85 + 0.3 * rng();
    tints.set([g, g * (0.96 + 0.06 * rng()), 0.9 * g], i * 3);
    winds.set([rng() * Math.PI * 2, a.flex, 0.15], i * 3);
    cells.set(CELLS[(4 * rng()) | 0], i * 2);
  }

  mesh.geometry.setAttribute("aTint", new InstancedBufferAttribute(tints, 3));
  mesh.geometry.setAttribute("aWindI", new InstancedBufferAttribute(winds, 3));
  mesh.geometry.setAttribute("aUvCell", new InstancedBufferAttribute(cells, 2));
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
    host.classList.add("sky-hero-unsupported");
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
  const uDusk = { value: 0 };
  const uMorn = { value: 0 };
  const uWind = { value: reduced ? 0 : 0.42 };
  const uClouds = { value: 1 };
  const uCloudT = { value: 0 };
  const windAmp = reduced ? 0 : 0.42;

  const sunDir = new Vector3(0.45, 0.6, 0.42).normalize();
  const zenith = new Color("#6180c3");
  const horizon = new Color("#6483c6");
  const glow = new Color("#ffe9c4");
  const duskMid = new Color("#e89a88");
  const duskFar = new Color("#9aa6bc");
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
  skyScene.add(sky);

  const moon = new Mesh(
    new SphereGeometry(10.2, 48, 32),
    new ShaderMaterial({
      transparent: true,
      depthWrite: true,
      uniforms: {
        ...skyUniforms,
        uMoonLight: { value: moonLight },
        uMoonGain: { value: 1 },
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

  const clouds = new Mesh(
    new SphereGeometry(200, 48, 24),
    new ShaderMaterial({
      side: BackSide,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uClouds,
        uCover: { value: 0.7 },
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

  const sun = new DirectionalLight("#fff3dc", 2.4);
  sun.position.copy(sunDir).multiplyScalar(10);
  foliage.add(sun);
  const hemi = new HemisphereLight("#bcd6f7", "#6e6252", 1.1);
  foliage.add(hemi);

  const dayP = paletteColors(LOOKS.day);
  const nightP = paletteColors(LOOKS.night);
  const mornP = paletteColors(LOOKS.morning);
  const duskP = paletteColors(DUSK);

  const { albedo: barkMap, normal: barkNormal } = createBarkTextures();
  const leafMap = createLeafAtlas();
  const budMap = createBudAtlas();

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
  barkMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uTime;
    shader.uniforms.uWind = uWind;
    shader.vertexShader =
      "attribute float aFlex;\nuniform float uTime;\nuniform float uWind;\n" +
      WIND_GLSL +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\ntransformed += windSway(position, aFlex, uTime, uWind);",
      );
  };

  const leafUniforms = {
    map: { value: leafMap },
    uTime,
    uWind,
    uInertia: { value: 1 },
    uNight,
    uDusk,
    uSunDir: { value: sunDir },
    uSunCol: { value: dayP.leafSun.clone() },
    uSkyCol: { value: dayP.leafSky.clone() },
    uGroundCol: { value: dayP.leafGround.clone() },
  };

  const leafMat = new ShaderMaterial({
    side: DoubleSide,
    uniforms: leafUniforms,
    vertexShader: LEAF_VERTEX,
    fragmentShader: LEAF_FRAGMENT,
  });
  const budMat = leafMat.clone();
  budMat.uniforms = { ...leafUniforms, map: { value: budMap } };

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

  let branchMesh: Mesh | null = null;
  let leafMesh: Mesh | null = null;
  let budMesh: Mesh | null = null;

  function rebuildTrees() {
    if (branchMesh) {
      foliage.remove(branchMesh);
      branchMesh.geometry.dispose();
    }
    if (leafMesh) {
      foliage.remove(leafMesh);
      leafMesh.geometry.dispose();
    }
    if (budMesh) {
      foliage.remove(budMesh);
      budMesh.geometry.dispose();
    }

    const parts = buildForest(seed, view.portrait);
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
    branchMesh.matrixAutoUpdate = false;
    branchMesh.updateMatrix();
    foliage.add(branchMesh);

    const shuffled = shuffleInPlace(merged.anchors.slice(), seed);
    const leafCount = Math.min(shuffled.length, Math.round(merged.anchors.length / 2.2));
    leafMesh = placeLeaves(shuffled.slice(0, leafCount), leafMat);
    if (leafMesh) {
      leafMesh.matrixAutoUpdate = false;
      leafMesh.updateMatrix();
      foliage.add(leafMesh);
    }
    budMesh = placeBuds(merged.anchors, budMat, seed);
    if (budMesh) {
      budMesh.matrixAutoUpdate = false;
      budMesh.updateMatrix();
      foliage.add(budMesh);
    }
  }

  rebuildTrees();

  const post = createPostStack({
    focusFar: 1 / MOON_POS.length(),
    nearFocus: 1 / 2.4,
  });

  function applyGrade(night: number, duskAmt: number) {
    post.setGrade({
      trim: [0.0074 * (1 - night) + 0.005 * duskAmt, 0.006 * (1 - night) + 0.0015 * night + 0.002 * duskAmt, 0.006],
      vignette: 0.15 + 0.05 * night,
      grainMul: 1 - night * 0.45,
      fgAlphaBoost: 1,
    });
  }

  function applyLook(dusk: number, night: number, morn: number) {
    uDusk.value = dusk + morn * LOOKS.morning.duskK;
    uNight.value = night + morn * LOOKS.morning.nightK;
    uMorn.value = morn;
    mixColor(zenith, dayP.zenith, duskP.zenith, nightP.zenith, mornP.zenith, dusk, night, morn);
    mixColor(horizon, dayP.horizon, duskP.horizon, nightP.horizon, mornP.horizon, dusk, night, morn);
    mixColor(glow, dayP.glow, duskP.glow, nightP.glow, mornP.glow, dusk, night, morn);
    sunDir
      .set(0, 0, 0)
      .addScaledVector(dayP.sunDir, 1 - dusk - night - morn)
      .addScaledVector(duskP.sunDir, dusk)
      .addScaledVector(nightP.sunDir, night)
      .addScaledVector(mornP.sunDir, morn)
      .normalize();
    sun.position.copy(sunDir).multiplyScalar(10);
    mixColor(sun.color, dayP.sunCol, duskP.sunCol, nightP.sunCol, mornP.sunCol, dusk, night, morn);
    sun.intensity = mixNum(dayP.sunInt, duskP.sunInt, nightP.sunInt, mornP.sunInt, dusk, night, morn);
    mixColor(hemi.color, dayP.hemiSky, duskP.hemiSky, nightP.hemiSky, mornP.hemiSky, dusk, night, morn);
    mixColor(
      hemi.groundColor,
      dayP.hemiGround,
      duskP.hemiGround,
      nightP.hemiGround,
      mornP.hemiGround,
      dusk,
      night,
      morn,
    );
    hemi.intensity = mixNum(dayP.hemiInt, duskP.hemiInt, nightP.hemiInt, mornP.hemiInt, dusk, night, morn);
    mixColor(
      leafMat.uniforms.uSunCol.value as Color,
      dayP.leafSun,
      duskP.leafSun,
      nightP.leafSun,
      mornP.leafSun,
      dusk,
      night,
      morn,
    );
    mixColor(
      leafMat.uniforms.uSkyCol.value as Color,
      dayP.leafSky,
      duskP.leafSky,
      nightP.leafSky,
      mornP.leafSky,
      dusk,
      night,
      morn,
    );
    mixColor(
      leafMat.uniforms.uGroundCol.value as Color,
      dayP.leafGround,
      duskP.leafGround,
      nightP.leafGround,
      mornP.leafGround,
      dusk,
      night,
      morn,
    );
    applyGrade(uNight.value, uDusk.value);
  }

  const targetLook = { d: 0, n: 0, t: 0 };
  const currentLook = { d: 0, n: 0, t: 0 };
  let targetLookId: LookId = "day";

  function lookSunDir(look: LookId, out: Vector3) {
    if (look === "night") out.copy(nightP.sunDir);
    else if (look === "morning") out.copy(mornP.sunDir);
    else out.copy(dayP.sunDir);
  }

  function setLook(look: LookId) {
    const cu = (clouds.material as ShaderMaterial).uniforms;
    const from = cu.uShadeFrom.value as Vector3;
    const to = cu.uShadeTo.value as Vector3;
    from.lerp(to, cu.uShadeMix.value as number).normalize();
    lookSunDir(look, to);
    cu.uShadeMix.value = 0;
    targetLookId = look;
    targetLook.d = 0;
    targetLook.n = look === "night" ? 1 : 0;
    targetLook.t = look === "morning" ? 1 : 0;
    if (reduced) {
      currentLook.d = targetLook.d;
      currentLook.n = targetLook.n;
      currentLook.t = targetLook.t;
      applyLook(currentLook.d, currentLook.n, currentLook.t);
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
      pos.set(
        88.4 * ((view.min + view.max) / 2 + 0.06),
        (0.66 / view.zoom + view.cy) * 49.6 + 49,
        -268,
      );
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
    u.uDeckFine.value = lerp(1 + 0.8 * letter, 2, phone);
    u.uShelterReach.value = lerp(0.2 + 0.06 * letter, 0.18, phone);
    u.uCoverBoost.value = lerp(-0.18 * letter, 0.06, phone);
    u.uWarmK.value = lerp(1, 1.08, phone);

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
    if (wasPortrait !== view.portrait && !nextW) rebuildTrees();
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

  setLook(options.look ?? "day");
  currentLook.d = targetLook.d;
  currentLook.n = targetLook.n;
  currentLook.t = targetLook.t;
  applyLook(currentLook.d, currentLook.n, currentLook.t);
  {
    const cu = (clouds.material as ShaderMaterial).uniforms;
    lookSunDir(options.look ?? "day", cu.uShadeFrom.value as Vector3);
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

    uWind.value =
      windAmp * (0.62 + 0.28 * Math.sin(0.21 * t) + 0.1 * Math.sin(0.57 * t + 1.7));

    if (
      currentLook.d !== targetLook.d ||
      currentLook.n !== targetLook.n ||
      currentLook.t !== targetLook.t
    ) {
      const k = 1 - Math.exp(-dt * (reduced ? 60 : 2.2));
      for (const key of ["d", "n", "t"] as const) {
        currentLook[key] += (targetLook[key] - currentLook[key]) * k;
        if (Math.abs(currentLook[key] - targetLook[key]) < 0.001) {
          currentLook[key] = targetLook[key];
        }
      }
      applyLook(currentLook.d, currentLook.n, currentLook.t);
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
      (0.55 * Math.sin(0.062 * t) + 0.3 * Math.sin(0.151 * t + 2.1)) * 0.0022 * live -
      0.0045 * pointerX * live;
    const pitch =
      (0.5 * Math.sin(0.083 * t + 1.2) + 0.3 * Math.sin(0.19 * t)) * 0.0018 * live -
      0.00275 * pointerY * live;
    sway.set(pitch, yaw, 0, "YXZ");
    camera.quaternion.copy(baseQuat).multiply(extra.setFromEuler(sway));

    const shift = (clouds.material as ShaderMaterial).uniforms.uShelterShift.value as Vector2;
    scratch.set(0, 0, -1).applyQuaternion(inv.copy(extra).invert()).applyMatrix4(camera.projectionMatrix);
    const sx = scratch.x;
    const sy = scratch.y;
    scratch.set(0, 0, -1).applyMatrix4(camera.projectionMatrix);
    shift.set((sx - scratch.x) * 0.5, -(0.5 * (sy - scratch.y)));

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
      console.error("Sky-branches render failed", error);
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
      for (const mesh of [sky, moon, clouds]) {
        mesh.geometry.dispose();
        (mesh.material as Material).dispose();
      }
      barkMap.dispose();
      barkNormal.dispose();
      leafMap.dispose();
      budMap.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
