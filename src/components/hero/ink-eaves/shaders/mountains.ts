export const MOUNTAINS_VERTEX = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const MOUNTAINS_FRAGMENT = /* glsl */ `
  varying vec3 vDir;
  uniform vec3 uInk;
  uniform vec3 uMist;
  uniform float uNight;
  uniform float uInkLook;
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
  void main() {
    vec3 dir = normalize(vDir);
    if (dir.y > 0.42) discard;
    float x = atan(dir.x, -dir.z);
    float h1 = 0.04 + 0.10 * fbm(vec2(x * 1.6, 0.2));
    float h2 = 0.00 + 0.13 * fbm(vec2(x * 1.15 + 3.1, 1.4));
    float h3 = -0.04 + 0.16 * fbm(vec2(x * 0.75 + 8.0, 2.8));
    float y = dir.y;
    float a1 = smoothstep(h1 + 0.02, h1 - 0.01, y);
    float a2 = smoothstep(h2 + 0.03, h2 - 0.01, y);
    float a3 = smoothstep(h3 + 0.04, h3 - 0.02, y);
    if (max(a1, max(a2, a3)) < 0.01) discard;
    vec3 far = mix(uMist, uInk * 0.55, 0.35 + 0.4 * uInkLook);
    vec3 mid = mix(uMist * 0.85, uInk * 0.75, 0.45 + 0.4 * uInkLook);
    vec3 nearC = mix(uInk, vec3(0.08, 0.07, 0.07), 0.25 * uInkLook);
    vec3 col = mix(far, mid, a2);
    col = mix(col, nearC, a3 * 0.85);
    float a = max(a1 * 0.45, max(a2 * 0.7, a3));
    a *= smoothstep(0.42, 0.08, y);
    a *= mix(0.55, 0.85, uInkLook);
    a *= mix(1.0, 0.72, uNight);
    gl_FragColor = vec4(col, a);
  }
`;
