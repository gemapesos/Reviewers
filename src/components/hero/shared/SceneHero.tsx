"use client";

import type { ComponentType, CSSProperties } from "react";
import { useState } from "react";
import type { ShelterRects } from "./types";

export type Swatch<Look extends string> = {
  id: Look;
  label: string;
  color: string;
};

type SceneHeroProps<Look extends string> = {
  Canvas: ComponentType<{ look: Look; shelters: ShelterRects }>;
  swatches: Array<Swatch<Look>>;
  defaultLook: Look;
  hostClass: string;
  ariaLabel: string;
  shelters: ShelterRects;
  className?: string;
};

export function SceneHero<Look extends string>({
  Canvas,
  swatches,
  defaultLook,
  hostClass,
  ariaLabel,
  shelters,
  className,
}: SceneHeroProps<Look>) {
  const [look, setLook] = useState<Look>(defaultLook);

  return (
    <div className={`${hostClass} absolute inset-0 ${className ?? ""}`.trim()} data-look={look}>
      <Canvas look={look} shelters={shelters} />
      <div className="sky-hero-looks" role="group" aria-label={ariaLabel}>
        {swatches.map((swatch) => (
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
