"use client";

import { useEffect } from "react";
import {
  isCoarsePointer,
  snapSelectionToWords,
} from "@/lib/snapWordSelection";

export function SnapWordSelection() {
  useEffect(() => {
    if (isCoarsePointer()) {
      return;
    }

    let pointerDown = false;
    let applying = false;

    const snapIfIdle = () => {
      if (pointerDown || applying) {
        return;
      }

      const selection = window.getSelection();

      if (!selection) {
        return;
      }

      applying = true;
      snapSelectionToWords(selection);
      applying = false;
    };

    const onPointerDown = () => {
      pointerDown = true;
    };

    const onPointerUp = () => {
      pointerDown = false;
      snapIfIdle();
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("pointerup", onPointerUp);
    document.addEventListener("pointercancel", onPointerUp);
    document.addEventListener("selectionchange", snapIfIdle);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("pointercancel", onPointerUp);
      document.removeEventListener("selectionchange", snapIfIdle);
    };
  }, []);

  return null;
}
