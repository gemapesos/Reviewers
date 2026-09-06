"use client";

import { useEffect, type RefObject } from "react";

const THRESHOLD = 12;

function setHidden(header: HTMLElement, hidden: boolean) {
  if (hidden) {
    header.dataset.hidden = "";
  } else {
    delete header.dataset.hidden;
  }
}

export function useHideOnScroll(
  headerRef: RefObject<HTMLElement | null>,
  pathname: string,
) {
  useEffect(() => {
    const header = headerRef.current;

    if (!header) {
      return;
    }

    let lastY = Math.max(0, window.scrollY);
    let frame = 0;
    let ticking = false;

    setHidden(header, false);

    const update = () => {
      ticking = false;
      const y = Math.max(0, window.scrollY);
      const delta = y - lastY;

      if (y < header.offsetHeight) {
        setHidden(header, false);
        lastY = y;
        return;
      }

      if (Math.abs(delta) < THRESHOLD) {
        return;
      }

      setHidden(header, delta > 0);
      lastY = y;
    };

    const onScroll = () => {
      if (ticking) {
        return;
      }

      ticking = true;
      frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [headerRef, pathname]);
}
