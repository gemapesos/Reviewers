export const COMPOSITE_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D tFol, tFolB, tSky, tSkyB;
  uniform float uFgBlur, uBgBlur, uExposure, uTime, uGrain, uGrainT, uWrap, uGlow, uCA, uNight, uAmber;
  vec3 aces(vec3 x) {
    return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
  }
  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }
  void main() {
    vec2 caOff = (vUv - 0.5) * uCA * 0.0011;
    float kF = smoothstep(0.25, 1.4, uFgBlur);
    float kB = smoothstep(0.25, 1.4, uBgBlur);
    vec4 bgB;
    vec3 bg;
    vec4 fB;
    if (uCA == 0.0) {
      bgB = texture2D(tSkyB, vUv);
      bg = texture2D(tSky, vUv).rgb;
      fB = texture2D(tFolB, vUv);
    } else {
      bgB = vec4(texture2D(tSkyB, vUv + caOff).r, texture2D(tSkyB, vUv).g,
                 texture2D(tSkyB, vUv - caOff).b, texture2D(tSkyB, vUv).a);
      vec4 skyS = vec4(texture2D(tSky, vUv + caOff).r, texture2D(tSky, vUv).g,
                       texture2D(tSky, vUv - caOff).b, texture2D(tSky, vUv).a);
      bg = skyS.rgb;
      fB = vec4(texture2D(tFolB, vUv + caOff).r, texture2D(tFolB, vUv).g,
                texture2D(tFolB, vUv - caOff).b, texture2D(tFolB, vUv).a);
    }
    if (kB > 0.0) bg = mix(bg, bgB.rgb / max(bgB.a, 1e-4), kB);
    vec3 folCol = fB.rgb / max(fB.a, 1e-4);
    float folA = fB.a;
    if (kF < 1.0) {
      vec4 fS;
      if (uCA == 0.0) fS = texture2D(tFol, vUv);
      else fS = vec4(texture2D(tFol, vUv + caOff).r, texture2D(tFol, vUv).g,
                     texture2D(tFol, vUv - caOff).b, texture2D(tFol, vUv).a);
      folCol = mix(fS.rgb, folCol, kF);
      folA = mix(fS.a, fB.a, kF);
    }
    folA = min(1.0, pow(max(folA, 0.0), 0.68) * 1.4);
    folCol += bg * (uWrap * (1.0 - kF) * 0.55 * clamp(1.0 - fB.a, 0.0, 1.0));
    vec3 col = mix(bg, folCol, clamp(folA, 0.0, 1.0));
    vec3 glowSrc = max(bgB.rgb / max(bgB.a, 1e-4) - 1.15, 0.0)
                 + max(fB.rgb / max(fB.a, 1e-4) - 1.15, 0.0);
    col += glowSrc * 0.30 * uGlow;
    col = aces(col * uExposure);
    col = col * 0.972 + mix(vec3(0.004, 0.0045, 0.008), vec3(0.0, 0.0012, 0.006), uNight)
        + uAmber * vec3(0.008, 0.003, 0.0);
    float d2 = distance(vUv, vec2(0.5));
    col *= 1.0 - smoothstep(0.42, 0.86, d2) * mix(0.18, 0.24, uNight);
    float g = hash12(vUv * 913.0 + uGrainT * 517.0) - 0.5;
    col += g * uGrain * (1.0 - uNight * 0.45) * (0.15 + 0.85 * smoothstep(0.0, 0.1, dot(col, vec3(0.333))));
    gl_FragColor = vec4(pow(max(col, 0.0), vec3(1.0 / 2.2)), 1.0);
  }
`;
