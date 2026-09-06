# Physical Shape Cookbook

Guidance for drawing physical objects when rectangles aren't enough.

## Shape selection

| Physical form | SVG element | Example use |
| --- | --- | --- |
| Curved bodies | `path` with Q/C curves | Leaves, petals, streams, clouds |
| Tapered/angular shapes | `polygon` | Rays, hills, stone facets |
| Cylindrical/round | `circle`, `ellipse` | Sun, Moon, grains, pollen |
| Linear structures | `line` | Stems, roots, leader lines, pollen tubes |
| Internal sections | nested `rect` / `path` | Soil horizons, flower ovary |
| Dashed boundaries | `strokeDasharray` | Hidden parts, water column |

## Layering approach

1. Draw outer structure first (plant outline, stream banks, orbit).
2. Add internal sections on top (horizons, organs, lit Moon halves).
3. Add detail elements (grains, pollen, rain ticks).
4. Add leader lines with labels.

## This project's paint

Do not use the upstream `c-*` color ramps. Use the site figure tokens:

- Canvas `#ebe6db`
- Stroke and primary fill `#1a1814`
- Muted labels `#6a645a`
- Stroke width `1.25` (emphasis `2.25`, leaders `1`)
