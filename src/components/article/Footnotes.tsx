import type { ReactNode } from "react";

type FootnotesProps = {
  children: ReactNode;
};

export function Footnotes({ children }: FootnotesProps) {
  return (
    <section className="footnotes">
      <h2>Footnotes</h2>
      {children}
    </section>
  );
}
