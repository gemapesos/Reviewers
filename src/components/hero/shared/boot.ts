import {
  LinearSRGBColorSpace,
  NoToneMapping,
  WebGLRenderer,
  type WebGLRendererParameters,
} from "three";

export function bootRenderer(
  host: HTMLElement,
  unsupportedClass: string,
): { canvas: HTMLCanvasElement; renderer: WebGLRenderer } | null {
  const canvas = document.createElement("canvas");
  canvas.className = "sky-hero-canvas";
  canvas.draggable = false;
  canvas.setAttribute("aria-hidden", "true");
  host.prepend(canvas);

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: "high-performance",
    } satisfies WebGLRendererParameters);
    renderer.getContext().getExtension("EXT_color_buffer_float");
    renderer.getContext().getExtension("OES_texture_float_linear");
  } catch {
    canvas.remove();
    host.classList.add(unsupportedClass);
    return null;
  }

  renderer.toneMapping = NoToneMapping;
  renderer.outputColorSpace = LinearSRGBColorSpace;
  return { canvas, renderer };
}
