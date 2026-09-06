import { ArrowMarker, Canvas, INK, Kicker, Label, PAPER } from "./primitives";

const ARROW = "url(#arrow-pollination)";

/** A cup-shaped flower seen from the side, stamens and pistil rising from the centre. */
function Flower({
  x,
  pollenOnStigma = false,
}: {
  x: number;
  pollenOnStigma?: boolean;
}) {
  return (
    <g>
      <path d={`M${x} 370 V252`} fill="none" stroke={INK} strokeWidth="2.25" />
      <g fill="none" stroke={INK} strokeWidth="1.25">
        <path
          d={`M${x} 330 Q${x - 30} 318 ${x - 44} 334 Q${x - 24} 340 ${x} 330 Z`}
        />
        <path
          d={`M${x} 302 Q${x + 30} 290 ${x + 44} 306 Q${x + 24} 312 ${x} 302 Z`}
        />
        <path
          d={`M${x - 44} 176 C${x - 48} 222 ${x - 30} 250 ${x} 252 C${x + 30} 250 ${x + 48} 222 ${x + 44} 176`}
        />
        <path d={`M${x - 44} 176 C${x - 50} 168 ${x - 50} 160 ${x - 42} 154`} />
        <path d={`M${x + 44} 176 C${x + 50} 168 ${x + 50} 160 ${x + 42} 154`} />
        <path
          d={`M${x - 14} 250 C${x - 22} 226 ${x - 24} 202 ${x - 20} 180`}
          strokeWidth="1"
        />
        <path
          d={`M${x + 14} 250 C${x + 22} 226 ${x + 24} 202 ${x + 20} 180`}
          strokeWidth="1"
        />
        <path d={`M${x} 250 C${x - 4} 230 ${x - 12} 214 ${x - 16} 200`} />
        <path d={`M${x} 250 C${x + 4} 230 ${x + 12} 214 ${x + 16} 200`} />
        <path d={`M${x} 250 V176`} />
      </g>
      <g fill={INK}>
        <ellipse cx={x - 17} cy={194} rx="3.5" ry="6" />
        <ellipse cx={x + 17} cy={194} rx="3.5" ry="6" />
        <circle cx={x - 24} cy={188} r="1.6" />
        <circle cx={x - 12} cy={186} r="1.6" />
        <circle cx={x + 12} cy={186} r="1.6" />
        <circle cx={x + 24} cy={188} r="1.6" />
      </g>
      <ellipse
        cx={x}
        cy={172}
        rx="6"
        ry="5"
        fill={PAPER}
        stroke={INK}
        strokeWidth="1.25"
      />
      {pollenOnStigma ? (
        <g fill={INK}>
          <circle cx={x - 4} cy={168} r="1.6" />
          <circle cx={x + 2} cy={166} r="1.6" />
          <circle cx={x + 6} cy={170} r="1.6" />
        </g>
      ) : null}
    </g>
  );
}

export function Pollination() {
  return (
    <Canvas
      width={720}
      height={410}
      titleId="pollination-title"
      title="A bee flies from the anther of one flower to the stigma of another, carrying pollen on its body"
    >
      <defs>
        <ArrowMarker id="arrow-pollination" />
      </defs>

      <line x1="60" y1="370" x2="660" y2="370" stroke={INK} strokeWidth="1" />
      <Flower x={180} />
      <Flower x={540} pollenOnStigma />

      {/* Flight path */}
      <g fill="none" stroke={INK} strokeWidth="1.25" strokeDasharray="4 4">
        <path d="M200 186 C250 118 296 106 326 140" />
        <path d="M410 154 C456 118 500 128 532 164" markerEnd={ARROW} />
      </g>

      {/* Bee */}
      <g transform="translate(360 150) scale(1.25) translate(-360 -150)">
        <g fill="none" stroke={INK} strokeWidth="1.25">
          <ellipse
            cx="352"
            cy="130"
            rx="16"
            ry="8"
            transform="rotate(-25 352 130)"
          />
          <ellipse
            cx="368"
            cy="128"
            rx="14"
            ry="7"
            transform="rotate(-10 368 128)"
          />
          <ellipse cx="360" cy="150" rx="22" ry="14" />
          <path
            d="M350 138 C348 146 348 154 350 162 M360 136.5 C358 146 358 154 360 163.5 M370 138 C372 146 372 154 370 162"
            strokeWidth="1"
          />
          <circle cx="386" cy="148" r="8" />
          <path
            d="M390 141 C394 134 398 130 404 128 M392 143 C398 138 402 136 408 136"
            strokeWidth="1"
          />
          <path
            d="M350 162 L346 174 M360 164 L360 176 M370 162 L374 174"
            strokeWidth="1"
          />
          <path d="M338 150 L330 154" strokeWidth="1" />
        </g>
        <g fill={INK}>
          <circle cx="388" cy="146" r="1.2" />
          <circle cx="345" cy="176" r="2" />
          <circle cx="360" cy="178" r="2" />
          <circle cx="375" cy="176" r="2" />
        </g>
      </g>
      <Label x={360} y={80} anchor="middle">
        Bee carries pollen
      </Label>
      <Kicker x={360} y={96} anchor="middle">
        visits flowers for nectar
      </Kicker>

      {/* Anther and stigma */}
      <line x1="160" y1="188" x2="132" y2="154" stroke={INK} strokeWidth="1" />
      <Label x={124} y={148} anchor="end">
        Anther
      </Label>
      <Kicker x={124} y={164} anchor="end">
        pollen made here
      </Kicker>

      <line x1="546" y1="168" x2="580" y2="132" stroke={INK} strokeWidth="1" />
      <Label x={586} y={128}>
        Stigma
      </Label>
      <Kicker x={586} y={144}>
        pollen lands here
      </Kicker>

      <Kicker x={360} y={396} anchor="middle">
        Pollen moves from anther to stigma, by wind or on an animal visiting for
        nectar
      </Kicker>
    </Canvas>
  );
}
