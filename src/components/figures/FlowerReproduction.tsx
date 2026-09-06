import { ArrowMarker, Canvas, INK, Kicker, Label, PAPER } from "./primitives";

const ARROW = "url(#arrow-flower)";

export function FlowerReproduction() {
  return (
    <Canvas
      width={800}
      height={470}
      titleId="flower-reproduction-title"
      title="A flower cut in half, with pistil and stamen parts labelled, and the stages after pollination: zygote and endosperm, seed, seedling"
    >
      <defs>
        <ArrowMarker id="arrow-flower" />
      </defs>

      <g transform="translate(56 0)">
        <Kicker x={40} y={44}>
          Flower parts, cut in half
        </Kicker>

        {/* Stem, receptacle, sepals */}
        <path
          d="M200 420 C202 380 198 350 200 326"
          fill="none"
          stroke={INK}
          strokeWidth="2.25"
        />
        <g fill="none" stroke={INK} strokeWidth="1.25">
          <path d="M178 320 Q200 340 222 320" />
          <path d="M180 324 Q150 318 120 348 Q158 348 182 326 Z" />
          <path d="M220 324 Q250 318 280 348 Q242 348 218 326 Z" />
        </g>

        {/* Petals */}
        <g fill="none" stroke={INK}>
          <path
            d="M188 318 C124 290 86 210 112 148 C150 190 182 262 198 316 Z"
            strokeWidth="1.25"
          />
          <path d="M184 306 C160 264 138 224 124 186" strokeWidth="1" />
          <path
            d="M212 318 C276 290 314 210 288 148 C250 190 218 262 202 316 Z"
            strokeWidth="1.25"
          />
          <path d="M216 306 C240 264 262 224 276 186" strokeWidth="1" />
        </g>

        {/* Stamens: filament + anther, with pollen */}
        <g fill="none" stroke={INK} strokeWidth="1.25">
          <path d="M192 318 C176 280 160 236 154 198" />
          <path d="M196 318 C186 280 178 236 176 188" />
          <path d="M204 318 C214 280 222 236 224 188" />
          <path d="M208 318 C224 280 240 236 246 198" />
        </g>
        <g fill={INK}>
          <ellipse
            cx="154"
            cy="190"
            rx="5.5"
            ry="9"
            transform="rotate(-12 154 190)"
          />
          <ellipse
            cx="176"
            cy="180"
            rx="5.5"
            ry="9"
            transform="rotate(-4 176 180)"
          />
          <ellipse
            cx="224"
            cy="180"
            rx="5.5"
            ry="9"
            transform="rotate(4 224 180)"
          />
          <ellipse
            cx="246"
            cy="190"
            rx="5.5"
            ry="9"
            transform="rotate(12 246 190)"
          />
          <circle cx="146" cy="176" r="1.8" />
          <circle cx="162" cy="172" r="1.8" />
          <circle cx="170" cy="166" r="1.8" />
          <circle cx="184" cy="168" r="1.8" />
          <circle cx="216" cy="168" r="1.8" />
          <circle cx="232" cy="166" r="1.8" />
          <circle cx="238" cy="172" r="1.8" />
          <circle cx="254" cy="176" r="1.8" />
        </g>

        {/* Pistil: ovary with ovules, style, stigma with pollen and a pollen tube */}
        <ellipse
          cx="200"
          cy="296"
          rx="20"
          ry="25"
          fill={PAPER}
          stroke={INK}
          strokeWidth="1.25"
        />
        <g fill="none" stroke={INK} strokeWidth="1">
          <circle cx="192" cy="292" r="5" />
          <circle cx="208" cy="300" r="5" />
        </g>
        <circle cx="192" cy="292" r="2" fill={INK} />
        <path
          d="M196 272 V178 M204 272 V178"
          fill="none"
          stroke={INK}
          strokeWidth="1.25"
        />
        <path
          d="M200 178 V258 C200 272 196 282 192 288"
          fill="none"
          stroke={INK}
          strokeWidth="1"
          strokeDasharray="2.5 2.5"
        />
        <ellipse
          cx="200"
          cy="172"
          rx="12"
          ry="8"
          fill={PAPER}
          stroke={INK}
          strokeWidth="1.25"
        />
        <g fill={INK}>
          <circle cx="193" cy="167" r="1.8" />
          <circle cx="200" cy="164" r="1.8" />
          <circle cx="207" cy="167" r="1.8" />
        </g>

        {/* Leaders and labels, right */}
        <g fill="none" stroke={INK} strokeWidth="1">
          <line x1="212" y1="168" x2="328" y2="146" />
          <line x1="252" y1="188" x2="328" y2="192" />
          <line x1="205" y1="236" x2="328" y2="240" />
          <line x1="221" y1="300" x2="328" y2="292" />
        </g>
        <Label x={336} y={150}>
          Stigma
        </Label>
        <Kicker x={336} y={166}>
          receives pollen
        </Kicker>
        <Label x={336} y={196}>
          Anther
        </Label>
        <Kicker x={336} y={212}>
          makes pollen
        </Kicker>
        <Label x={336} y={244}>
          Style
        </Label>
        <Kicker x={336} y={260}>
          pollen tube’s path
        </Kicker>
        <Label x={336} y={296}>
          Ovary
        </Label>
        <Kicker x={336} y={312}>
          ovules inside
        </Kicker>

        {/* Leaders and labels, left */}
        <g fill="none" stroke={INK} strokeWidth="1">
          <line x1="190" y1="166" x2="72" y2="130" />
          <line x1="160" y1="250" x2="72" y2="236" />
          <line x1="130" y1="262" x2="72" y2="292" />
          <line x1="130" y1="344" x2="72" y2="356" />
        </g>
        <Label x={64} y={134} anchor="end">
          Pollen
        </Label>
        <Kicker x={64} y={150} anchor="end">
          on the stigma
        </Kicker>
        <Label x={64} y={240} anchor="end">
          Filament
        </Label>
        <Kicker x={64} y={256} anchor="end">
          holds the anther
        </Kicker>
        <Label x={64} y={296} anchor="end">
          Petal
        </Label>
        <Label x={64} y={360} anchor="end">
          Sepal
        </Label>

        <Kicker x={200} y={446} anchor="middle">
          Pistil: stigma, style, ovary
        </Kicker>
        <Kicker x={200} y={462} anchor="middle">
          Stamen: anther, filament
        </Kicker>
      </g>

      {/* Stages after pollination */}
      <g transform="translate(60 0)">
        <Kicker x={474} y={44}>
          After pollination
        </Kicker>

        <ellipse
          cx="500"
          cy="120"
          rx="26"
          ry="32"
          fill="none"
          stroke={INK}
          strokeWidth="1.25"
        />
        <circle
          cx="500"
          cy="124"
          r="13"
          fill="none"
          stroke={INK}
          strokeWidth="1"
        />
        <circle cx="497" cy="121" r="3" fill={INK} />
        <g fill={INK}>
          <circle cx="505" cy="128" r="1.3" />
          <circle cx="494" cy="130" r="1.3" />
          <circle cx="504" cy="116" r="1.3" />
        </g>
        <Label x={540} y={116}>
          Zygote and endosperm
        </Label>
        <Kicker x={540} y={134}>
          after fertilization
        </Kicker>

        <line
          x1="500"
          y1="160"
          x2="500"
          y2="194"
          stroke={INK}
          strokeWidth="1.25"
          markerEnd={ARROW}
        />

        <g fill="none" stroke={INK}>
          <path
            d="M476 232 C480 212 522 212 526 236 C528 258 476 262 476 232 Z"
            strokeWidth="1.25"
          />
          <path
            d="M480 233 C484 217 518 217 522 237 C523 254 480 257 480 233 Z"
            strokeWidth="1"
          />
          <path
            d="M492 246 C488 236 498 228 506 234 C512 240 506 248 500 246"
            strokeWidth="1.25"
          />
        </g>
        <g fill={INK}>
          <circle cx="486" cy="246" r="1.2" />
          <circle cx="512" cy="248" r="1.2" />
          <circle cx="510" cy="226" r="1.2" />
          <circle cx="490" cy="228" r="1.2" />
        </g>
        <Label x={540} y={234}>
          Seed
        </Label>
        <Kicker x={540} y={252}>
          embryo · seed coat · endosperm
        </Kicker>

        <line
          x1="500"
          y1="276"
          x2="500"
          y2="310"
          stroke={INK}
          strokeWidth="1.25"
          markerEnd={ARROW}
        />

        <g fill="none" stroke={INK} strokeWidth="1.25">
          <path d="M470 372 H530" />
          <ellipse cx="500" cy="376" rx="8" ry="5" />
          <path d="M500 372 V330" />
          <ellipse
            cx="490"
            cy="326"
            rx="9"
            ry="5"
            transform="rotate(-30 490 326)"
          />
          <ellipse
            cx="510"
            cy="326"
            rx="9"
            ry="5"
            transform="rotate(30 510 326)"
          />
          <path d="M500 381 C498 392 494 400 490 408" strokeWidth="1" />
          <path d="M500 381 C504 394 508 398 512 404" strokeWidth="1" />
        </g>
        <Label x={540} y={352}>
          Seedling
        </Label>
        <Kicker x={540} y={370}>
          a new individual
        </Kicker>
      </g>
    </Canvas>
  );
}
