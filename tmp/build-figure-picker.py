#!/usr/bin/env python3
"""Build tmp/figure-picker.html from tmp/figure-candidates.json."""

from __future__ import annotations

import json
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent
DATA = json.loads((ROOT / "figure-candidates.json").read_text())


def thumb(option: dict) -> str:
    if option.get("image"):
        return option["image"]
    name = option["file"].replace(" ", "_")
    return f"https://commons.wikimedia.org/wiki/Special:FilePath/{quote(name, safe='()')}?width=960"


sections = []
for fig in DATA["figures"]:
    cards = []
    for opt in fig["options"]:
        cards.append(
            f"""
        <label class="card">
          <input type="checkbox" name="{fig['id']}" value="{opt['id']}">
          <span class="mark" aria-hidden="true">✓</span>
          <span class="frame">
            <img src="{thumb(opt)}" alt="{opt['title']}" loading="lazy" referrerpolicy="no-referrer">
          </span>
          <span class="meta">
            <strong>{opt['title']}</strong>
            <em>{opt['why']}</em>
            <a href="{opt['source']}" target="_blank" rel="noreferrer">Source</a>
          </span>
        </label>"""
        )
    sections.append(
        f"""
    <section id="{fig['id']}" data-figure="{fig['id']}" data-course="{fig['course']}" data-file="{fig['file']}">
      <header>
        <p class="kicker">{fig['course']} · {fig['id']} <span class="picked" data-for="{fig['id']}"></span></p>
        <h2>{fig['caption']}</h2>
      </header>
      <div class="grid">{''.join(cards)}
      </div>
    </section>"""
    )

html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Figure picker — 14 diagrams, 5 options each</title>
  <style>
    :root {{
      --paper: #f3efe6;
      --paper-deep: #ebe6db;
      --ink: #1a1814;
      --ink-muted: #6a645a;
      --ink-faint: #9a9388;
      --rule: #d4cec3;
      --sky: #5d92b8;
      --gold: #c4a23a;
    }}
    * {{ box-sizing: border-box; }}
    html {{ background: var(--paper); }}
    body {{
      margin: 0 auto;
      max-width: 72rem;
      padding: 1.5rem 1.25rem 8rem;
      color: var(--ink);
      font: 16px/1.5 ui-sans-serif, system-ui, sans-serif;
      background: var(--paper);
    }}
    h1 {{
      font-size: 2rem;
      letter-spacing: -0.02em;
      line-height: 1.15;
      font-weight: 600;
      margin: 0 0 0.4rem;
    }}
    .lede {{ color: var(--ink-muted); max-width: 62ch; margin: 0 0 1.5rem; }}
    .bar {{
      position: sticky;
      top: 0;
      z-index: 4;
      display: flex;
      gap: 0.75rem;
      align-items: center;
      justify-content: space-between;
      padding: 0.7rem 0;
      margin-bottom: 1.5rem;
      background: color-mix(in srgb, var(--paper) 88%, transparent);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--rule);
    }}
    .count {{ font-variant-numeric: tabular-nums; color: var(--ink-muted); }}
    .count strong {{ color: var(--ink); }}
    .actions {{ display: flex; gap: 0.5rem; flex-wrap: wrap; }}
    button {{
      appearance: none;
      border: 1px solid var(--rule);
      background: var(--paper-deep);
      color: var(--ink);
      padding: 0.4rem 0.75rem;
      border-radius: 999px;
      font: inherit;
      cursor: pointer;
    }}
    button:hover {{ border-color: var(--sky); }}
    button.primary {{
      background: var(--ink);
      color: var(--paper);
      border-color: var(--ink);
    }}
    section {{
      margin: 0 0 2.5rem;
      padding-top: 0.5rem;
    }}
    section header h2 {{
      font-size: 1.25rem;
      line-height: 1.3;
      font-weight: 600;
      letter-spacing: -0.015em;
      margin: 0 0 1rem;
      max-width: 46ch;
    }}
    .kicker {{
      margin: 0 0 0.25rem;
      color: var(--ink-faint);
      font-size: 0.75rem;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }}
    .picked {{
      letter-spacing: 0;
      text-transform: none;
      color: var(--gold);
    }}
    .picked:empty {{ display: none; }}
    .grid {{
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 0.7rem;
    }}
    @media (max-width: 1100px) {{
      .grid {{ grid-template-columns: repeat(3, minmax(0, 1fr)); }}
    }}
    @media (max-width: 700px) {{
      .grid {{ grid-template-columns: repeat(2, minmax(0, 1fr)); }}
    }}
    .card {{
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
      padding: 0.45rem;
      border: 1px solid var(--rule);
      border-radius: 0.7rem;
      background: var(--paper-deep);
      cursor: pointer;
    }}
    .card:has(input:checked) {{
      border-color: var(--gold);
      box-shadow: 0 0 0 2px color-mix(in srgb, var(--gold) 55%, transparent);
    }}
    .card input {{ position: absolute; opacity: 0; pointer-events: none; }}
    .card .mark {{
      position: absolute;
      top: 0.65rem;
      right: 0.65rem;
      width: 1.25rem;
      height: 1.25rem;
      border-radius: 999px;
      border: 1px solid var(--rule);
      background: var(--paper);
      color: transparent;
      font-size: 0.75rem;
      line-height: 1.25rem;
      text-align: center;
      z-index: 1;
    }}
    .card:has(input:checked) .mark {{
      background: var(--gold);
      border-color: var(--gold);
      color: var(--ink);
    }}
    .frame {{
      display: block;
      aspect-ratio: 4 / 3;
      overflow: hidden;
      border-radius: 0.45rem;
      background: #cfd8c4;
    }}
    .frame img {{
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }}
    .meta {{ display: flex; flex-direction: column; gap: 0.2rem; min-height: 7.5rem; }}
    .meta strong {{ font-size: 0.9rem; line-height: 1.25; }}
    .meta em {{
      font-style: normal;
      color: var(--ink-muted);
      font-size: 0.8rem;
      line-height: 1.35;
    }}
    .meta a {{ color: var(--sky); font-size: 0.75rem; }}
    #out {{
      white-space: pre-wrap;
      background: var(--paper-deep);
      border: 1px solid var(--rule);
      border-radius: 0.6rem;
      padding: 0.85rem 1rem;
      font: 13px/1.45 ui-monospace, SFMono-Regular, Menlo, monospace;
      color: var(--ink-muted);
    }}
  </style>
