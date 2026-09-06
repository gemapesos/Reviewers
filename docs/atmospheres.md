# Atmospheric headers

Subject hubs and article titles share [`AtmosphereHero`](../src/components/hero/AtmosphereHero.tsx). The chrome (kicker, title, dek, dotted outline) stays the same. Only the background scene changes, selected by `atmosphere` on each entry in [`content/subjects.ts`](../content/subjects.ts).

| Id | Subject | Technique | Status |
| --- | --- | --- | --- |
| `placeholder` | unused | CSS sky gradient + SVG clouds + pointer parallax | Fallback |
| `sky-branches` | GED0065 Environmental Science | Three.js WebGL; shared post stack | Shipped |
| `dusk-masts` | CS0081 Cybersecurity | Same factory; dusk sky, amber mist, moon, radio masts | Shipped |
| `bagumbayan-dawn` | GED0049 Life and Works of Rizal | Dawn over the bay, sea mist, back-turned silhouette, ink | Shipped |
| `ink-eaves` | GED0047 Foreign Language (Mandarin) | Moonlit eaves, bamboo, pagoda, calligraphy | Shipped |
| `blue-light` | CS0039 CS Project 2 | Rooftop night, phone glow, rising feed cards | Shipped |

Do not guess a new scene from a screenshot. Inspect the reference the same way `sky-branches` was built.

## Recipe for a new atmosphere

Use this checklist every time. It is the process that produced Environmental Science.

### 1. Pick one live reference

Name a public page whose header you want to match, and open it in a real browser. A still image is not enough: the interesting work is usually motion, depth, and post-processing.

