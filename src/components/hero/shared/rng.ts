export type Rng = () => number;

export function mulberry32(seed: number): Rng {
  let t = seed >>> 0;
  return () => {
    t |= 0;
    const next = Math.imul((t = (t + 0x6d2b79f5) | 0) ^ (t >>> 15), 1 | t);
    const mixed = (next + Math.imul(next ^ (next >>> 7), 61 | next)) ^ next;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 0x100000000;
  };
}
