import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AtmosphereHero } from "@/components/hero/AtmosphereHero";
import { DottedOutline } from "@/components/subject/DottedOutline";
import {
  getArticlesForSubject,
  getSubjectBySlug,
  subjects,
} from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return subjects.map((subject) => ({ subject: subject.slug }));
}

type SubjectPageProps = {
  params: Promise<{ subject: string }>;
};

export async function generateMetadata({
  params,
}: SubjectPageProps): Promise<Metadata> {
  const { subject: slug } = await params;
  const subject = getSubjectBySlug(slug);

  if (!subject) {
    return { title: "Subject" };
  }

  return {
    title: `${subject.code} · ${subject.title}`,
    description: subject.dek,
  };
}

export default async function SubjectPage({ params }: SubjectPageProps) {
  const { subject: slug } = await params;
  const subject = getSubjectBySlug(slug);

  if (!subject) {
    notFound();
  }

  const notes = getArticlesForSubject(subject);
  const items = notes.map((note, index) => ({
    index: String(index + 1).padStart(2, "0"),
    title: note.title,
    href: note.href,
    status: note.status,
  }));

  return (
    <main className="flex-1">
      <AtmosphereHero
        variant="hub"
        atmosphere={subject.atmosphere}
        kicker={subject.code}
        title={subject.title}
        dek={subject.dek}
      >
        <DottedOutline items={items} />
      </AtmosphereHero>
    </main>
  );
}
