"use client";

import dynamic from "next/dynamic";
import { SceneHero } from "@/components/hero/shared/SceneHero";
import type { ShelterRects } from "@/components/hero/shared/types";
import { SWATCHES } from "./looks";

const Canvas = dynamic(() => import("./BlueLightCanvas"), { ssr: false });

export function BlueLightHero({ shelters }: { shelters: ShelterRects }) {
  return (
    <SceneHero
      Canvas={Canvas}
      swatches={SWATCHES}
      defaultLook="late"
      hostClass="blue-hero-host"
      ariaLabel="Time of night"
      shelters={shelters}
    />
  );
}
