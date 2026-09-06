import Link from "next/link";
import type { Subject } from "@content/subjects";
import type { Article } from "@/lib/content";

type SubjectIndexProps = {
  rows: Array<{
    subject: Subject;
    notes: Article[];
  }>;
};

export function SubjectIndex({ rows }: SubjectIndexProps) {
  return (
    <ol className="divide-y divide-rule">
      {rows.map(({ subject, notes }) => {
        const published = notes.filter((note) => note.status !== "draft");
        const drafts = notes.filter((note) => note.status === "draft");
        const countLabel =
          notes.length === 0
            ? "No notes yet"
            : published.length === 0
              ? `${drafts.length} ${drafts.length === 1 ? "draft" : "drafts"}`
              : `${notes.length} ${notes.length === 1 ? "note" : "notes"}`;

        return (
          <li key={subject.code}>
            <Link
              href={`/${subject.slug}`}
              className="group grid gap-3 py-10 sm:grid-cols-[7.5rem_minmax(0,1fr)] sm:gap-10"
            >
              <div className="text-label font-medium tracking-label text-ink-muted uppercase">
                <p className="whitespace-nowrap">{subject.code}</p>
                <p className="mt-2 whitespace-nowrap">
                  {published.length > 0 ? "In progress" : "Awaiting notes"}
                </p>
              </div>
              <div>
                <h2 className="font-serif text-title font-semibold tracking-heading text-ink text-balance group-hover:underline group-hover:decoration-rule">
                  {subject.title}
                </h2>
                <p className="mt-3 max-w-xl text-lead text-pretty text-ink-muted">
                  {subject.dek}
                </p>
                <p className="mt-4 text-ui text-ink-faint">{countLabel}</p>
              </div>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
