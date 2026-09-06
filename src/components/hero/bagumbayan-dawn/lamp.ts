import {
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
} from "three";

export function createLampPost(): Group {
  const group = new Group();
  const iron = new MeshStandardMaterial({
    color: "#1a1612",
    roughness: 0.72,
    metalness: 0.35,
  });
  const post = new Mesh(new CylinderGeometry(0.018, 0.028, 1.85, 8), iron);
  post.position.set(1.55, -0.82, -2.55);
  const arm = new Mesh(new CylinderGeometry(0.01, 0.01, 0.42, 6), iron);
  arm.rotation.z = Math.PI / 2;
  arm.position.set(1.36, 0.08, -2.55);
  const lamp = new Mesh(
    new SphereGeometry(0.055, 12, 10),
    new MeshStandardMaterial({
      color: "#e8c888",
      emissive: "#c49048",
      emissiveIntensity: 0.85,
      roughness: 0.4,
      metalness: 0,
    }),
  );
  lamp.position.set(1.16, 0.08, -2.55);
  group.add(post, arm, lamp);
  group.traverse((obj) => {
    const mesh = obj as Mesh;
    if (mesh.isMesh) {
      mesh.frustumCulled = false;
      mesh.matrixAutoUpdate = false;
      mesh.updateMatrix();
    }
  });
  return group;
}
