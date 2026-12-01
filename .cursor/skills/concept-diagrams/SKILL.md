---
name: concept-diagrams
description: >-
  Generate raster style-frame figures for science, biology, chemistry, cycles,
  cutaways, and narrative journeys. Use when a note needs a diagram. In this
  project, generate an image — never React SVG — in the header graphic-design
  language (sky, gold, olive, ink).
version: 0.3.0
author: v1k22 (original PR), ported into hermes-agent
license: MIT
---

# Concept Diagrams

Figures on this site are **generated style frames**: finished posters with atmospheric gradients, sculpted silhouettes, and a limited header palette. Not worksheets. Not ink-line SVGs. Not flat clip-art.

Do **not** write React SVG, standalone HTML, or the skill’s upstream color ramps. Generate a raster with Cursor `GenerateImage`, save it under `public/figures/{subject}/`, register the id in `src/components/article/Photo.tsx`, and wrap it in `<Figure caption wide><Photo id="…" alt="…" /></Figure>`. Wide measure stays `--measure-wide`. Photographs stay photographs.

## Workflow

1. Extract only the nodes, labels, and directed relationships. Same science as the note; do not invent claims.
2. Write an art brief from [physical-shape-cookbook.md](physical-shape-cookbook.md): scene, layers, palette hex, exact label list, aspect ratio.
3. Call `GenerateImage` with that brief. Pass the project style-frame references when they exist. Scenic cycles are `16:9`; stacks and cutaways are `4:3`.
4. Inspect the file. Regenerate if labels are wrong, misspelled, or missing, or if forms look like primitive circles, box trees, or stroke-only diagrams.
5. Copy the file to `public/figures/{subject}/{id}.png`. Add a “generated style frame” note in that folder’s `CREDITS.md`.
6. Register `{ src, width, height }` on the `photos` catalog in `Photo.tsx`. Use the image’s real pixel size.

## Composition

- Finished poster, edge to edge. Sky, water, ground, and night are painted environments with **real gradients**.
- Sculpted forms: cooling-tower tapers, billowing plumes, leaf masses, shorelines. Never a circle-with-rays sun, a box tree, or an empty triangle.
- Palette from the site header. See the cookbook.
- Depth from overlap and lighting. Soft atmosphere at the horizon is allowed. Subject edges stay sharp.
- Short teaching labels in the picture (serif names, small sans kickers). The MDX caption is the sentence under the figure.
- No stock-vector tropics, neon, beige worksheet, or heavy photocopy grain as the whole look.

## Validation

- The image teaches the same claims as the note.
- Labels are spelled correctly and readable.
- No React/SVG figure component.
- `Photo` has an accurate `alt`. The caption is unchanged unless the lesson changed.
