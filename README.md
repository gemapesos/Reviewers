# Reviewers

Public study notes for six courses. There is no login. The published text keeps the lecture PDFs’ **coverage, claims, terms, and teaching order**. The voice is rewritten study text, not a slide transcript. See **Writing notes**.

Figures from the slides are **not** pasted in by default. They are generated as style-frame images in the header palette (sky, gold, olive, ink), then captioned like the rest of the note.

## Subjects

| Code | Title | Hub |
| --- | --- | --- |
| CS0037 | Social Issues and Professional Practice | `/cs0037` |
| CS0039 | CS Project 2 | `/cs0039` |
| CS0081 | Introduction to Cybersecurity and Cybersecurity Essentials | `/cs0081` |
| GED0065 | Environmental Science | `/ged0065` |
| GED0049 | Life and Works of Rizal | `/ged0049` |
| GED0047 | Foreign Language | `/ged0047` |

GED0047 is Mandarin Chinese.

CS0039 is a thesis subject on doomscrolling. The hub will link or embed the thesis website once it exists (URL TBD).

## Design

**Main reference:** [Anthropic — Claude Fable 5.1 and Mythos 5.1](https://www.anthropic.com/claude-fable-and-mythos-5-1)

Warm paper, serif titles, quiet sans body, comfortable vertical rhythm, dotted-leader outlines, captioned tables, footnotes, and a previous/next pager that follows teaching order.

**Home list:** [Distill](https://distill.pub/) — one vertical index of subjects, not a card grid.

**Figures (layout):** [A Gentle Introduction to Graph Neural Networks](https://distill.pub/2021/gnn-intro/) — captioned figures that can run wider than the text (`--measure-wide`).

**Figures (look):** generated style-frame images in the header palette — atmospheric gradients, sculpted silhouettes, short in-picture labels. Not React SVG. The rules live in `.cursor/skills/concept-diagrams/`.

**Interactivity, only when it teaches better than prose:** [Parametric Press, Carbon History](https://parametric.press/issue-02/carbon-history/). [Seeing Theory](https://seeing-theory.brown.edu/basic-probability/index.html) is a last-resort reference for fully visual essays.

### Reading text

These notes are long-form study text: a term heading, a genus–differentia sentence, then an optional figure or table. Spacing has to show what belongs together. The type roles live in `src/styles/tokens.css`. The rhythm lives in `src/styles/prose.css`.

Rules from Butterick’s *Practical Typography*, Distill’s text column, and the writing rule that the heading and first sentence are one unit.

**Measure.** Reading text, headings, and tables stay on `--measure` (`65ch`). A table row wider than the column scrolls inside it. `wide` figures may go to `--measure-wide` (`80ch`), centered on that column. Do not set a one-off max-width.

**Type roles.** Body stays `--type-body` (`1rem` / `400` / leading `1.6`). `h2` is title (`2.25rem` / `600`). `h3` is heading (`1.75rem` / `600`). Display sits above title so the page `h1` stays the loudest line. Do not invent a size.

**Hierarchy is size and weight.** Adjacent levels differ by at least a quarter. Headings are `600`; body emphasis stays `500`. Do not open space after a heading to make it louder.

**One signal for a new paragraph.** Space between paragraphs (`--space-prose`, `0.75em`). No first-line indent. A full blank line of leading would split the note into islands.

**Headings belong to the text that follows.** More space above than below. After an `h2` or `h3` the gap is `--space-prose-head`, smaller than a paragraph gap, so the term and its first sentence read as one unit.

**Sections beat paragraphs beat glue.** `--space-prose-h2` > `--space-prose-h3` > `--space-prose` > `--space-prose-head`. Adjacent `h2 + h3` drops the extra `h3` top so two titles do not stack a hole.

**A figure or table belongs to the paragraph above it.** `--space-prose-block` is tighter than the gap before the next heading. Two figures in a row sit closer still (`--space-prose`).

### Atmospheric headers

Subject hubs and article title pages use `AtmosphereHero`. The type and outline stay shared; the background is selected per subject via `atmosphere` in `content/subjects.ts`.

| Subject | Atmosphere |
| --- | --- |
| CS0037 Social Issues and Professional Practice | `placeholder` — CSS sky until a scene is designed |
| GED0065 Environmental Science | `sky-branches` — WebGL sky, moon, clouds, wind-swayed branches |
| CS0081 Cybersecurity | `dusk-masts` — dusk sky, amber-lit mist, moon, blurred radio masts |
| GED0049 Life and Works of Rizal | `bagumbayan-dawn` — dawn over the bay, sea mist, back-turned silhouette, ink lines |
| GED0047 Foreign Language | `ink-eaves` — moonlit tiled roofs, bamboo, pagoda, calligraphy |
| CS0039 CS Project 2 | `blue-light` — rooftop night, phone glow, rising feed cards |

How to inspect a reference, scope a port, and wire a new scene: **[docs/atmospheres.md](docs/atmospheres.md)**. `prefers-reduced-motion` turns motion off.

## How to add a note

Do not upload PDFs through the site. There is no scraper.

1. Put the lecture PDF in `sources/{subject}/module-01/` (for example `sources/ged0065/module-01/`). These files are author reference. Keep them out of `public/` so the live site does not serve the raw packs.
2. Create `content/articles/{subject}/module-01.mdx` (zero-padded module number).
3. Rewrite the PDF into study text. Follow **Writing notes**. Same coverage and claims; do not invent new lessons.
4. Restyle source tables as Markdown or HTML tables.
5. Recreate diagrams as generated style-frame images in `public/figures/`, registered in `src/components/article/Photo.tsx`. Until an image exists, use `FigurePlaceholder`. Use an original photograph only when a photograph is the point.
6. Fill in frontmatter, including `sources` so the PDF and page range stay attached to the note.

```yaml
title: The CIA triad
dek: One-line summary.
subject: CS0081
status: draft # draft | notes | ready
type: article # article | notes | reference
updated: "2026-09-05"
sources:
  - file: sources/cs0081/week-01.pdf
    pages: "pp. 1–8"
order: 1
```

Unselectable PDFs: extract the text once, by hand or with the agent, then edit it into MDX. That extraction is not a site feature.

## One page, one module

A course page is one **module**, not one slide deck.

- One MDX file = one module = one hub outline row.
- Topics and slide decks from the same module are sections of that page, not separate notes.
- File the note as `content/articles/{subject}/module-01.mdx` (zero-padded).
- Keep the lecture PDFs in `sources/{subject}/module-01/`.
- Frontmatter `order` is the module number.

## Writing notes

Rules from editing GED0065 Module 1. Apply them to every note.

**Rewrite, do not transcribe.** Keep the PDF’s coverage, terms, and teaching order. Do not invent new lessons. Do not write lecture-voice asides such as “The lecture then walks through examples” or “The slide names six terms without defining them.”

**Define the term; do not caption the slide.** Body text is the definition. A borrowed diagram is a `FigurePlaceholder` that describes what to draw in `shows`, not a paragraph of the labels the slide happened to show.

**Heading and first sentence are one unit.** The heading is the term. The first sentence is the class of thing plus what sets it apart (genus–differentia). Do not repeat the headword. Do not skip the class and only describe the mechanism.

Bad: `### Photosynthesis` then “Photosynthesis is the process by which…”
Also bad: `### Photosynthesis` then “Green plants convert sunlight…”
Good: `### Photosynthesis` then “The process by which green plants and other photosynthetic organisms convert sunlight, carbon dioxide, and water into glucose (sugar) and oxygen.”

**No fragment bullets.** A dump of slide bullets becomes a captioned table or `**Term.**` definition lines. Ordinary prose lists stay rare.

**Spacing is CSS.** Do not add blank Markdown lines or extra headings to open space. Consecutive `**Term.**` definition lines stay ordinary paragraphs.

## Routes

- `/` — Distill-style subject index
- `/{subject}` — atmospheric header and dotted outline of notes
- `/{subject}/{slug}` — article (same hero, shorter, no table of contents)

## Architecture

```
content/subjects.ts              Subject registry
content/articles/{subject}/*.mdx Notes
sources/{subject}/module-NN/     Lecture PDFs (not served)
src/lib/content.ts               Filesystem loader + Zod frontmatter
src/lib/mdx.tsx                  MDX render via next-mdx-remote
src/components/hero/             AtmosphereHero + per-subject scenes
docs/atmospheres.md              How to build a hero atmosphere
src/components/article/          Prose, tables, figures, previous/next pager
public/figures/                  Photographs and generated style frames
src/components/interactive/      Optional widgets later
```

Next.js App Router, TypeScript, Tailwind, and MDX. No auth, no CMS, no PDF parser.

## Local development

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

```bash
npm run build
npm run start
```
