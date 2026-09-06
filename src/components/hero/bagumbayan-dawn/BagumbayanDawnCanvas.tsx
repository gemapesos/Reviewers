"use client";

import { SceneCanvas } from "@/components/hero/shared/SceneCanvas";
import type { ShelterRects } from "@/components/hero/shared/types";
import { createScene } from "./createScene";
import type { LookId } from "./looks";

export default function BagumbayanDawnCanvas({
  look,
  shelters,
}: {
  look: LookId;
  shelters: ShelterRects;
}) {
  return <SceneCanvas look={look} shelters={shelters} createScene={createScene} />;
}
