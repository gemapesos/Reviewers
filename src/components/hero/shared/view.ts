import type { PerspectiveCamera } from "three";

export type ViewState = {
  w: number;
  h: number;
  portrait: boolean;
  zoom: number;
  cx: number;
  cy: number;
  min: number;
  max: number;
};

export function createViewState(portrait: boolean): ViewState {
  return { w: 0, h: 0, portrait, zoom: 1, cx: 0.62, cy: 0, min: -1, max: 1 };
}

export function applyLetterboxView(camera: PerspectiveCamera, view: ViewState) {
  const w = view.w;
  const h = view.h;
  view.portrait = w / h < 1;
  const zoom = view.portrait ? view.zoom : 1;
  const aspect = w / h;
  const lift = view.portrait ? 0 : 0.35 * Math.min(1, Math.max(0, (16 / 9 - aspect) / (16 / 9 - 1)));

  if (aspect < 16 / 9) {
    const viewH = h * zoom;
    const viewW = (16 * viewH) / 9;
    const ox = Math.max(0, Math.min(viewW - w, viewW * (view.portrait ? view.cx : 0.5) - w / 2));
    const oy = view.portrait ? viewH - h : -lift * h;
    camera.setViewOffset(viewW, viewH, ox, oy, w, h);
    view.min = (ox / viewW) * 2 - 1;
    view.max = ((ox + w) / viewW) * 2 - 1;
    view.cy = view.portrait ? -1 + 1 / zoom : 2 * lift;
  } else {
    camera.clearViewOffset();
    view.min = -1;
    view.max = 1;
    view.cy = 0;
  }
  camera.updateProjectionMatrix();
}

export function letterAmount(view: ViewState) {
  const aspect = view.w / Math.max(view.h, 1);
  return Math.min(1, Math.max(0, (16 / 9 - aspect) / (16 / 9 - 1)));
}

export function phoneAmount(view: ViewState) {
  const aspect = view.w / Math.max(view.h, 1);
  return Math.min(1, Math.max(0, (1 - aspect) / 0.5));
}
