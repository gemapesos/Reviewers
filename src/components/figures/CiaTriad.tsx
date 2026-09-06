export function CiaTriad() {
  return (
    <svg
      viewBox="0 0 560 360"
      role="img"
      aria-labelledby="cia-triad-title"
      className="h-auto w-full"
    >
      <title id="cia-triad-title">
        The CIA triad: confidentiality, integrity, and availability
      </title>
      <rect width="560" height="360" fill="#ebe6db" />
      <polygon
        points="280,58 460,290 100,290"
        fill="none"
        stroke="#1a1814"
        strokeWidth="1.25"
      />
      <circle cx="280" cy="58" r="5.5" fill="#1a1814" />
      <circle cx="460" cy="290" r="5.5" fill="#1a1814" />
      <circle cx="100" cy="290" r="5.5" fill="#1a1814" />
      <text
        x="280"
        y="36"
        textAnchor="middle"
        fill="#1a1814"
        fontFamily="var(--font-serif), Georgia, serif"
        fontSize="20"
      >
        Confidentiality
      </text>
      <text
        x="92"
        y="328"
        textAnchor="middle"
        fill="#1a1814"
        fontFamily="var(--font-serif), Georgia, serif"
        fontSize="20"
      >
        Integrity
      </text>
      <text
        x="468"
        y="328"
        textAnchor="middle"
        fill="#1a1814"
        fontFamily="var(--font-serif), Georgia, serif"
        fontSize="20"
      >
        Availability
      </text>
      <text
        x="280"
        y="198"
        textAnchor="middle"
        fill="#6a645a"
        fontFamily="var(--font-sans), system-ui, sans-serif"
        fontSize="13"
        letterSpacing="0.05em"
      >
        CIA TRIAD
      </text>
    </svg>
  );
}
