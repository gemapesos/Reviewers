import type { ReactNode } from "react";

type ProseProps = {
  children: ReactNode;
};

export function Prose({ children }: ProseProps) {
  return <div className="prose mx-auto w-full max-w-measure">{children}</div>;
}
