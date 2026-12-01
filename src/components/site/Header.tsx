"use client";

import { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { subjects } from "@content/subjects";
import { useHideOnScroll } from "@/components/site/useHideOnScroll";

export function Header() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);

  useHideOnScroll(headerRef, pathname);

  const onReview = pathname === "/ged0047/review";
  const onForeign =
    pathname === "/ged0047" || pathname.startsWith("/ged0047/");

  if (onReview) {
    return (
      <header
        ref={headerRef}
        className="sticky top-0 z-40 border-b border-rule/70 bg-paper/90 backdrop-blur-sm translate-y-0 transition-[translate] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none data-[hidden]:not-focus-within:-translate-y-full data-[hidden]:not-focus-within:pointer-events-none"
      >
        <div className="mx-auto flex w-full max-w-6xl items-baseline px-5 py-3.5 sm:px-8">
          <Link
            href="/ged0047"
            className="font-serif text-lead tracking-heading text-ink"
          >
            Review
          </Link>
        </div>
      </header>
    );
  }

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-rule/70 bg-paper/90 backdrop-blur-sm translate-y-0 transition-[translate] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none data-[hidden]:not-focus-within:-translate-y-full data-[hidden]:not-focus-within:pointer-events-none"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-baseline justify-between gap-x-8 gap-y-3 px-5 py-3.5 sm:px-8">
        <Link
          href="/"
          className="font-serif text-lead tracking-heading text-ink"
        >
          Reviewers
        </Link>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <nav aria-label="Subjects" className="flex flex-wrap gap-x-4 gap-y-2">
            {subjects.map((subject) => {
              const href = `/${subject.slug}`;
              const active =
                pathname === href || pathname.startsWith(`${href}/`);

              return (
                <Link
                  key={subject.code}
                  href={href}
                  className={`text-label font-medium tracking-label uppercase whitespace-nowrap ${
                    active ? "text-ink" : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {subject.code}
                </Link>
              );
            })}
          </nav>
          {onForeign ? (
            <Link
              href="/ged0047/review"
              aria-label="Review"
              className="text-ink-muted hover:text-ink"
            >
              <svg
                width="18"
                height="14"
                viewBox="0 0 18 14"
                aria-hidden="true"
                fill="none"
              >
                <rect
                  x="0.75"
                  y="0.75"
                  width="16.5"
                  height="12.5"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="1.25"
                />
              </svg>
            </Link>
          ) : null}
        </div>
      </div>
    </header>
  );
}
