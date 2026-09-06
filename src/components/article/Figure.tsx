import type { ReactNode } from "react";

type FigureProps = {
  children: ReactNode;
  caption?: string;
  wide?: boolean;
};

export function Figure({ children, caption, wide }: FigureProps) {
  return (
    <figure className={wide ? "wide" : undefined}>
      <div className="overflow-hidden bg-paper-deep">{children}</div>
      {caption ? <figcaption className="figure-caption">{caption}</figcaption> : null}
    </figure>
  );
}
