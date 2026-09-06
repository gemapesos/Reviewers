import "server-only";

import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import {
  getSubjectByCode,
  getSubjectBySlug,
  subjects,
  type Subject,
} from "@content/subjects";
import { articleFrontmatterSchema, type ArticleFrontmatter } from "@/lib/schema";

const ARTICLES_DIR = path.join(process.cwd(), "content/articles");

export type Article = ArticleFrontmatter & {
  slug: string;
  subjectSlug: string;
  href: string;
  body: string;
};

function parseArticleFile(filepath: string): Article {
  const raw = fs.readFileSync(filepath, "utf8");
  const { data, content } = matter(raw);
  const frontmatter = articleFrontmatterSchema.parse(data);
  const subject = getSubjectByCode(frontmatter.subject);

  if (!subject) {
    throw new Error(`Unknown subject in ${filepath}: ${frontmatter.subject}`);
  }

  const slug = path.basename(filepath, path.extname(filepath));

  return {
    ...frontmatter,
    slug,
    subjectSlug: subject.slug,
    href: `/${subject.slug}/${slug}`,
    body: content,
  };
}

function listArticleFiles(): string[] {
  if (!fs.existsSync(ARTICLES_DIR)) {
    return [];
  }

  return fs
    .readdirSync(ARTICLES_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap((dir) => {
      const folder = path.join(ARTICLES_DIR, dir.name);
      return fs
        .readdirSync(folder)
        .filter((name) => name.endsWith(".mdx"))
        .map((name) => path.join(folder, name));
    });
}

export function getAllArticles(): Article[] {
  return listArticleFiles()
    .map(parseArticleFile)
    .sort((a, b) => {
      if (a.status !== b.status) {
        const rank = { ready: 0, notes: 1, draft: 2 };
        return rank[a.status] - rank[b.status];
      }
      const orderA = a.order ?? Number.POSITIVE_INFINITY;
      const orderB = b.order ?? Number.POSITIVE_INFINITY;
      if (orderA !== orderB) {
        return orderA - orderB;
      }
      return a.title.localeCompare(b.title);
    });
}

export function getArticlesForSubject(subject: Subject): Article[] {
  return getAllArticles().filter((article) => article.subject === subject.code);
}

export function getArticle(
  subjectSlug: string,
  slug: string,
): Article | undefined {
  return getAllArticles().find(
    (article) => article.subjectSlug === subjectSlug && article.slug === slug,
  );
}

export function getAdjacentArticles(article: Article): {
  previous?: Article;
  next?: Article;
} {
  const subject = getSubjectByCode(article.subject);

  if (!subject) {
    return {};
  }

  const notes = getArticlesForSubject(subject);
  const index = notes.findIndex(
    (note) =>
      note.subjectSlug === article.subjectSlug && note.slug === article.slug,
  );

  if (index === -1) {
    return {};
  }

  return {
    previous: notes[index - 1],
    next: notes[index + 1],
  };
}

export function getSubjectOrThrow(slug: string): Subject {
  const subject = getSubjectBySlug(slug);
  if (!subject) {
    throw new Error(`Unknown subject slug: ${slug}`);
  }
  return subject;
}

export function formatUpdated(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function statusLabel(status: Article["status"]): string {
  if (status === "ready") return "Ready";
  if (status === "notes") return "Notes";
  return "Draft";
}

export { subjects, getSubjectBySlug };
