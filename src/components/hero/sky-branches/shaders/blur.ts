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

