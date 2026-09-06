"use client";

import dynamic from "next/dynamic";
import { La_Belle_Aurore } from "next/font/google";
import { SceneHero } from "@/components/hero/shared/SceneHero";
import type { ShelterRects } from "@/components/hero/shared/types";
import { SWATCHES } from "./looks";

const ink = La_Belle_Aurore({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const Canvas = dynamic(() => import("./BagumbayanDawnCanvas"), { ssr: false });

export function BagumbayanDawnHero({ shelters }: { shelters: ShelterRects }) {
  return (
    <SceneHero
      Canvas={Canvas}
      swatches={SWATCHES}
      defaultLook="dawn"
      hostClass="dawn-hero-host"
      ariaLabel="Time of day"
      shelters={shelters}
      className={ink.className}
    />
  );
}
