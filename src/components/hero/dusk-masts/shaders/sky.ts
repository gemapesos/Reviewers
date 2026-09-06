export const SKY_COLOR_GLSL = /* glsl */ `
  uniform vec3 uZenith, uHorizon, uSunDir, uSunGlow, uMoonDir;
  uniform float uNight, uAmber, uSkyVar;
  vec3 skyColor(vec3 dir) {
    float h = smoothstep(-0.08, 0.72, dir.y);
    vec3 steel = mix(uHorizon, vec3(0.28, 0.24, 0.38), 0.22);
    vec3 col = mix(steel, uZenith, pow(h, 0.92));
    vec3 sunH = normalize(vec3(uSunDir.x, 0.0, uSunDir.z) + vec3(1e-5));
    vec3 dirH = normalize(vec3(dir.x, 0.0, dir.z) + vec3(1e-5));
    float az = smoothstep(-0.25, 1.0, dot(dirH, sunH));
    float band = exp(-pow(dir.y - 0.02, 2.0) * 42.0);
    float belly = exp(-pow(max(dir.y, 0.0), 2.0) * 18.0);
    col = mix(col, mix(uHorizon, uSunGlow, 0.35 + 0.45 * uAmber), band * (0.55 + 0.35 * az));
    col += uSunGlow * belly * az * (0.18 + 0.28 * uAmber) * (1.0 - 0.72 * uNight);
    float sd = max(dot(dir, uSunDir), 0.0);
    col += uSunGlow * pow(sd, 18.0) * (0.10 + 0.22 * uAmber) * (1.0 - 0.8 * uNight);
    col += uSunGlow * pow(sd, 5.0) * 0.08 * uAmber * (1.0 - 0.7 * uNight);
    col *= 1.0 + uSkyVar * (0.010 * sin(dir.x * 4.1 + dir.y * 6.3) * sin(dir.y * 3.7 - dir.x * 2.3)
                          + 0.005 * sin(dir.x * 11.0) * sin(dir.y * 9.0));
    return col;
  }
`;

export const SKY_VERTEX = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const SKY_FRAGMENT = /* glsl */ `
  varying vec3 vDir;
  uniform float uTime;
  ${SKY_COLOR_GLSL}
  float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  void main() {
    vec3 dir = normalize(vDir);
    vec3 col = skyColor(dir);
    float g = pow(max(dot(dir, uSunDir), 0.0), 14.0);
    float starW = smoothstep(0.42, 0.88, uNight);
    if (starW > 0.001) {
      vec2 ae = vec2(atan(dir.x, -dir.z), asin(clamp(dir.y, -1.0, 1.0))) * 114.6;
      vec2 c = floor(ae);
      vec2 f = fract(ae) - 0.5;
      float hs = hash(vec3(c, 1.0));
      vec2 o = vec2(hash(vec3(c, 7.3)), hash(vec3(c, 13.9))) - 0.5;
      float mag = fract(hs * 41.7);
      float rad = 0.028 + 0.035 * mag * mag;
      float dd = length(f - o * 0.7);
      float core = smoothstep(rad, rad * 0.25, dd);
      float skirt = smoothstep(rad * 4.0, 0.0, dd) * 0.08 * mag * mag;
      float star = (core + skirt) * step(0.955, hs);
      float tw = 0.93 + 0.07 * sin(uTime * (0.8 + 1.2 * hs) + hs * 80.0);
      float bright = (0.16 + 0.9 * mag * mag) * tw;
      col += mix(vec3(0.78, 0.85, 1.0), vec3(1.0, 0.95, 0.85), fract(hs * 9.1))
           * star * bright * starW * smoothstep(-0.02, 0.2, dir.y) * (1.0 - g * 0.85);
    }
    gl_FragColor = vec4(col, 1.0);
  }
`;
