import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NotePager } from "@/components/article/NotePager";
import { Prose } from "@/components/article/Prose";
import { AtmosphereHero } from "@/components/hero/AtmosphereHero";
import {
  formatUpdated,
  getAdjacentArticles,
  getAllArticles,
  getArticle,
  getSubjectBySlug,
} from "@/lib/content";
import { renderArticle } from "@/lib/mdx";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllArticles().map((article) => ({
    subject: article.subjectSlug,
    slug: article.slug,
  }));
}

type ArticlePageProps = {
  params: Promise<{ subject: string; slug: string }>;
};

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { subject: subjectSlug, slug } = await params;
  const article = getArticle(subjectSlug, slug);

  if (!article) {
    return { title: "Note" };
  }

  return {
    title: article.title,
    description: article.dek,
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { subject: subjectSlug, slug } = await params;
  const subject = getSubjectBySlug(subjectSlug);
  const article = getArticle(subjectSlug, slug);

  if (!subject || !article) {
    notFound();
  }

  const content = await renderArticle(article.body);
  const adjacent = getAdjacentArticles(article);
  const kicker = `${subject.code}  ·  ${formatUpdated(article.updated)}`;

  return (
    <main className="flex-1 pb-24">
      <AtmosphereHero
        variant="title"
        atmosphere={subject.atmosphere}
        kicker={kicker}
        title={article.title}
        dek={article.dek}
      />
      <article className="overflow-x-clip px-5 pt-14 sm:px-8">
        <Prose>{content}</Prose>
        {article.sources.length > 0 ? (
          <p className="mx-auto mt-12 max-w-measure text-caption text-pretty text-ink-faint">
            Drawn from{" "}
            {article.sources
              .map((source) =>
                source.pages ? `${source.file}, ${source.pages}` : source.file,
              )
              .join("; ")}
            .
          </p>
        ) : null}
        <NotePager previous={adjacent.previous} next={adjacent.next} />
      </article>
    </main>
  );
}