The house design reference is [Anthropic — Claude Fable 5.1 and Mythos 5.1](https://www.anthropic.com/claude-fable-and-mythos-5-1). A subject may use a different reference if it fits the course better.

### 2. Inspect before you implement

On the live page, check:

- DOM: `video`, `canvas`, `img`, SVG filters, stacked `div`s
- Network: textures (`.webp`, `.ktx`, `.glb`), video, or only JS/WASM
- Canvas: `data-engine`, WebGL vs 2D, shader count
- Computed CSS: blur, grain, mix-blend, entrance keyframes

Write down what it actually is. The Anthropic header looked like a graded photograph. It is a **WebGL2 Three.js scene** (sky, moon, procedural clouds, generated trees) plus a custom post stack. There is no hero image or hero video.

### 3. Scope the port

Match the look, not every toy.

- Keep the techniques that make the frame feel finished: depth of field, grain, vignette, palette, type entrance.
- Drop pieces that need assets or a lot of code for little subject value (the Anthropic bird was skipped).
- Prefer procedural or canvas-generated textures over shipping large binaries.

### 4. Register the atmosphere

1. Add the id to `AtmosphereId` in `content/subjects.ts`.
2. Set that subject’s `atmosphere` field. Other subjects stay on `placeholder` until they have their own scene.
3. Branch on the id in `AtmosphereHero`. Do not fork the subject or article pages.

### 5. Build it as a client island

Heavy libraries (`three`, later maybe others) must not land on every route.

- Put the scene under `src/components/hero/{id}/`.
- A small `"use client"` wrapper owns UI state (looks, credits).
- Dynamically import the canvas module with `next/dynamic` and `{ ssr: false }` **inside that client wrapper**. Server Components cannot pass `ssr: false`.
- The canvas module’s `useEffect` creates an imperative scene, observes resize, pauses when the tab is hidden or the hero is off-screen, honors `prefers-reduced-motion`, and `dispose()`s on unmount. Pause must call `setAnimationLoop(null)` so there is no rAF and no GPU submit; keep the last frame on the canvas.

### 6. Wire the shared hero chrome

`AtmosphereHero` already measures text boxes for scenes that need a “shelter” (clouds that part around the title). Reuse that. Add entrance classes only for the new atmosphere so the placeholder stays simple.

Shared rules:

- Hub height: `calc(100svh - var(--header-h))`, `min-h-[640px]`.
- Title (article) variant stays shorter.
- `prefers-reduced-motion`: no wind, no camera sway, frozen grain, instant look changes, no blur-in text.
- WebGL or library failure: keep a static CSS fallback in the host background so the page never goes blank.
- Canvas fades in after the first drawn frames.

### Lossless performance

Do not start with quality caps (lower DPR, fewer blur taps, fewer trees, cheaper clouds). First remove work that does not change pixels:

- Pause when the tab is hidden or the hero’s intersection ratio is 0. Tear the animation loop down (`setAnimationLoop(null)`); do not leave an empty rAF.
- If a post pass is a no-op for the current focus (for example a 72-tap blur with radius 0), replace it with an equivalent 1-tap shader. Keep the full kernel behind a threshold if focus can move later.
- Do not sample buffers the composite mix never uses, and do not run chromatic-aberration fetches when the offset is 0.
- Listen for pointer parallax on the hero host, not `window`. Cache the host rect on resize/scroll instead of reading layout on every move.
- Strip uniforms and shader branches left over from features you did not ship.

The remaining per-frame cost (full-res foliage, disc bokeh, cloud fbm) is the look. Further gains need a quality trade; do not take that unless asked.

### 7. Verify like a reader

Open the subject hub and an article. Check every look or variant. Resize to portrait. Toggle reduced motion. Navigate away and back and confirm one canvas remounts with no `webglcontextlost`. Confirm other subjects still render `placeholder`. Run `npx tsc --noEmit` and `npm run lint`.

## `placeholder`

CSS-only stand-in in `AtmosphereHero`: paper-tinted sky gradient, four drifting SVG clouds, a soft sun, and `--px` / `--py` pointer parallax. Use it until a subject has a real scene. Do not grow this into a second WebGL engine.

## `sky-branches` (GED0065)

**Reference:** the Anthropic Fable / Mythos 5.1 launch hero.

**What we found:** Three.js r182, `PerspectiveCamera` fov 21 at the origin looking at `(0, 0.55, -3)`, no tone mapping, linear working space. Layers:

1. Sky dome — gradient, sun glow, night stars
2. Moon — fbm maria/craters; daytime alpha is the lit term so sky shows through the shadow
3. Cloud deck — 2D fbm on a sphere, two depths plus cirrus; a rounded-box SDF around title / outline / kicker raises the density threshold so clouds part around the words
4. Four seeded trees — ring-extruded branches, `windSway()` on `aFlex`, instanced leaves from a canvas atlas
5. Post — shared stack in [`src/components/hero/post/`](../src/components/hero/post/): five HalfFloat targets, 72-tap disc bokeh on foliage, 1-tap highlight boost on sky while focus is far (72-tap if background blur is on), sky wrap over silhouettes, ACES, look-specific color trim / vignette / grain, gamma out

Without the bird, focus stays on the far plane: branches are soft, sky and moon stay sharper.

**Looks:** Noon, Night, Morning. Swatches bottom-left. Palettes live in [`looks.ts`](../src/components/hero/sky-branches/looks.ts).

**Code:** [`src/components/hero/sky-branches/`](../src/components/hero/sky-branches/). Motion CSS is in [`src/styles/hero.css`](../src/styles/hero.css).

**Skipped:** the rigged blue-tit (`tit.glb`) and its perch / hop / fly-off cycle.

## `dusk-masts` (CS0081)

**Reference technique:** the shipped Environmental Science hero (`sky-branches`). Same camera, post stack, pause, and chrome. New subject, new folder, new palettes and foreground — not a recolor in place.

| Env Sci | CS0081 |
| --- | --- |
| Azure day sky | Midnight indigo down to cold steel-blue / dusky violet |
| Warm sunlit puffs | Heavy twilight cloud / low coastal mist, amber underlight from a distant horizon |
| Faint day moon | Cold sharp moon cut by a faint orbital tracking line; a small procedural satellite |
| Soft tree branches | Radio masts, antenna rigging, telephone / fiber cables in the lower right |
| Golden sun on blue | Cold dusk ambient + warm tungsten on cloud and mast edges |

**Looks:** Twilight (default), Night, Amber. Swatches bottom-left. Palettes live in [`looks.ts`](../src/components/hero/dusk-masts/looks.ts). Cloud shade cross-fades with a from/to mix so a single light dir does not sweep through the deck.

**Code:** [`src/components/hero/dusk-masts/`](../src/components/hero/dusk-masts/). Host fallback `#1b2438`. Shared motion CSS stays in [`src/styles/hero.css`](../src/styles/hero.css).

**Skipped:** Codrops-style rain-on-glass, neon grids, terminals, and any `tit.glb`-style asset.

## Shared post stack

Every WebGL hero renders through [`createPostStack`](../src/components/hero/post/createPostStack.ts). Lighting, palette, and geometry stay in the scene folder. Grade uniforms (`uTrim`, `uVignette`, `uGrainMul`, `uFgAlphaBoost`) are set from each look so night/amber/sepia still grade differently without forking the composite shader.

Helpers shared by the newer scenes live in [`src/components/hero/shared/`](../src/components/hero/shared/): canvas wrappers, sky/moon/cloud rig, ink text, silhouettes, RNG.

## `bagumbayan-dawn` (GED0049)

**Reference technique:** the shipped Environmental Science / Cybersecurity heroes. Same camera, post stack, pause, and chrome.

**Layers:**

1. Pre-dawn sky over Manila Bay, sun behind the camera, low setting moon
2. Heavy sea mist (cloud deck, high cover) parting around the title
3. Mid-ground back-turned silhouette (black suit, bowler, arms bound) — no rifle, no flags
4. Two acacias, a grass strip, a seawall lamp
5. Opening lines of *Mi último adiós* as faint drifting ink

**Looks:** Dawn (default), Before dawn, Sepia. Palettes in [`looks.ts`](../src/components/hero/bagumbayan-dawn/looks.ts).

**Code:** [`src/components/hero/bagumbayan-dawn/`](../src/components/hero/bagumbayan-dawn/). Host fallback `#6a7a94`.

**Skipped:** first-person rifle, flags, a full-body sculpted figure.

## `ink-eaves` (GED0047)

**Reference technique:** same factory. Mandarin-specific lighting: cool moonlight and warm lantern fill.

**Layers:**

1. Night / blue-hour sky and a large sharp moon
2. Foreground tiled roof with upturned eaves; bamboo at lower left
3. Mid-distance pagoda of stacked eaves
4. Far shan-shui mountain washes in the sky pass
5. Red lanterns on the eave; Li Bai’s 静夜思 as faint vertical columns

**Looks:** Dusk (default), Night, Ink. Palettes in [`looks.ts`](../src/components/hero/ink-eaves/looks.ts).

**Code:** [`src/components/hero/ink-eaves/`](../src/components/hero/ink-eaves/). Host fallback `#2a3048`. Calligraphy uses system Kaiti-family fonts, no bundled CJK file.

**Skipped:** photogrammetry architecture, a bundled CJK webfont.

## `blue-light` (CS0039)

**Reference technique:** same factory. Scene-specific light is the phone.

**Layers:**

1. Night sky, moon, thin cloud, warm city-glow windows on the horizon
2. Rooftop parapet and a hunched seated silhouette
3. Emissive phone in the hands; cold cyan point light on figure and ledge
4. Instanced skeleton feed cards rising from the phone and fading

**Looks:** 3 AM (default), Blue light, Sunrise. Palettes in [`looks.ts`](../src/components/hero/blue-light/looks.ts).

**Code:** [`src/components/hero/blue-light/`](../src/components/hero/blue-light/). Host fallback `#0a1020`.

**Skipped:** a real social-network UI, multiple people, first-person hands.

## Next subjects

`placeholder` remains the CSS fallback. New atmospheres still start at step 1: name the scene (`dusk-masts`, not `cs0081`), reuse the shared post stack, and keep `three` inside that folder’s dynamic import.
