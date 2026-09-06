import { SKY_COLOR_GLSL } from "./sky";

export const MOON_VERTEX = /* glsl */ `
  varying vec3 vN; varying vec3 vV; varying vec3 vNv; varying vec3 vRay;
  void main() {
    vN = normalize(position);
    vNv = normalMatrix * normal;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vRay = wp.xyz - cameraPosition;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

export const MOON_FRAGMENT = /* glsl */ `
  varying vec3 vN; varying vec3 vV; varying vec3 vNv; varying vec3 vRay;
  uniform vec3 uMoonLight;
  uniform vec3 uOrbitAxis;
  uniform float uMoonGain;
  ${SKY_COLOR_GLSL}
  float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float vnoise(vec3 p) {
    vec3 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float n000 = hash(i), n100 = hash(i + vec3(1,0,0));
    float n010 = hash(i + vec3(0,1,0)), n110 = hash(i + vec3(1,1,0));
    float n001 = hash(i + vec3(0,0,1)), n101 = hash(i + vec3(1,0,1));
    float n011 = hash(i + vec3(0,1,1)), n111 = hash(i + vec3(1,1,1));
    return mix(mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
               mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y), f.z);
  }
  float fbm(vec3 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * vnoise(p); p *= 2.13; a *= 0.5; }
    return v;
  }
  void main() {
    vec3 n = normalize(vN);
    vec3 skyCol = skyColor(normalize(vRay));
    float edge = dot(normalize(vV), normalize(vNv));
    float litRaw = dot(n, uMoonLight);
    vec2 q = n.xy;
    float g1 = smoothstep(-0.50, 0.62, dot(q, normalize(vec2(-1.0, 1.0))));
    float g2 = smoothstep(0.20, 1.25, length(q - vec2(0.62, -0.05)));
    float lit = g1 * g2;
    float m = fbm(n * 3.1 + 7.0);
    float m2 = fbm(n * 1.6 + 2.0);
    float mare = 0.46 * smoothstep(0.40, 0.64, m) + 0.22 * smoothstep(0.44, 0.70, m2);
    float term = smoothstep(-0.15, 0.15, litRaw) * smoothstep(0.75, 0.35, litRaw);
    float craters = (0.09 + 0.12 * term) * smoothstep(0.50, 0.85, fbm(n * 17.0 + 3.0))
                  + 0.07 * fbm(n * 9.0);
    float highland = 0.14 * smoothstep(0.52, 0.72, fbm(n * 2.3 + 13.0))
                   + 0.06 * smoothstep(0.58, 0.80, fbm(n * 5.1 + 27.0));
    float detail = clamp(1.0 - mare - craters + highland, 0.0, 1.2);
    float rays = 0.07 * smoothstep(0.78, 0.94, fbm(n * 23.0 + 11.0));
    float grain = 0.07 * (fbm(n * 41.0 + 5.0) - 0.5);
    detail = clamp(detail + rays + grain, 0.0, 1.25);
    vec3 coldSurf = vec3(0.34, 0.33, 0.31) * uMoonGain;
    vec3 moonSurf = coldSurf * detail;
    float rim = pow(1.0 - abs(edge), 1.6);
    moonSurf = mix(moonSurf, moonSurf * vec3(1.16, 1.15, 1.12), rim);
    moonSurf = mix(moonSurf, mix(moonSurf, skyCol, 0.08), (1.0 - rim) * 0.22);
    float orbit = abs(dot(n, normalize(uOrbitAxis)));
    float stroke = smoothstep(0.018, 0.0035, orbit);
    float onDisc = smoothstep(0.06, 0.18, abs(edge));
    moonSurf = mix(moonSurf, vec3(0.78, 0.84, 0.92) * uMoonGain, stroke * onDisc * 0.72);
    float limb = smoothstep(0.0, 0.22, abs(edge));
    float alpha = smoothstep(0.02, 0.12, abs(edge)) * lit * (limb * 0.97 + 0.03);
    gl_FragColor = vec4(moonSurf, alpha);
  }
`;

export const SATELLITE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const SATELLITE_FRAGMENT = /* glsl */ `
  varying vec2 vUv;
  uniform vec3 uFlare;
  uniform float uGain;
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float body = smoothstep(0.42, 0.18, length(p * vec2(2.6, 1.15)));
    float hull = smoothstep(0.28, 0.10, abs(p.x)) * smoothstep(0.22, 0.06, abs(p.y));
    float panelL = smoothstep(0.20, 0.07, abs(p.y - 0.02)) * smoothstep(0.08, 0.0, abs(p.x + 0.62)) * step(-0.96, p.x) * step(p.x, -0.22);
    float panelR = smoothstep(0.20, 0.07, abs(p.y + 0.01)) * smoothstep(0.08, 0.0, abs(p.x - 0.62)) * step(0.22, p.x) * step(p.x, 0.96);
    float boom = smoothstep(0.045, 0.012, abs(p.y)) * smoothstep(0.78, 0.18, abs(p.x));
    float dish = smoothstep(0.16, 0.04, length((p - vec2(0.0, 0.16)) * vec2(1.6, 1.0)));
    float rim = smoothstep(0.22, 0.08, length(p * vec2(2.4, 1.05))) * (1.0 - body);
    float flare = exp(-length((p - vec2(-0.08, 0.04)) * vec2(3.2, 5.5)) * 2.4);
    float a = max(body, max(hull, max(max(panelL, panelR), max(boom * 0.7, max(dish, rim * 0.45)))));
    a = max(a, flare * 0.55);
    vec3 metal = vec3(0.72, 0.76, 0.82);
    vec3 panel = vec3(0.22, 0.32, 0.48);
    vec3 col = mix(metal, uFlare, 0.18) * uGain;
    col = mix(col, panel * uGain, max(panelL, panelR) * 0.85);
    col = mix(col, metal * 1.15 * uGain, dish);
    col += uFlare * flare * 1.35 * uGain;
    col += metal * rim * 0.35 * uGain;
    gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
  }
`;
