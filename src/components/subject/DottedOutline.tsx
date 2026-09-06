import Link from "next/link";
import type { CSSProperties } from "react";
import type { ArticleStatus } from "@/lib/schema";

export type OutlineItem = {
  index: string;
  title: string;
  href: string;
  status?: ArticleStatus;
};

type DottedOutlineProps = {
  items: OutlineItem[];
  tone?: "hero" | "paper";
};

export function DottedOutline({ items, tone = "hero" }: DottedOutlineProps) {
  if (items.length === 0) {
    return (
      <p
        className={
          tone === "hero"
            ? "text-ui text-pretty text-white/70"
            : "text-ui text-pretty text-ink-muted"
        }
      >
        Notes will appear here as lecture PDFs are edited into MDX.
      </p>
    );
  }

  const color = tone === "hero" ? "text-white" : "text-ink";
  const muted = tone === "hero" ? "text-white/65" : "text-ink-muted";

  return (
    <nav aria-label="Notes" className={`w-full ${color}`}>
      <ol className="space-y-4">
        {items.map((item, row) => (
          <li
            key={item.href}
            className="sky-hero-row"
            style={{ "--fx-row": row } as CSSProperties}
          >
            <Link
              href={item.href}
              className="group flex items-baseline gap-3 text-left"
            >
              <span
                className={`w-10 shrink-0 text-caption tabular-nums tracking-wide ${muted}`}
              >
                [{item.index}]
              </span>
              <span
                className={`min-w-4 flex-1 border-b border-dotted ${
                  tone === "hero" ? "border-white/45" : "border-ink/30"
                } translate-y-[-0.35em]`}
              />
              <span className="max-w-[60%] text-right text-lead leading-[1.4] text-pretty group-hover:underline group-hover:decoration-current">
                {item.title}
                {item.status && item.status !== "ready" ? (
                  <span
                    className={`ml-2 text-label font-medium tracking-label uppercase whitespace-nowrap ${muted}`}
                  >
                    {item.status}
                  </span>
                ) : null}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
