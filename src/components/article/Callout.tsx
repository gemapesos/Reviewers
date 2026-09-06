import type { ReactNode } from "react";

type CalloutProps = {
  title?: string;
  children: ReactNode;
};

export function Callout({ title, children }: CalloutProps) {
  return (
    <aside className="callout">
      {title ? <p className="callout-title">{title}</p> : null}
      {children}
    </aside>
  );
}
