"use client";

import type { AtmosphereId } from "@content/subjects";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { BagumbayanDawnHero } from "@/components/hero/bagumbayan-dawn/BagumbayanDawnHero";
import { BlueLightHero } from "@/components/hero/blue-light/BlueLightHero";
import { DuskMastsHero } from "@/components/hero/dusk-masts/DuskMastsHero";
import { InkEavesHero } from "@/components/hero/ink-eaves/InkEavesHero";
import { SkyBranchesHero } from "@/components/hero/sky-branches/SkyBranchesHero";
import type { ShelterRects, Vec4 } from "@/components/hero/shared/types";

export type { AtmosphereId };

type AtmosphereHeroProps = {
  title: string;
  kicker?: string;
  dek?: string;
  variant?: "hub" | "title";
  atmosphere?: AtmosphereId;
  children?: ReactNode;
};

const WEBGL_ATMOSPHERES = new Set<AtmosphereId>([
  "sky-branches",
  "dusk-masts",
  "bagumbayan-dawn",
  "ink-eaves",
  "blue-light",
]);
const EMPTY_SHELTER: Vec4 = [0, 0, 0, 0];
const EMPTY_SHELTERS: ShelterRects = [EMPTY_SHELTER, EMPTY_SHELTER, EMPTY_SHELTER];

function measureShelter(
  host: HTMLElement,
  el: HTMLElement | null,
  padX: number,
  padY: number,
): Vec4 {
  if (!el || !host.clientWidth || !host.clientHeight) return EMPTY_SHELTER;
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== host) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent instanceof HTMLElement ? node.offsetParent : null;
  }
  return [
    (x - padX) / host.clientWidth,
    (y - padY) / host.clientHeight,
    (x + el.offsetWidth + padX) / host.clientWidth,
    (y + el.offsetHeight + padY) / host.clientHeight,
  ];
}

export function AtmosphereHero({
  title,
  kicker,
  dek,
  variant = "hub",
  atmosphere = "placeholder",
  children,
}: AtmosphereHeroProps) {
  const rootRef = useRef<HTMLElement>(null);
  const kickerRef = useRef<HTMLParagraphElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const childrenRef = useRef<HTMLDivElement>(null);
  const [shelters, setShelters] = useState<ShelterRects>(EMPTY_SHELTERS);
  const fx = WEBGL_ATMOSPHERES.has(atmosphere);
  const tall = variant === "hub";

  useEffect(() => {
    const root = rootRef.current;
    if (!root || fx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;

    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let frame = 0;

    const onMove = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      target.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      target.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    const tick = () => {
      current.x += (target.x - current.x) * 0.055;
      current.y += (target.y - current.y) * 0.055;
      root.style.setProperty("--px", current.x.toFixed(4));
      root.style.setProperty("--py", current.y.toFixed(4));
      frame = window.requestAnimationFrame(tick);
    };

    root.addEventListener("pointermove", onMove);
    frame = window.requestAnimationFrame(tick);

    return () => {
      root.removeEventListener("pointermove", onMove);
      window.cancelAnimationFrame(frame);
    };
  }, [fx]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !fx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) {
      root.setAttribute("data-fx-ready", "");
      return;
    }

    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled) root.setAttribute("data-fx-ready", "");
    });

    const onEnd = (event: AnimationEvent) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      target.style.animation = "none";
      target.style.filter = "none";
      target.style.opacity = "1";
    };
    root.addEventListener("animationend", onEnd, true);

    return () => {
      cancelled = true;
      root.removeEventListener("animationend", onEnd, true);
    };
  }, [fx]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !fx) return;

    const update = () => {
      setShelters([
        measureShelter(root, titleRef.current, 32, 18),
        measureShelter(root, childrenRef.current, 40, 22),
        measureShelter(root, kickerRef.current, 56, 30),
      ]);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(root);
    document.fonts.ready.then(update);

    return () => observer.disconnect();
  }, [fx, title, kicker, dek, children]);

  const heightClass = fx
    ? tall
      ? "h-[calc(100svh-var(--header-h))] min-h-[640px]"
      : "min-h-[46vh]"
    : tall
      ? "min-h-[88vh]"
      : "min-h-[46vh]";

  return (
    <section
      ref={rootRef}
      data-atmosphere={atmosphere}
      className={`relative isolate overflow-hidden text-hero-ink ${heightClass} ${
        fx ? "sky-hero" : ""
      }`}
      style={{ "--px": "0", "--py": "0" } as CSSProperties}
    >
      {atmosphere === "sky-branches" ? (
        <SkyBranchesHero shelters={shelters} />
      ) : atmosphere === "dusk-masts" ? (
        <DuskMastsHero shelters={shelters} />
      ) : atmosphere === "bagumbayan-dawn" ? (
        <BagumbayanDawnHero shelters={shelters} />
      ) : atmosphere === "ink-eaves" ? (
        <InkEavesHero shelters={shelters} />
      ) : atmosphere === "blue-light" ? (
        <BlueLightHero shelters={shelters} />
      ) : (
        <PlaceholderSky />
      )}
      <div
        className={`relative z-10 mx-auto flex max-w-3xl flex-col items-center px-6 text-center ${
          tall
            ? fx
              ? "min-h-[inherit] justify-center py-24"
              : "min-h-[88vh] justify-center py-24"
            : "min-h-[46vh] justify-end pb-14 pt-20"
        }`}
      >
        {kicker ? (
          <p
            ref={kickerRef}
            className={`sky-hero-copy mb-6 text-label font-medium tracking-label text-white/80 uppercase ${
              fx ? "fx-el-in" : ""
            }`}
            style={fx ? ({ "--fx-order": 0 } as CSSProperties) : undefined}
          >
            {kicker}
          </p>
        ) : null}
        <h1
          ref={titleRef}
          className={`font-serif font-semibold tracking-heading text-balance ${
            tall ? "text-display sm:text-display-lg" : "text-display sm:text-display-md"
          } ${fx ? "fx-title-in" : ""}`}
          style={fx ? ({ "--fx-order": 1 } as CSSProperties) : undefined}
        >
          {title}
        </h1>
        {dek ? (
          <p
            className={`sky-hero-copy mt-5 max-w-xl text-body text-pretty text-white/85 sm:text-lead ${
              fx ? "fx-el-in" : ""
            }`}
            style={fx ? ({ "--fx-order": 2 } as CSSProperties) : undefined}
          >
            {dek}
          </p>
        ) : null}
        {children ? (
          <div
            ref={childrenRef}
            className={`mt-14 w-full max-w-xl ${fx ? "sky-hero-index" : ""}`}
          >
            {children}
          </div>
        ) : null}
      </div>
      {variant === "title" ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-b from-transparent to-paper" />
      ) : null}
    </section>
  );
}

