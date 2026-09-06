import Link from "next/link";
import type { Article } from "@/lib/content";

type NotePagerProps = {
  previous?: Article;
  next?: Article;
};

function PagerLink({
  article,
  direction,
}: {
  article: Article;
  direction: "previous" | "next";
}) {
  const label = direction === "previous" ? "Previous" : "Next";
  const align =
    direction === "next" ? "text-start sm:text-end sm:col-start-2" : "";

  return (
    <Link
      href={article.href}
      rel={direction === "previous" ? "prev" : "next"}
      aria-label={`${label}: ${article.title}`}
      className={`group block min-w-0 ${align}`}
    >
      <span className="text-label font-medium tracking-label text-ink-muted uppercase">
        {label}
      </span>
      <span className="mt-2 block font-serif text-lead tracking-heading text-pretty text-ink group-hover:underline group-hover:decoration-rule">
        {article.title}
      </span>
    </Link>
  );
}

export function NotePager({ previous, next }: NotePagerProps) {
  if (!previous && !next) {
    return null;
  }

  return (
    <nav
      aria-label="Adjacent notes"
      className="mx-auto mt-16 grid max-w-measure gap-8 border-t border-rule pt-10 sm:grid-cols-2"
    >
      {previous ? (
        <PagerLink article={previous} direction="previous" />
      ) : null}
      {next ? <PagerLink article={next} direction="next" /> : null}
    </nav>
  );
}
