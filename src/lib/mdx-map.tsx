import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import { Children, type ReactNode } from "react";
import { Callout } from "@/components/article/Callout";
import { DataTable } from "@/components/article/DataTable";
import { Figure } from "@/components/article/Figure";
import { FigurePlaceholder } from "@/components/article/FigurePlaceholder";
import { FigurePair, Photo } from "@/components/article/Photo";
import { Footnotes } from "@/components/article/Footnotes";
import { BiodiversityGrid } from "@/components/figures/BiodiversityGrid";
import { CarbonCycle } from "@/components/figures/CarbonCycle";
import { CiaTriad } from "@/components/figures/CiaTriad";
import { DecompositionCycle } from "@/components/figures/DecompositionCycle";
import { FlowerReproduction } from "@/components/figures/FlowerReproduction";
import { MoonPhases } from "@/components/figures/MoonPhases";
import { Photosynthesis } from "@/components/figures/Photosynthesis";
import { Pollination } from "@/components/figures/Pollination";
import { RockCycle } from "@/components/figures/RockCycle";
import { SedimentTransport } from "@/components/figures/SedimentTransport";
import { SoilFormation } from "@/components/figures/SoilFormation";
import { SunLayers } from "@/components/figures/SunLayers";
import { SustainabilityCircles } from "@/components/figures/SustainabilityCircles";
import { WaterCycle } from "@/components/figures/WaterCycle";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function headingText(children: ReactNode): string {
  return Children.toArray(children)
    .map((child) => (typeof child === "string" ? child : ""))
    .join("");
}

export const mdxComponents = {
  BiodiversityGrid,
  Callout,
  CarbonCycle,
  CiaTriad,
  DataTable,
  DecompositionCycle,
  FigurePair,
  FigurePlaceholder,
  FlowerReproduction,
  MoonPhases,
  Photo,
  Photosynthesis,
  Pollination,
  RockCycle,
  SedimentTransport,
  SoilFormation,
  SunLayers,
  SustainabilityCircles,
  WaterCycle,
  Figure,
  Footnotes,
  h2: ({ children, ...props }) => {
    const id = slugify(headingText(children));
    return (
      <h2 id={id} {...props}>
        {children}
      </h2>
    );
  },
  a: ({ href, children, ...props }) => {
    if (href?.startsWith("/")) {
      return <Link href={href}>{children}</Link>;
    }

    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  },
} satisfies MDXComponents;