function PlaceholderSky() {
  return (
    <div className="absolute inset-0" aria-hidden="true">
      <div className="absolute inset-0 bg-linear-to-b from-sky-top via-sky-mid to-sky-horizon" />
      <div
        className="absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(ellipse 80% 55% at 50% 115%, rgba(243,239,230,0.55), transparent 60%)",
          transform: "translate3d(calc(var(--px) * 6px), calc(var(--py) * 4px), 0)",
        }}
      />
      <div
        className="atmosphere-drift absolute top-[12%] right-[18%] h-24 w-24 rounded-full bg-white/25 blur-[2px]"
        style={{
          transform: "translate3d(calc(var(--px) * 10px), calc(var(--py) * 8px), 0)",
          boxShadow: "0 0 80px 30px rgba(255,255,255,0.18)",
        }}
      />
      <Cloud
        className="atmosphere-drift-slow left-[-8%] top-[18%] w-[46%]"
        depth={8}
      />
      <Cloud
        className="atmosphere-drift left-[42%] top-[28%] w-[38%] opacity-80"
        depth={14}
      />
      <Cloud
        className="atmosphere-drift-slow left-[8%] top-[48%] w-[52%] opacity-70"
        depth={20}
      />
      <Cloud
        className="atmosphere-drift right-[-10%] top-[58%] w-[40%] opacity-60"
        depth={26}
      />
    </div>
  );
}

function Cloud({
  className,
  depth,
}: {
  className: string;
  depth: number;
}) {
  return (
    <svg
      className={`absolute h-auto text-white/55 ${className}`}
      viewBox="0 0 400 120"
      fill="currentColor"
      style={{
        transform: `translate3d(calc(var(--px) * ${depth}px), calc(var(--py) * ${depth * 0.65}px), 0)`,
      }}
    >
      <ellipse cx="80" cy="78" rx="80" ry="28" />
      <ellipse cx="150" cy="58" rx="70" ry="34" />
      <ellipse cx="230" cy="72" rx="90" ry="32" />
      <ellipse cx="310" cy="80" rx="70" ry="24" />
    </svg>
  );
}
