import type { Material, Object3D } from "three";
import { Mesh } from "three";

export function disposeObject(obj: Object3D) {
  obj.traverse((node: Object3D) => {
    const mesh = node as Mesh;
    mesh.geometry?.dispose();
    const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
    for (const mat of mats as Material[]) {
      for (const key of Object.keys(mat)) {
        const value = (mat as unknown as Record<string, { isTexture?: boolean; dispose?: () => void }>)[key];
        if (value?.isTexture) value.dispose?.();
      }
      mat.dispose();
    }
  });
}
