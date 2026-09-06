import { WIND_GLSL } from "./wind";

export const LEAF_VERTEX = /* glsl */ `
  attribute vec3 aTint;
  attribute vec3 aWindI;
  attribute vec2 aUvCell;
  varying vec2 vUv; varying vec3 vTint; varying vec3 vN; varying vec3 vW;
  uniform float uTime, uWind, uInertia;
  ${WIND_GLSL}
  void main() {
    vUv = uv * 0.5 + aUvCell; vTint = aTint;
    vec3 pos = position;
    vec3 nrm = normal;
    vec3 org0 = instanceMatrix[3].xyz;
    float front = 0.70 + 0.30 * sin(uTime * 0.6 - (org0.x + org0.z) * 0.9 + aWindI.x * 0.4);
    float episode = sin(uTime * (0.45 + fract(aWindI.x * 0.618) * 0.5) + aWindI.x * 7.0);
    float burst = smoothstep(0.12, 0.95, episode * 0.5 + 0.5);
    float fl = uWind * (0.35 + 0.65 * aWindI.y) * aWindI.z
             * (0.30 + 0.70 * burst) * front;
    float ang = (sin(uTime * 3.1 + aWindI.x) * 0.45
               + sin(uTime * 6.7 + aWindI.x * 1.7) * 0.25) * fl;
    float tauI = fract((uTime * (0.45 + fract(aWindI.x * 0.618) * 0.5) + aWindI.x * 7.0) * 0.159155);
    float ringI = exp(-tauI * 3.2) * sin(tauI * 44.0 + aWindI.x);
    float angI = ringI * uWind * (0.35 + 0.65 * aWindI.y) * aWindI.z * front * 0.5;
    ang = mix(ang, angI, uInertia);
    ang += sin(uTime * 1.6 + aWindI.x * 3.3) * 0.06 * uWind * (0.5 + 0.5 * aWindI.y);
    float ca = cos(ang), sa = sin(ang);
    pos = vec3(pos.x, ca * pos.y - sa * pos.z, sa * pos.y + ca * pos.z);
    nrm = vec3(nrm.x, ca * nrm.y - sa * nrm.z, sa * nrm.y + ca * nrm.z);
    vec4 wp = instanceMatrix * vec4(pos, 1.0);
    vec3 nw = normalize(mat3(instanceMatrix) * nrm);
    wp.xyz += windSway(instanceMatrix[3].xyz, aWindI.y, uTime, uWind);
    vW = wp.xyz; vN = nw;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const LEAF_FRAGMENT = /* glsl */ `
  uniform sampler2D map;
  uniform vec3 uSunDir, uSunCol, uSkyCol, uGroundCol;
  uniform float uNight, uDusk;
  varying vec2 vUv; varying vec3 vTint; varying vec3 vN; varying vec3 vW;
  void main() {
    vec4 tex = texture2D(map, vUv);
    if (tex.a < 0.5) discard;
    vec3 albedo = tex.rgb * vTint;
    vec3 N = normalize(vN);
    if (!gl_FrontFacing) {
      N = -N;
      albedo = albedo * vec3(1.18, 1.15, 1.06) + 0.03;
    }
    float ndl = dot(N, uSunDir);
    float diff = max(ndl, 0.0);
    float hemi = 0.5 + 0.5 * N.y;
    vec3 amb = mix(uGroundCol, uSkyCol, hemi);
    float trans = max(-ndl, 0.0);
    vec3 V = normalize(cameraPosition - vW);
    float spec = pow(max(dot(reflect(-uSunDir, N), V), 0.0), 24.0);
    vec3 col = albedo * (amb + uSunCol * diff)
             + albedo * uSunCol * trans * mix(vec3(1.0, 0.98, 0.55), vec3(0.75, 0.85, 1.0), uNight) * (mix(0.7, 0.35, uNight) + 0.35 * uDusk)
             + uSunCol * spec * mix(0.06, 0.14, uNight);
    float energy = diff + trans * 0.7;
    float wash = smoothstep(0.55, 1.35, energy);
    float lumaW = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(col, vec3(lumaW) * 1.28 + 0.055, wash * 0.5 * (1.0 - uNight * 0.9));
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(luma), col, mix(0.80, 0.55, uNight));
    col = mix(col, col * vec3(0.8, 0.9, 1.15), uNight * 0.6);
    gl_FragColor = vec4(col, 1.0);
  }
`;
