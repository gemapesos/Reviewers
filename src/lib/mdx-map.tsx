import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import { Children, type ReactNode } from "react";
import { Callout } from "@/components/article/Callout";
import { DataTable } from "@/components/article/DataTable";
import { Figure } from "@/components/article/Figure";
import { FigurePlaceholder } from "@/components/article/FigurePlaceholder";
import { FigurePair, Photo } from "@/components/article/Photo";
import { Footnotes } from "@/components/article/Footnotes";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function headingText(children: ReactNode): string {
  return Children.toArray(children)
    .map((child) => (typeof child === "string" ? child : ""))
    .join("");
}

export const mdxComponents = {
  Callout,
  DataTable,
  FigurePair,
  FigurePlaceholder,
  Photo,
  Figure,
  Footnotes,
  h2: ({ children, ...props }) => {
    const id = slugify(headingText(children));
    return (
      <h2 id={id} {...props}>
        {children}
      </h2>
    );
  },
  a: ({ href, children, ...props }) => {
    if (href?.startsWith("/")) {
      return <Link href={href}>{children}</Link>;
    }

    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  },
} satisfies MDXComponents;
