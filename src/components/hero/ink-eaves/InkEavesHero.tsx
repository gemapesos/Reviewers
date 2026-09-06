"use client";

import dynamic from "next/dynamic";
import { SceneHero } from "@/components/hero/shared/SceneHero";
import type { ShelterRects } from "@/components/hero/shared/types";
import { SWATCHES } from "./looks";

const Canvas = dynamic(() => import("./InkEavesCanvas"), { ssr: false });

export function InkEavesHero({ shelters }: { shelters: ShelterRects }) {
  return (
    <SceneHero
      Canvas={Canvas}
      swatches={SWATCHES}
      defaultLook="dusk"
      hostClass="eaves-hero-host"
      ariaLabel="Time of day"
      shelters={shelters}
    />
  );
}
