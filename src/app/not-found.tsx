import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-5 py-24 sm:px-8">
      <p className="text-label font-medium tracking-label text-ink-muted uppercase whitespace-nowrap">
        404
      </p>
      <h1 className="mt-4 font-serif text-display font-semibold tracking-heading text-balance">
        This page is not here.
      </h1>
      <p className="mt-4 text-lead text-pretty text-ink-muted">
        The note or subject may not have been written yet.
      </p>
      <p className="mt-8">
        <Link
          href="/"
          className="underline decoration-rule hover:decoration-ink"
        >
          Back to subjects
        </Link>
      </p>
    </main>
  );
}
