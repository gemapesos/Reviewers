import {
  CustomBlending,
  HalfFloatType,
  LinearFilter,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  type Camera,
  type WebGLRenderer,
} from "three";
import {
  BLUR_FRAGMENT,
  BLUR_VERTEX,
  COMPOSITE_FRAGMENT,
  COPY_FRAGMENT,
  HIGHLIGHT_FRAGMENT,
} from "./shaders";

export type Grade = {
  trim: [number, number, number];
  vignette: number;
  grainMul: number;
  fgAlphaBoost: number;
  grain?: number;
  exposure?: number;
};

export type PostStackOptions = {
  focusFar?: number;
  nearFocus?: number;
  exposure?: number;
  grain?: number;
  wrap?: number;
  glow?: number;
  ca?: number;
};

export type PostRenderScenes = {
  sky: Scene;
  clouds: Scene;
  foreground: Scene;
  cloudsOn: boolean;
};

export type PostStack = {
  resize: (pixelW: number, pixelH: number) => void;
  stepFocus: (dt: number, reduced: boolean) => void;
  setFocusPlanes: (far: number, near: number) => void;
  setGrade: (grade: Grade) => void;
  setGrainTime: (t: number) => void;
  render: (renderer: WebGLRenderer, camera: Camera, scenes: PostRenderScenes) => boolean;
  dispose: () => void;
};