</head>
<body>
  <h1>Pick images for each figure</h1>
  <p class="lede">Five live candidates for each of the fourteen diagrams. Choose one or several per figure. Download the JSON (or copy it) and I will install the winners into <code>public/figures</code>.</p>
  <div class="bar">
    <p class="count"><strong id="done">0</strong> / 14 figures · <strong id="images">0</strong> images</p>
    <div class="actions">
      <button type="button" id="copy">Copy JSON</button>
      <button type="button" class="primary" id="download">Download figure-picks.json</button>
    </div>
  </div>
  {''.join(sections)}
  <h2>Selection</h2>
  <pre id="out">No picks yet.</pre>
  <script>
    const FIGURES = {json.dumps(DATA["figures"])};
    const STORAGE = "figure-picks-v2";

    function commonsThumb(file) {{
      return "https://commons.wikimedia.org/wiki/Special:FilePath/" +
        encodeURIComponent(file.replace(/ /g, "_")) + "?width=1600";
    }}

    function optionRecord(fig, option) {{
      return {{
        optionId: option.id,
        title: option.title,
        why: option.why,
        source: option.source,
        image: option.image || commonsThumb(option.file),
        file: option.file || null,
      }};
    }}

    function currentPicks() {{
      const picks = {{}};
      for (const fig of FIGURES) {{
        const selected = [...document.querySelectorAll(`input[name="${{fig.id}}"]:checked`)]
          .map((input) => fig.options.find((o) => o.id === input.value))
          .filter(Boolean)
          .map((option) => optionRecord(fig, option));
        if (!selected.length) continue;
        picks[fig.id] = {{
          course: fig.course,
          destFile: fig.file,
          dest: `/figures/${{fig.course}}/${{fig.file}}`,
          picks: selected,
        }};
      }}
      return picks;
    }}

    function render() {{
      const picks = currentPicks();
      const figures = Object.keys(picks).length;
      const images = Object.values(picks).reduce((n, fig) => n + fig.picks.length, 0);
      document.getElementById("done").textContent = String(figures);
      document.getElementById("images").textContent = String(images);
      document.getElementById("out").textContent = figures
        ? JSON.stringify(picks, null, 2)
        : "No picks yet.";
      for (const fig of FIGURES) {{
        const el = document.querySelector(`.picked[data-for="${{fig.id}}"]`);
        if (!el) continue;
        const n = picks[fig.id]?.picks.length || 0;
        el.textContent = n ? `· ${{n}} selected` : "";
      }}
      localStorage.setItem(STORAGE, JSON.stringify(picks));
    }}

    function selectedIds(entry) {{
      if (!entry) return [];
      if (Array.isArray(entry.picks)) return entry.picks.map((p) => p.optionId);
      if (entry.optionId) return [entry.optionId];
      return [];
    }}

    function restore() {{
      try {{
        const raw = localStorage.getItem(STORAGE) || localStorage.getItem("figure-picks-v1") || "{{}}";
        const saved = JSON.parse(raw);
        for (const [figureId, entry] of Object.entries(saved)) {{
          for (const optionId of selectedIds(entry)) {{
            const input = document.querySelector(`input[name="${{figureId}}"][value="${{optionId}}"]`);
            if (input) input.checked = true;
          }}
        }}
      }} catch (err) {{}}
      render();
    }}

    document.addEventListener("change", render);
    document.getElementById("copy").addEventListener("click", async () => {{
      const text = JSON.stringify(currentPicks(), null, 2);
      await navigator.clipboard.writeText(text);
      document.getElementById("copy").textContent = "Copied";
      setTimeout(() => {{ document.getElementById("copy").textContent = "Copy JSON"; }}, 1200);
    }});
    document.getElementById("download").addEventListener("click", () => {{
      const blob = new Blob([JSON.stringify(currentPicks(), null, 2)], {{ type: "application/json" }});
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "figure-picks.json";
      a.click();
      URL.revokeObjectURL(a.href);
    }});
    restore();
  </script>
</body>
</html>
"""

(ROOT / "figure-picker.html").write_text(html)
print("wrote", ROOT / "figure-picker.html")
