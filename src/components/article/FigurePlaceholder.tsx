type FigureKind = "diagram" | "photograph" | "map";

type FigurePlaceholderProps = {
  title: string;
  shows: string;
  caption?: string;
  kind?: FigureKind;
  wide?: boolean;
};

const KIND_LABEL: Record<FigureKind, string> = {
  diagram: "Diagram",
  photograph: "Photograph",
  map: "Map",
};

export function FigurePlaceholder({
  title,
  shows,
  caption,
  kind = "diagram",
  wide,
}: FigurePlaceholderProps) {
  return (
    <figure className={wide ? "wide" : undefined}>
      <div className="figure-placeholder">
        <p className="figure-placeholder-kicker">
          {KIND_LABEL[kind]} to be drawn
        </p>
        <p className="figure-placeholder-title">{title}</p>
        <p className="figure-placeholder-shows">{shows}</p>
      </div>
      {caption ? <figcaption className="figure-caption">{caption}</figcaption> : null}
    </figure>
  );
}
