export const CLOUDS_VERTEX = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const CLOUDS_FRAGMENT = /* glsl */ `
  varying vec3 vDir;
  uniform float uClouds, uCover, uCloudT, uNight, uDusk, uMorn, uDeckFine, uCoverBoost, uWarmK, uShelterReach, uShadeMix;
  uniform vec3 uSunDir, uSunGlow, uMoonDir, uShadeFrom, uShadeTo;
  uniform vec4 uShelterA, uShelterB, uShelterC;
  uniform vec2 uRes, uShelterShift;
  float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vn(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash2(i), hash2(i + vec2(1, 0)), f.x),
               mix(hash2(i + vec2(0, 1)), hash2(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    mat2 R = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 5; i++) { v += a * vn(p); p = R * p * 2.07 + vec2(1.7, 9.2); a *= 0.5; }
    return v;
  }
  float fbm3(vec2 p) {
    float v = 0.0, a = 0.5;
    mat2 R = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 3; i++) { v += a * vn(p); p = R * p * 2.07 + vec2(1.7, 9.2); a *= 0.5; }
    return v;
  }
  float cloudField(vec2 p, vec2 drift, float seed) {
    float base = fbm(p * 3.2 + drift + seed);
    float fine = 0.16 * (fbm(p * 5.5 - drift * 1.4 + 4.0 + seed) - 0.5);
    float billow = 1.0 - abs(2.0 * fbm3(p * 11.0 + drift * 0.6 + 9.0 + seed) - 1.0);
    float grain = 0.06 * (fbm3(p * 26.0 + drift * 0.3 + 23.0 + seed) - 0.5);
    return base + fine + 0.14 * (billow - 0.5) + grain;
  }
  float nightEase() { return smoothstep(0.2, 1.0, uNight); }
  float shadeLam(vec2 p, vec2 drift, float seed, float field, vec3 sdir) {
    vec2 Ld = normalize(sdir.xz + vec2(1e-4, 0.0));
    float towardBig = cloudField(p + Ld * 0.045, drift, seed) - field;
    float lobeHere = fbm3(p * 11.0 + drift * 0.6 + 9.0 + seed);
    float towardLobe = fbm3((p + Ld * 0.012) * 11.0 + drift * 0.6 + 9.0 + seed) - lobeHere;
    float bigShade = smoothstep(0.08, -0.08, towardBig);
    float lobeShade = smoothstep(0.10, -0.10, towardLobe);
    return 0.10 + 0.90 * (0.45 * bigShade + 0.55 * lobeShade);
  }
  float shadeMixLam(vec2 p, vec2 drift, float seed, float field) {
    if (uShadeMix < 0.001) return shadeLam(p, drift, seed, field, uShadeFrom);
    if (uShadeMix > 0.999) return shadeLam(p, drift, seed, field, uShadeTo);
    return mix(
      shadeLam(p, drift, seed, field, uShadeFrom),
      shadeLam(p, drift, seed, field, uShadeTo),
      uShadeMix
    );
  }
  float shadeMixGm(vec3 dir, float nightK, float dayPow, float nightPow) {
    if (uShadeMix < 0.001) return pow(max(dot(dir, uShadeFrom), 0.0), mix(dayPow, nightPow, nightK));
    if (uShadeMix > 0.999) return pow(max(dot(dir, uShadeTo), 0.0), mix(dayPow, nightPow, nightK));
    return mix(
      pow(max(dot(dir, uShadeFrom), 0.0), mix(dayPow, nightPow, nightK)),
      pow(max(dot(dir, uShadeTo), 0.0), mix(dayPow, nightPow, nightK)),
      uShadeMix
    );
  }
  vec4 deck(vec3 dir, vec2 p0, vec2 drift, float sc, float seed, float th0, float nearMoon, float feather) {
    p0 *= sc * uDeckFine;
    float wx = fbm3(p0 * 0.9 + drift * 0.5 + 31.0 + seed);
    vec2 warp = (vec2(fbm3(p0 * 1.4 + drift + 3.0 + seed), fbm3(p0 * 1.4 + drift + 17.0 + seed)) - 0.5) * 0.25;
    vec2 p = p0 + warp;
    float th = th0 + (0.5 - wx) * 0.08 + nearMoon * 0.16;
    float field = cloudField(p, drift, seed);
    float dens = smoothstep(th, th + 0.14, field);
    float fringe = smoothstep(th - 0.08 - 0.14 * feather, th, field) * (1.0 - dens);
    float thick = smoothstep(th, th + 0.40, field);
    float lam = shadeMixLam(p, drift, seed, field);
    float above = cloudField(p * 0.96, drift, seed);
    float belly = exp(-max(above - th, 0.0) * 7.0);
    float light = lam * belly;
    float topEdge = smoothstep(0.0, 0.10, th - above) * dens;
    float hue = smoothstep(0.36, 0.64, fbm3(p0 * 0.55 + drift * 0.3 + 57.0 + seed));
    vec3 litD = mix(vec3(1.66, 0.80, 0.24), vec3(1.50, 1.06, 0.44), hue) * (1.0 - uMorn) + vec3(1.62, 0.86, 0.30) * uMorn;
    litD = mix(vec3(dot(litD, vec3(0.333))), litD, uWarmK);
    vec3 midD = mix(vec3(0.98, 0.52, 0.26), vec3(0.92, 0.66, 0.34), hue);
    vec3 shdD = vec3(0.30, 0.27, 0.30);
    vec3 litK = vec3(1.04, 0.62, 0.46), midK = vec3(0.52, 0.33, 0.40), shdK = vec3(0.22, 0.18, 0.34);
    litD = mix(litD, litK, uDusk); midD = mix(midD, midK, uDusk); shdD = mix(shdD, shdK, uDusk);
    vec3 litN = vec3(0.080, 0.088, 0.120), midN = vec3(0.028, 0.032, 0.047), shdN = vec3(0.006, 0.007, 0.012);
    litD = mix(litD, vec3(1.30, 0.62, 0.24), uMorn);
    midD = mix(midD, vec3(0.78, 0.44, 0.27), uMorn);
    shdD = mix(shdD, vec3(0.30, 0.27, 0.28), uMorn);
    float nightK = nightEase();
    float contrast = 0.84 - 0.36 * uDusk - 0.16 * nightK - 0.08 * uMorn;
    float lk = mix(0.5, clamp(light, 0.0, 1.0), contrast);
    vec3 dayCol = lk < 0.5 ? mix(shdD, midD, lk * 2.0) : mix(midD, litD, lk * 2.0 - 1.0);
    vec3 nightCol = lk < 0.5 ? mix(shdN, midN, lk * 2.0) : mix(midN, litN, lk * 2.0 - 1.0);
    vec3 col = mix(dayCol, nightCol, nightK);
    col += mix(litD, litN, nightK) * topEdge * 0.18;
    col *= mix(1.0, 0.90, thick);
    col *= mix(vec3(1.0), vec3(1.02, 1.0, 0.86), lk * (1.0 - nightK));
    float gm = shadeMixGm(dir, nightK, 24.0, 48.0);
    col += uSunGlow * gm * mix(0.55, 0.50, nightK) * (1.0 - thick * 0.8) * (1.0 - 0.7 * uDusk);
    return vec4(col, dens + fringe * 0.5);
  }
  float boxDist(vec2 p, vec4 r, vec2 s) {
    if (r.z <= r.x) return 1e3;
    vec2 c = 0.5 * (r.xy + r.zw) * s, h = 0.5 * (r.zw - r.xy) * s;
    float rad = min(min(h.x, h.y), 0.12);
    vec2 d = abs(p - c) - (h - rad);
    return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - rad;
  }
  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }
  float shelterDist(vec2 p, vec2 warp, vec2 s) {
    p += warp;
    return smin(smin(boxDist(p, uShelterA, s), boxDist(p, uShelterB, s), 0.08), boxDist(p, uShelterC, s), 0.08);
  }
  void main() {
    vec3 dir = normalize(vDir);
    if (uClouds <= 0.001 || dir.y < -0.05) discard;
    vec2 p0 = dir.xz / (max(dir.y, 0.0) + 0.5) * 0.85;
    vec2 drift = uCloudT * vec2(0.005, 0.002);
    float nearMoon = pow(max(dot(dir, uMoonDir), 0.0), 80.0);
    float th0 = mix(0.80, 0.46, clamp(uCover + uCoverBoost, 0.0, 1.0));
    vec2 sc = gl_FragCoord.xy / uRes; sc.y = 1.0 - sc.y; sc -= uShelterShift;
    vec2 s = vec2(uRes.x / uRes.y, 1.0);
    float shelter = 0.0;
    if (shelterDist(sc * s, vec2(0.0), s) < uShelterReach + 0.06) {
      vec2 warp = (vec2(fbm3(p0 * 1.6 + drift + 5.0), fbm3(p0 * 1.6 + drift + 19.0)) - 0.5) * 0.08
                + (vec2(fbm3(p0 * 4.5 + drift * 1.2 + 83.0), fbm3(p0 * 4.5 + drift * 1.2 + 97.0)) - 0.5) * 0.04;
      float d = shelterDist(sc * s, warp, s);
      shelter = 1.0 - smoothstep(0.06, uShelterReach, d);
      float margin = 1.0 - smoothstep(0.06, 0.14, d);
      shelter = mix(shelter * (0.6 + 0.8 * fbm3(p0 * 7.0 + drift * 0.8 + 77.0)), shelter, margin);
      th0 += 0.6 * shelter;
      th0 = max(th0, 1.3 * margin);
    }
    float feather = smoothstep(0.0, 0.45, shelter);
    float nightK = nightEase();
    vec4 far = deck(dir, p0, drift * 0.6, 2.1, 41.0, th0 + 0.06, nearMoon, feather);
    far.rgb = mix(far.rgb, mix(vec3(0.82, 0.62, 0.48), vec3(0.030, 0.034, 0.050), nightK), 0.22);
    vec4 near = deck(dir, p0, drift, 1.0, 0.0, th0, nearMoon, feather);
    float alpha = near.a + far.a * 0.7 * (1.0 - near.a);
    vec3 col = (near.rgb * near.a + far.rgb * far.a * 0.7 * (1.0 - near.a)) / max(alpha, 1e-4);
    alpha *= uClouds;
    float gm = shadeMixGm(dir, nightK, 24.0, 90.0);
    vec2 pc = dir.xz / (max(dir.y, 0.0) + 0.5) * 0.55;
    vec2 q = vec2(pc.x * 0.8 + pc.y * 0.6, -pc.x * 0.6 + pc.y * 0.8);
    q = vec2(q.x * 0.5, q.y * 1.3) + drift * 0.35;
    float cir = fbm(q + 7.0) * 0.5 + fbm(q * 3.1 + 2.0) * 0.5;
    float cirMask = smoothstep(0.42, 0.64, fbm3(pc * 0.45 + drift * 0.2 + 11.0));
    float cirA = smoothstep(0.58, 0.82, cir) * 0.16 * cirMask * smoothstep(0.0, 0.5, uCover) * uClouds
               * (1.0 - nearMoon * 0.6) * (1.0 - shelter);
    vec3 cirCol = mix(mix(vec3(0.98, 0.99, 1.02), vec3(1.1, 0.9, 0.82), uDusk), vec3(0.030, 0.034, 0.050), nightK);
    cirCol += uSunGlow * gm * mix(0.35, 0.25, nightK) * (1.0 - 0.6 * uDusk);
    float aAll = 1.0 - (1.0 - alpha) * (1.0 - cirA);
    col = (col * alpha + cirCol * cirA * (1.0 - alpha)) / max(aAll, 1e-4);
    alpha = aAll * mix(smoothstep(-0.03, 0.10, dir.y), smoothstep(-0.05, 0.02, dir.y), nightK);
    gl_FragColor = vec4(col, alpha);
  }
`;
