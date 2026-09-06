import type { MeshStandardMaterial } from "three";
import { WIND_GLSL } from "./shaders/wind";

export function attachWind(
  material: MeshStandardMaterial,
  uTime: { value: number },
  uWind: { value: number },
) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uTime;
    shader.uniforms.uWind = uWind;
    shader.vertexShader =
      "attribute float aFlex;\nuniform float uTime;\nuniform float uWind;\n" +
      WIND_GLSL +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\ntransformed += windSway(position, aFlex, uTime, uWind);",
      );
  };
}
