"use client";

import { useEffect, useRef } from "react";
import type { CreateSceneOptions, SceneHandle, ShelterRects } from "./types";

type SceneCanvasProps<Look extends string> = {
  look: Look;
  shelters: ShelterRects;
  createScene: (host: HTMLElement, options: CreateSceneOptions<Look>) => SceneHandle<Look> | null;
};

export function SceneCanvas<Look extends string>({
  look,
  shelters,
  createScene,
}: SceneCanvasProps<Look>) {
  const hostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<SceneHandle<Look> | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = createScene(host, { look, shelters, reducedMotion: reduced });
    sceneRef.current = scene;
    if (!scene) return;

    let onScreen = true;
    const applyPause = () => {
      scene.setPaused(document.hidden || !onScreen);
    };

    const io = new IntersectionObserver(
      (entries) => {
        onScreen = (entries[0]?.intersectionRatio ?? 0) > 0;
        applyPause();
      },
      { threshold: 0 },
    );
    io.observe(host);
    document.addEventListener("visibilitychange", applyPause);

    return () => {
      document.removeEventListener("visibilitychange", applyPause);
      io.disconnect();
      scene.dispose();
      sceneRef.current = null;
    };
    // Mount once; look/shelters stream in through the handle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    sceneRef.current?.setLook(look);
  }, [look]);

  useEffect(() => {
    sceneRef.current?.setShelters(...shelters);
  }, [shelters]);

  return <div ref={hostRef} className="sky-hero-canvas-host absolute inset-0" />;
}
