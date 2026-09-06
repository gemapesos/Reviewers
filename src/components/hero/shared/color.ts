import { Color, Vector3 } from "three";

export function mixColor(out: Color, a: Color, b: Color, c: Color, wb: number, wc: number) {
  const wa = 1 - wb - wc;
  out.setRGB(a.r * wa + b.r * wb + c.r * wc, a.g * wa + b.g * wb + c.g * wc, a.b * wa + b.b * wb + c.b * wc);
}

export function mixNum(a: number, b: number, c: number, wb: number, wc: number) {
  return a * (1 - wb - wc) + b * wb + c * wc;
}

export function colorOf(hex: string) {
  return new Color(hex);
}

export function dirOf(v: [number, number, number]) {
  return new Vector3(...v).normalize();
}
