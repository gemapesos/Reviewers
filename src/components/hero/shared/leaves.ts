import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  Vector3,
  type IUniform,
} from "three";
import { LEAF_FRAGMENT, LEAF_VERTEX } from "./shaders/leaf";
import type { LeafAnchor } from "@/components/hero/sky-branches/types";

const CELLS: Array<[number, number]> = [
  [0, 0],
  [0.5, 0],
  [0, 0.5],
  [0.5, 0.5],
];

export function makeLeafGeometry(): BufferGeometry {
  const plane = new PlaneGeometry(1, 1, 1, 2);
  plane.translate(0, 0.5, 0);
  const pos = plane.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, -0.16 * y * y + 0.09 * Math.abs(x));
  }
  plane.translate(0, 0.16, 0);
  const uv = plane.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setY(i, 0.105 + 0.895 * uv.getY(i));
  }
  plane.computeVertexNormals();

  const p = plane.attributes.position.array as Float32Array;
  const n = plane.attributes.normal.array as Float32Array;
  const u = plane.attributes.uv.array as Float32Array;
  const idx = plane.index!.array;
  const extra = p.length / 3;
  const positions = new Float32Array(p.length + 12);
  positions.set(p);
  positions.set([-0.02, 0, 0, 0.02, 0, 0, -0.014, 0.16, 0, 0.014, 0.16, 0], p.length);
  const normals = new Float32Array(n.length + 12);
  normals.set(n);
  normals.set([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], n.length);
  const uvs = new Float32Array(u.length + 8);
  uvs.set(u);
  uvs.set([0.485, 0.01, 0.515, 0.01, 0.485, 0.095, 0.515, 0.095], u.length);
  const indices = new Uint16Array(idx.length + 6);
  indices.set(idx);
  indices.set([extra, extra + 1, extra + 2, extra + 1, extra + 3, extra + 2], idx.length);

  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(positions, 3));
  geo.setAttribute("normal", new BufferAttribute(normals, 3));
  geo.setAttribute("uv", new BufferAttribute(uvs, 2));
  geo.setIndex(new BufferAttribute(indices, 1));
  plane.dispose();
  return geo;
}

export function placeLeaves(
  anchors: LeafAnchor[],
  material: ShaderMaterial,
  sizeScale = 0.094,
): InstancedMesh | null {
  if (anchors.length === 0) return null;
  const leaf = makeLeafGeometry();
  const count = anchors.length;
  const mesh = new InstancedMesh(leaf, material, count);
  mesh.frustumCulled = false;

  const tints = new Float32Array(count * 3);
  const winds = new Float32Array(count * 3);
  const cells = new Float32Array(count * 2);
  const along = new Vector3();
  const out = new Vector3();
  const side = new Vector3();
  const up = new Vector3();
  const quat = new Quaternion();
  const matrix = new Matrix4();

  for (let i = 0; i < count; i++) {
    const a = anchors[i];
    out.set(a.out[0], a.out[1], a.out[2]).addScaledVector(along.set(a.along[0], a.along[1], a.along[2]), 0.55);
    out.y += 0.05 - 0.6 * a.droop;
    out.normalize();
    side.crossVectors(out, along.set(0, 1, 0));
    if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
    side.normalize();
    up.crossVectors(side, out).normalize();
    quat.setFromAxisAngle(out, 0.8 * a.roll);
    up.applyQuaternion(quat);
    side.crossVectors(out, up).normalize();
    up.crossVectors(side, out).normalize();

    const size = sizeScale * a.size;
    const sx = size * (0.85 + 0.3 * Math.random());
    const sz = size * (0.7 + 0.9 * Math.random());
    matrix.makeBasis(side.multiplyScalar(sx), out.multiplyScalar(size), up.multiplyScalar(sz));
    matrix.setPosition(a.p[0], a.p[1], a.p[2]);
    mesh.setMatrixAt(i, matrix);

    const roll = Math.random();
    const tint =
      roll < 0.1
        ? [1.14, 1.05, 0.7]
        : roll < 0.48
          ? [0.36, 0.41, 0.28]
          : roll < 0.68
            ? [0.62, 0.68, 0.5]
            : [1, 1, 1];
    const gain = (0.85 + 0.35 * Math.random()) * (0.62 + 0.42 * a.flex);
    tints.set([tint[0] * gain, tint[1] * gain, tint[2] * gain], i * 3);
    winds.set([Math.random() * Math.PI * 2, a.flex, 0.5 + 0.55 * Math.random()], i * 3);
    cells.set(CELLS[(4 * Math.random()) | 0], i * 2);
  }

  mesh.geometry.setAttribute("aTint", new InstancedBufferAttribute(tints, 3));
  mesh.geometry.setAttribute("aWindI", new InstancedBufferAttribute(winds, 3));
  mesh.geometry.setAttribute("aUvCell", new InstancedBufferAttribute(cells, 2));
  mesh.instanceMatrix.needsUpdate = true;
  return mesh;
}

export function createLeafMaterial(uniforms: Record<string, IUniform>): ShaderMaterial {
  return new ShaderMaterial({
    side: DoubleSide,
    uniforms,
    vertexShader: LEAF_VERTEX,
    fragmentShader: LEAF_FRAGMENT,
  });
}
