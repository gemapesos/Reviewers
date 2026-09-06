const EDITABLE_SELECTOR =
  "input, textarea, select, [contenteditable=''], [contenteditable='true']";

let segmenterLang = "";
let segmenter: Intl.Segmenter | null = null;

function getSegmenter(): Intl.Segmenter | null {
  if (typeof Intl === "undefined" || typeof Intl.Segmenter !== "function") {
    return null;
  }

  const lang = document.documentElement.lang || "en";

  if (segmenter && segmenterLang === lang) {
    return segmenter;
  }

  segmenterLang = lang;
  segmenter = new Intl.Segmenter(lang, { granularity: "word" });
  return segmenter;
}

function isEditableTarget(node: Node | null): boolean {
  const element = node instanceof Element ? node : node?.parentElement;
  return Boolean(element?.closest(EDITABLE_SELECTOR));
}

function wordSegmentAt(
  text: string,
  offset: number,
  edge: "start" | "end",
  words: Intl.Segmenter,
): Intl.SegmentData | null {
  for (const part of words.segment(text)) {
    const from = part.index;
    const to = from + part.segment.length;
    const inside =
      edge === "start" ? offset >= from && offset < to : offset > from && offset <= to;

    if (inside) {
      return part;
    }
  }

  return null;
}

function expandPoint(
  range: Range,
  edge: "start" | "end",
  words: Intl.Segmenter,
): boolean {
  const node = edge === "start" ? range.startContainer : range.endContainer;
  const offset = edge === "start" ? range.startOffset : range.endOffset;

  if (node.nodeType !== Node.TEXT_NODE) {
    return false;
  }

  const text = node.textContent ?? "";

  if (edge === "start" && offset >= text.length) {
    return false;
  }

  if (edge === "end" && offset === 0) {
    return false;
  }

  const part = wordSegmentAt(text, offset, edge, words);

  if (!part?.isWordLike) {
    return false;
  }

  const from = part.index;
  const to = from + part.segment.length;

  if (edge === "start") {
    if (offset === from) {
      return false;
    }

    range.setStart(node, from);
    return true;
  }

  if (offset === to) {
    return false;
  }

  range.setEnd(node, to);
  return true;
}

export function isCoarsePointer(): boolean {
  return window.matchMedia("(pointer: coarse)").matches;
}

export function expandRangeToWords(range: Range): boolean {
  const words = getSegmenter();

  if (!words || range.collapsed) {
    return false;
  }

  if (isEditableTarget(range.commonAncestorContainer)) {
    return false;
  }

  const startMoved = expandPoint(range, "start", words);
  const endMoved = expandPoint(range, "end", words);
  return startMoved || endMoved;
}

export function snapSelectionToWords(selection: Selection): boolean {
  if (selection.rangeCount === 0 || selection.isCollapsed) {
    return false;
  }

  const current = selection.getRangeAt(0);
  const next = current.cloneRange();

  if (!expandRangeToWords(next)) {
    return false;
  }

  selection.removeAllRanges();
  selection.addRange(next);
  return true;
}
