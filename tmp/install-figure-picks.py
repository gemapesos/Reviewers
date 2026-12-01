#!/usr/bin/env python3
"""Download chosen figure-picks.json winners into public/figures and patch Photo.tsx + CREDITS.

Usage:
  python3 tmp/install-figure-picks.py tmp/figure-picks.json
"""

from __future__ import annotations

import json
import re
import subprocess
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PHOTO = ROOT / "src/components/article/Photo.tsx"
CREDITS = {
    "ged0065": ROOT / "public/figures/ged0065/CREDITS.md",
    "cs0081": ROOT / "public/figures/cs0081/CREDITS.md",
}


def download(url: str, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "ReviewersFigurePicker/1.0 (local install)"},
    )
    with urllib.request.urlopen(req, timeout=60) as src, dest.open("wb") as out:
        out.write(src.read())


def pixels(path: Path) -> tuple[int, int]:
    out = subprocess.check_output(["sips", "-g", "pixelWidth", "-g", "pixelHeight", str(path)], text=True)
    width = height = 0
    for line in out.splitlines():
        if "pixelWidth" in line:
            width = int(line.split()[-1])
        if "pixelHeight" in line:
            height = int(line.split()[-1])
    if not width or not height:
        raise RuntimeError(f"could not read pixels for {path}")
    return width, height


def patch_photo(figure_id: str, width: int, height: int) -> None:
    text = PHOTO.read_text()
    pattern = rf'(  "{figure_id}": \{{\n    src: "[^"]+",\n    width: )\d+(,\n    height: )\d+(\n  \}})'
    alt = rf"(  {figure_id}: {{\n    src: \"[^\"]+\",\n    width: )\d+(,\n    height: )\d+(\n  }})"
    new, n = re.subn(pattern, rf"\g<1>{width}\g<2>{height}\g<3>", text, count=1)
    if n != 1:
        new, n = re.subn(alt, rf"\g<1>{width}\g<2>{height}\g<3>", text, count=1)
    if n != 1:
        raise RuntimeError(f"could not patch Photo.tsx for {figure_id}")
    PHOTO.write_text(new)


def append_credit(course: str, dest_file: str, pick: dict, width: int, height: int) -> None:
    path = CREDITS[course]
    block = (
        f"\n## {dest_file}\n\n"
        f"- Title: {pick['title']}\n"
        f"- Source: {pick['source']}\n"
        f"- Why: {pick['why']}\n"
        f"- {width:,} × {height:,}\n"
    )
    text = path.read_text()
    heading = f"## {dest_file}"
    if heading in text:
        start = text.index(heading)
        rest = text[start + len(heading) :]
        nxt = rest.find("\n## ")
        end = start + len(heading) + (nxt if nxt != -1 else len(rest))
        text = text[:start] + block.lstrip("\n") + text[end:]
        if not text.endswith("\n"):
            text += "\n"
        path.write_text(text)
        return
    path.write_text(text.rstrip() + "\n" + block)


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit("usage: python3 tmp/install-figure-picks.py tmp/figure-picks.json")
    picks = json.loads(Path(sys.argv[1]).read_text())
    if len(picks) != 14:
        sys.exit(f"need 14 figures with at least one pick, got {len(picks)}")
    for figure_id, entry in picks.items():
        chosen = entry.get("picks") or [entry]
        if not chosen:
            sys.exit(f"{figure_id} has no picks")
        for index, pick in enumerate(chosen):
            dest_file = entry["destFile"] if index == 0 else (
                Path(entry["destFile"]).stem + f"-{index + 1}" + Path(entry["destFile"]).suffix
            )
            dest = ROOT / "public" / "figures" / entry["course"] / dest_file
            print(f"download {figure_id}[{index + 1}] ← {pick['image']}")
            download(pick["image"], dest)
            width, height = pixels(dest)
            if index == 0:
                patch_photo(figure_id, width, height)
            append_credit(entry["course"], dest_file, pick, width, height)
            print(f"  wrote {dest} ({width}×{height})")


if __name__ == "__main__":
    main()
