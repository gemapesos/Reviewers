"use client";

import { usePathname } from "next/navigation";

export function Footer() {
  const pathname = usePathname();
  if (pathname === "/ged0047/review") return null;

  return (
    <footer className="mt-auto border-t border-rule/70">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-baseline justify-between gap-3 px-5 py-8 text-ui text-ink-muted sm:px-8">
        <p>Reviewers</p>
        <p>Study notes cleaned from lecture PDFs.</p>
      </div>
    </footer>
  );
}