export function createPostStack(options: PostStackOptions = {}): PostStack {
  const copyMat = new ShaderMaterial({
    uniforms: { tSrc: { value: null } },
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
    blendSrcAlpha: OneFactor,
    blendDstAlpha: OneMinusSrcAlphaFactor,
    vertexShader: BLUR_VERTEX,
    fragmentShader: COPY_FRAGMENT,
  });

  const highlightMat = new ShaderMaterial({
    uniforms: { tSrc: { value: null } },
    depthTest: false,
    depthWrite: false,
    vertexShader: BLUR_VERTEX,
    fragmentShader: HIGHLIGHT_FRAGMENT,
  });

  const blurMat = new ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      tSrc: { value: null },
      uTexel: { value: new Vector2() },
      uRadNow: { value: 0 },
      uMaxCoC: { value: 36 },
      uBgCap: { value: 10 },
      uFgBlur: { value: 0 },
      uBgBlur: { value: 10 },
      uExposure: { value: options.exposure ?? 1 },
      uGrain: { value: options.grain ?? 0.028 },
    },
    vertexShader: BLUR_VERTEX,
    fragmentShader: BLUR_FRAGMENT,
  });

  const compositeMat = new ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      tFol: { value: null },
      tFolB: { value: null },
      tSky: { value: null },
      tSkyB: { value: null },
      uFgBlur: blurMat.uniforms.uFgBlur,
      uBgBlur: blurMat.uniforms.uBgBlur,
      uExposure: blurMat.uniforms.uExposure,
      uGrain: blurMat.uniforms.uGrain,
      uGrainT: { value: 0.37 },
      uWrap: { value: options.wrap ?? 1 },
      uGlow: { value: options.glow ?? 1 },
      uCA: { value: options.ca ?? 0 },
      uTrim: { value: new Vector3(0.004, 0.0045, 0.008) },
      uVignette: { value: 0.18 },
      uGrainMul: { value: 1 },
      uFgAlphaBoost: { value: 1 },
    },
    vertexShader: BLUR_VERTEX,
    fragmentShader: COMPOSITE_FRAGMENT,
  });

  const postScene = new Scene();
  const postCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const postQuad = new Mesh(new PlaneGeometry(2, 2), blurMat);
  postScene.add(postQuad);

  let folRT: WebGLRenderTarget | null = null;
  let skyRT: WebGLRenderTarget | null = null;
  let folBlur: WebGLRenderTarget | null = null;
  let skyBlur: WebGLRenderTarget | null = null;
  let cloudRT: WebGLRenderTarget | null = null;

  let focusFar = options.focusFar ?? 1 / 280;
  let nearFocus = options.nearFocus ?? 1 / 2.4;
  let focusNow = focusFar;

  function disposeTargets() {
    for (const rt of [folRT, skyRT, folBlur, skyBlur, cloudRT]) rt?.dispose();
    folRT = skyRT = folBlur = skyBlur = cloudRT = null;
  }

  function resize(pixelW: number, pixelH: number) {
    let pw = Math.max(2, Math.round(pixelW));
    let ph = Math.max(2, Math.round(pixelH));
    if (ph > 1150) {
      pw = Math.round((1150 * pw) / ph);
      ph = 1150;
    }
    disposeTargets();
    const full = {
      type: HalfFloatType,
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      depthBuffer: true,
    };
    const half = {
      type: HalfFloatType,
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      depthBuffer: false,
    };
    folRT = new WebGLRenderTarget(pw, ph, full);
    skyRT = new WebGLRenderTarget(pw, ph, full);
    const hw = Math.max(2, pw >> 1);
    const hh = Math.max(2, ph >> 1);
    folBlur = new WebGLRenderTarget(hw, hh, half);
    skyBlur = new WebGLRenderTarget(hw, hh, half);
    cloudRT = new WebGLRenderTarget(hw, hh, half);
    (blurMat.uniforms.uTexel.value as Vector2).set(1 / pw, 1 / ph);
    blurMat.uniforms.uMaxCoC.value = 0.018 * ph;
    blurMat.uniforms.uBgCap.value = 0.0095 * ph;
  }

  function stepFocus(dt: number, reduced: boolean) {
    focusNow += (focusFar - focusNow) * (1 - Math.exp(-dt * (reduced ? 60 : 3)));
    const n = Math.min(
      1,
      Math.max(0, (Math.min(1, Math.max(0, (nearFocus - focusNow) / (nearFocus - focusFar))) - 0.02) / 0.96),
    );
    blurMat.uniforms.uFgBlur.value = (blurMat.uniforms.uMaxCoC.value as number) * n;
    blurMat.uniforms.uBgBlur.value = (blurMat.uniforms.uBgCap.value as number) * (1 - n);
  }

  function setGrade(grade: Grade) {
    (compositeMat.uniforms.uTrim.value as Vector3).set(...grade.trim);
    compositeMat.uniforms.uVignette.value = grade.vignette;
    compositeMat.uniforms.uGrainMul.value = grade.grainMul;
    compositeMat.uniforms.uFgAlphaBoost.value = grade.fgAlphaBoost;
    if (grade.grain !== undefined) blurMat.uniforms.uGrain.value = grade.grain;
    if (grade.exposure !== undefined) blurMat.uniforms.uExposure.value = grade.exposure;
  }

  function render(renderer: WebGLRenderer, camera: Camera, scenes: PostRenderScenes): boolean {
    if (!skyRT || !folRT || !folBlur || !skyBlur || !cloudRT) return false;
    renderer.setRenderTarget(skyRT);
    renderer.setClearColor(0, 1);
    renderer.render(scenes.sky, camera);
    if (scenes.cloudsOn) {
      renderer.setRenderTarget(cloudRT);
      scenes.clouds.traverse((obj) => {
        const mesh = obj as Mesh;
        const mat = mesh.material as ShaderMaterial | undefined;
        if (mat?.uniforms?.uRes) {
          (mat.uniforms.uRes.value as Vector2).set(cloudRT!.width, cloudRT!.height);
        }
      });
      renderer.setClearColor(0, 0);
      renderer.clear();
      renderer.render(scenes.clouds, camera);
      copyMat.uniforms.tSrc.value = cloudRT.texture;
      postQuad.material = copyMat;
      renderer.setRenderTarget(skyRT);
      renderer.autoClear = false;
      renderer.render(postScene, postCam);
      renderer.autoClear = true;
    }
    renderer.setRenderTarget(folRT);
    renderer.setClearColor(0, 0);
    renderer.render(scenes.foreground, camera);
    postQuad.material = blurMat;
    blurMat.uniforms.tSrc.value = folRT.texture;
    blurMat.uniforms.uRadNow.value = blurMat.uniforms.uFgBlur.value;
    renderer.setRenderTarget(folBlur);
    renderer.render(postScene, postCam);
    const bgBlur = blurMat.uniforms.uBgBlur.value as number;
    if (bgBlur >= 0.25) {
      blurMat.uniforms.tSrc.value = skyRT.texture;
      blurMat.uniforms.uRadNow.value = bgBlur;
      postQuad.material = blurMat;
    } else {
      highlightMat.uniforms.tSrc.value = skyRT.texture;
      postQuad.material = highlightMat;
    }
    renderer.setRenderTarget(skyBlur);
    renderer.render(postScene, postCam);
    compositeMat.uniforms.tFol.value = folRT.texture;
    compositeMat.uniforms.tFolB.value = folBlur.texture;
    compositeMat.uniforms.tSky.value = skyRT.texture;
    compositeMat.uniforms.tSkyB.value = skyBlur.texture;
    postQuad.material = compositeMat;
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCam);
    return true;
  }

  return {
    resize,
    stepFocus,
    setFocusPlanes: (far, near) => {
      focusFar = far;
      nearFocus = near;
    },
    setGrade,
    setGrainTime: (t) => {
      compositeMat.uniforms.uGrainT.value = t;
    },
    render,
    dispose: () => {
      disposeTargets();
      postQuad.geometry.dispose();
      copyMat.dispose();
      highlightMat.dispose();
      blurMat.dispose();
      compositeMat.dispose();
    },
  };
}
