import { SubjectIndex } from "@/components/home/SubjectIndex";
import { getArticlesForSubject, subjects } from "@/lib/content";

export default function HomePage() {
  const rows = subjects.map((subject) => ({
    subject,
    notes: getArticlesForSubject(subject),
  }));

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-5 pb-24 pt-16 sm:px-8">
      <p className="text-label font-medium tracking-label text-ink-muted uppercase whitespace-nowrap">
        Subjects
      </p>
      <h1 className="mt-4 max-w-2xl font-serif text-display font-semibold tracking-heading text-balance sm:text-display-md">
        Course notes, cleaned for reading.
      </h1>
      <p className="mt-5 max-w-xl text-lead text-pretty text-ink-muted">
        Six subjects. The text stays close to the lecture PDFs. Typos, grammar,
        and unclear sentences are fixed. Figures are generated for this site.
      </p>
      <div className="mt-14">
        <SubjectIndex rows={rows} />
      </div>
    </main>
  );
}
