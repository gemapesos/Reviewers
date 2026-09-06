"use client";

import dynamic from "next/dynamic";
import { useState, type CSSProperties } from "react";
import { SWATCHES } from "./looks";
import type { LookId, ShelterRects } from "./types";

const DuskMastsCanvas = dynamic(() => import("./DuskMastsCanvas"), {
  ssr: false,
});

type DuskMastsHeroProps = {
  shelters: ShelterRects;
};

export function DuskMastsHero({ shelters }: DuskMastsHeroProps) {
  const [look, setLook] = useState<LookId>("twilight");

  return (
    <div className="dusk-hero-host absolute inset-0" data-look={look}>
      <DuskMastsCanvas look={look} shelters={shelters} />
      <div className="sky-hero-looks" role="group" aria-label="Time of dusk">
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
