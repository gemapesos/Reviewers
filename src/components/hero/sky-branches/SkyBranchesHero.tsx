"use client";

import dynamic from "next/dynamic";
import { useState, type CSSProperties } from "react";
import { SWATCHES } from "./looks";
import type { LookId, ShelterRects } from "./types";

const SkyBranchesCanvas = dynamic(() => import("./SkyBranchesCanvas"), {
  ssr: false,
});

type SkyBranchesHeroProps = {
  shelters: ShelterRects;
};

export function SkyBranchesHero({ shelters }: SkyBranchesHeroProps) {
  const [look, setLook] = useState<LookId>("day");

  return (
    <div className="sky-hero-host absolute inset-0" data-look={look}>
      <SkyBranchesCanvas look={look} shelters={shelters} />
      <div className="sky-hero-looks" role="group" aria-label="Time of day">
        {SWATCHES.map((swatch) => (
          <button
            key={swatch.id}
            type="button"
            className={`sky-hero-look${look === swatch.id ? " is-on" : ""}`}
            style={{ "--sw": swatch.color } as CSSProperties}
            aria-label={swatch.label}
            aria-pressed={look === swatch.id}
            title={swatch.label}
            onClick={() => setLook(swatch.id)}
          >
            {swatch.label}
          </button>
        ))}
      </div>
    </div>
  );
}
