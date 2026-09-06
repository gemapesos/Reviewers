---
name: concept-diagrams
description: >-
  Generate flat, minimal educational SVG visuals for science, biology, chemistry,
  physical objects, cross-sections, and lifecycles. Use when drawing textbook-style
  diagrams, process cycles, anatomy, or narrative journeys. In this project, adapt
  composition from this skill and paint with the site figure language (ink on paper-deep).
version: 0.1.0
author: v1k22 (original PR), ported into hermes-agent
license: MIT
---

# Concept Diagrams

Generate production-quality SVG diagrams with a unified flat, minimal design system.

In this Reviewers project, do **not** emit standalone HTML or the skill’s color ramps. Write a zero-prop React SVG in `src/components/figures/`, register it in `src/lib/mdx-map.tsx`, and wrap it in `<Figure caption wide>`. Match existing figures: background `#ebe6db`, ink `#1a1814`, stroke `1.25` (emphasis `2.25`, leaders `1`), serif labels, optional sans kickers.

## Scope

**Best suited for:**

- Physics setups, chemistry mechanisms, math curves, biology
- Physical objects, anatomy, cross-sections, exploded layer views
- Narrative journeys (lifecycle of X, process of Y)
- Educational / textbook-style visuals

## Workflow

1. Decide on the diagram type (see Diagram Types below).
2. Extract only the nodes, labels, and directed relationships in the art brief.
3. Draw physical forms with paths, polygons, and ellipses — not boxes for everything. See [physical-shape-cookbook.md](physical-shape-cookbook.md).
4. Keep labels short. Prefer 5–9 main elements. Wrap long phrases instead of overflowing.
5. Unique `id`s for `<title>` and arrow markers — several figures share a page.

## Composition rules to keep

- **Flat**: no gradients, drop shadows, blur, glow, or neon.
- **Minimal**: show the essential. No decorative icons inside boxes.
- Connectors have `fill="none"`. Directed paths get an arrow marker.
- Color encodes meaning, not sequence. This site uses ink and paper only; solid fill is for a small emphasis (core, grain, pollen).
- Layout first: left-to-right, top-down, hub-spoke, layered stack, cycle, four-panel stages, physical cross-section.

## Diagram types

1. **Flowchart** — single-direction process. Max 4–5 nodes per row.
2. **Physical / Structural** — shapes that match the form. Cookbook first.
3. **Narrative journey** — winding path, progressive state changes.
4. **Exploded / stages** — vertical or left-to-right panels, alternating labels.
5. **Data flow / cycle** — sources through process to sinks, or a closed loop.
6. **Cross-section** — underground/above-ground separation, leader lines.

## Arrow marker

Use a unique `id` per figure:

```xml
<defs>
  <marker id="arrow-unique" viewBox="0 0 10 10" refX="8" refY="5"
          markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path d="M2 1L8 5L2 9" fill="none" stroke="#1a1814"
          strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </marker>
</defs>
```

## Validation

- No arrow crosses an unrelated box.
- Text stays inside the viewBox with padding.
- No gradients, shadows, blur, or glow.
- Accessible: `role="img"`, `aria-labelledby`, `<title>`.
