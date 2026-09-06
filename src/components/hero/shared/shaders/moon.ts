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
    float mare = 0.30 * smoothstep(0.44, 0.66, m) + 0.16 * smoothstep(0.48, 0.72, m2);
    float term = smoothstep(-0.15, 0.15, litRaw) * smoothstep(0.75, 0.35, litRaw);
    float craters = (0.07 + 0.10 * term) * smoothstep(0.50, 0.85, fbm(n * 17.0 + 3.0))
                  + 0.06 * fbm(n * 9.0);
    float highland = 0.11 * smoothstep(0.52, 0.72, fbm(n * 2.3 + 13.0))
                   + 0.05 * smoothstep(0.58, 0.80, fbm(n * 5.1 + 27.0));
    float detail = 1.0 - mare - craters + highland;
    float mareN = 0.30 * smoothstep(0.40, 0.62, m) + 0.13 * smoothstep(0.46, 0.70, m2);
    float rays = 0.06 * smoothstep(0.78, 0.94, fbm(n * 23.0 + 11.0));
    float grain = 0.06 * (fbm(n * 41.0 + 5.0) - 0.5);
    float detailN = clamp(1.0 - mareN - craters * 0.9 + rays + grain, 0.0, 1.2);
    detailN *= 1.0 - 0.05 * term;
    detail = mix(detail, detailN, uNight);
    vec3 daySurf = skyCol * uMoonGain * vec3(2.9, 1.9, 1.24);
    vec3 nightSurf = vec3(0.30, 0.29, 0.26) * uMoonGain;
    vec3 moonSurf = mix(daySurf, nightSurf, uNight) * detail;
    float rim = pow(1.0 - abs(edge), 1.6);
    moonSurf = mix(moonSurf, moonSurf * vec3(1.13, 1.12, 1.09), rim);
    moonSurf = mix(moonSurf, mix(moonSurf, skyCol, 0.30), (1.0 - rim) * (1.0 - uNight));
    float limb = smoothstep(0.0, mix(0.34, 0.24, uNight), abs(edge));
    float alpha = smoothstep(0.02, mix(0.16, 0.12, uNight), abs(edge)) * lit * (limb * 0.97 + 0.03);
    gl_FragColor = vec4(moonSurf, alpha);
  }
`;
