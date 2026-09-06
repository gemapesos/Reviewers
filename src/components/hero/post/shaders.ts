function discTaps(): string {
  const rings: Array<[number, number, number]> = [
    [1, 0, 0],
    [5, 0.16, 0.7],
    [8, 0.38, 0.3],
    [10, 0.55, 0.5],
    [12, 0.72, 0],
    [20, 0.87, 0.4],
    [16, 1, 0.15],
  ];
  let body = "";
  for (const [count, radius, phase] of rings) {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + phase;
      const x = (Math.cos(angle) * radius).toFixed(4);
      const y = (Math.sin(angle) * radius).toFixed(4);
      body += `{
      vec2 uv2 = vUv + (ROT * vec2(${x}, ${y})) * uRadNow * uTexel;
      vec4 s = texture2D(tSrc, uv2);
      s.rgb *= 1.0 + smoothstep(1.15, 2.6, dot(s.rgb, vec3(0.3333))) * 0.7;
      accum += vec4(s.rgb * s.a, s.a);
    }
`;
    }
  }
  return body;
}

export const BLUR_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

export const BLUR_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D tSrc;
  uniform vec2 uTexel;
  uniform float uRadNow;
  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }
  void main() {
    float kang = hash12(vUv * 517.3) * 6.28318;
    float kc = cos(kang), ks = sin(kang);
    mat2 ROT = mat2(kc, ks, -ks, kc);
    vec4 accum = vec4(0.0);
    ${discTaps()}
    gl_FragColor = accum / 72.0;
  }
`;

export const COPY_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D tSrc;
  void main() { gl_FragColor = texture2D(tSrc, vUv); }
`;

export const HIGHLIGHT_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D tSrc;
  void main() {
    vec4 s = texture2D(tSrc, vUv);
    s.rgb *= 1.0 + smoothstep(1.15, 2.6, dot(s.rgb, vec3(0.3333))) * 0.7;
    gl_FragColor = vec4(s.rgb * s.a, s.a);
  }
`;

export const COMPOSITE_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D tFol, tFolB, tSky, tSkyB;
  uniform float uFgBlur, uBgBlur, uExposure, uGrain, uGrainT, uWrap, uGlow, uCA;
  uniform vec3 uTrim;
  uniform float uVignette, uGrainMul, uFgAlphaBoost;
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
    folA = min(1.0, folA * uFgAlphaBoost);
    folCol += bg * (uWrap * (1.0 - kF) * 0.55 * clamp(1.0 - fB.a, 0.0, 1.0));
    vec3 col = mix(bg, folCol, clamp(folA, 0.0, 1.0));
    vec3 glowSrc = max(bgB.rgb / max(bgB.a, 1e-4) - 1.15, 0.0)
                 + max(fB.rgb / max(fB.a, 1e-4) - 1.15, 0.0);
    col += glowSrc * 0.30 * uGlow;
    col = aces(col * uExposure);
    col = col * 0.972 + uTrim;
    float d2 = distance(vUv, vec2(0.5));
    col *= 1.0 - smoothstep(0.42, 0.86, d2) * uVignette;
    float g = hash12(vUv * 913.0 + uGrainT * 517.0) - 0.5;
    col += g * uGrain * uGrainMul * (0.15 + 0.85 * smoothstep(0.0, 0.1, dot(col, vec3(0.333))));
    gl_FragColor = vec4(pow(max(col, 0.0), vec3(1.0 / 2.2)), 1.0);
  }
`;
