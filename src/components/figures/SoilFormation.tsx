import type { ReactNode } from "react";
import { Canvas, INK, Kicker, Label, PAPER, SERIF } from "./primitives";

const COL_W = 128;
const BOTTOM = 380;
const ROCK_TOP = 250;

type Band = { top: number; bottom: number; kind: "O" | "A" | "B" | "C" };

type Stage = {
  x: number;
  number: string;
  caption: string;
  surface: number;
  bands: Band[];
};

const STAGES: Stage[] = [
  {
    x: 28,
    number: "Stage 1",
    caption: "Rock disintegrates",
    surface: ROCK_TOP,
    bands: [],
  },
  {
    x: 174,
    number: "Stage 2",
    caption: "Organic skin forms",
    surface: 190,
    bands: [
      { top: 190, bottom: 198, kind: "O" },
      { top: 198, bottom: 250, kind: "C" },
    ],
  },
  {
    x: 320,
    number: "Stage 3",
    caption: "Horizons separate",
    surface: 142,
    bands: [
      { top: 142, bottom: 150, kind: "O" },
      { top: 150, bottom: 190, kind: "A" },
      { top: 190, bottom: 250, kind: "C" },
    ],
  },
  {
    x: 466,
    number: "Stage 4",
    caption: "B horizon forms",
    surface: 112,
    bands: [
      { top: 112, bottom: 120, kind: "O" },
      { top: 120, bottom: 165, kind: "A" },
      { top: 165, bottom: 205, kind: "B" },
      { top: 205, bottom: 250, kind: "C" },
    ],
  },
];

const FRAGMENT_SPOTS: [number, number][] = [
  [0.14, 0.18],
  [0.34, 0.1],
  [0.56, 0.26],
  [0.78, 0.12],
  [0.9, 0.42],
  [0.22, 0.58],
  [0.46, 0.7],
  [0.68, 0.56],
  [0.86, 0.8],
  [0.08, 0.86],
  [0.5, 0.92],
];

function bedrock(x: number): ReactNode {
  return (
    <g fill="none" stroke={INK} strokeWidth="1">
      <path d={`M${x + 8} 258 L${x + 34} 282 L${x + 30} 300`} />
      <path
        d={`M${x + 54} 252 L${x + 78} 272 L${x + 112} 288 L${x + 124} 298`}
      />
      <path d={`M${x + 96} 258 L${x + 104} 280`} />
      <path
        d={`M${x + 4} 336 L${x + 30} 352 L${x + 62} 344 L${x + 90} 360 L${x + 124} 350`}
      />
      <path d={`M${x + 40} 366 L${x + 70} 378`} />
      <path d={`M${x + 100} 330 L${x + 120} 340`} />
    </g>
  );
}

function fragments(
  x: number,
  top: number,
  bottom: number,
  every = 1,
): ReactNode {
  const h = bottom - top - 10;
  return (
    <g fill="none" stroke={INK} strokeWidth="1">
      {FRAGMENT_SPOTS.filter((_, i) => i % every === 0).map(([fx, fy], i) => {
        const px = x + 8 + fx * (COL_W - 22);
        const py = top + 5 + fy * h;
        return <path key={i} d={`M${px} ${py} l6 -3 l4 5 l-6 3 z`} />;
      })}
    </g>
  );
}

function dots(x: number, top: number, bottom: number, step: number): ReactNode {
  const items: ReactNode[] = [];
  for (let py = top + 7, j = 0; py < bottom - 4; py += step, j += 1) {
    for (let px = x + 10, i = 0; px < x + COL_W - 6; px += step, i += 1) {
      const jitter = ((i * 7 + j * 3) % 5) - 2;
      items.push(
        <circle
          key={`${i}-${j}`}
          cx={px + jitter}
          cy={py - jitter / 2}
          r="1.2"
        />,
      );
    }
  }
  return <g fill={INK}>{items}</g>;
}

function chip(cx: number, cy: number, width: number, text: string): ReactNode {
  return (
    <g>
      <rect
        x={cx - width / 2}
        y={cy - 9}
        width={width}
        height={18}
        fill={PAPER}
      />
      <text
        x={cx}
        y={cy + 5}
        textAnchor="middle"
        fill={INK}
        fontFamily={SERIF}
        fontSize="14"
      >
        {text}
      </text>
    </g>
  );
}

function band(x: number, b: Band): ReactNode {
  const mid = (b.top + b.bottom) / 2;
  switch (b.kind) {
    case "O":
      return (
        <rect
          x={x}
          y={b.top}
          width={COL_W}
          height={b.bottom - b.top}
          fill={INK}
        />
      );
    case "A":
      return (
        <g>
          {dots(x, b.top, b.bottom, 11)}
          {chip(x + 20, mid, 24, "A")}
        </g>
      );
    case "B":
      return (
        <g>
          {dots(x, b.top, b.bottom, 20)}
          {fragments(x, b.top, b.bottom, 4)}
          {chip(x + 20, mid, 24, "B")}
        </g>
      );
    case "C":
      return (
        <g>
          {fragments(x, b.top, b.bottom)}
          {chip(x + 20, mid, 24, "C")}
        </g>
      );
  }
}

export function SoilFormation() {
  const rockMid = (ROCK_TOP + BOTTOM) / 2;
  const last = STAGES[3];
  const keyX = last.x + COL_W;

  return (
    <Canvas
      width={760}
      height={440}
      titleId="soil-formation-title"
      title="Four stages of soil formation, from disintegrating rock over bedrock to a soil with O, A, B, and C horizons"
    >
      {STAGES.map((stage) => (
        <g key={stage.number}>
          <Kicker x={stage.x} y={60}>
            {stage.number}
          </Kicker>

          {/* Slab from the surface to the bottom */}
          <rect
            x={stage.x}
            y={stage.surface}
            width={COL_W}
            height={BOTTOM - stage.surface}
            fill="none"
            stroke={INK}
            strokeWidth="1.25"
          />
          {stage.bands.map((b) => (
            <g key={b.kind}>
              {band(stage.x, b)}
              <line
                x1={stage.x}
                y1={b.bottom}
                x2={stage.x + COL_W}
                y2={b.bottom}
                stroke={INK}
                strokeWidth="1"
              />
            </g>
          ))}
          {bedrock(stage.x)}
          {chip(stage.x + COL_W / 2, rockMid, 68, "Bedrock")}

          <Label x={stage.x + COL_W / 2} y={406} anchor="middle" size={14}>
            {stage.caption}
          </Label>
        </g>
      ))}

      {/* Stage 1: rain, cracks, rubble */}
      <g fill="none" stroke={INK} strokeWidth="1">
        {Array.from({ length: 6 }, (_, k) => (
          <line
            key={k}
            x1={STAGES[0].x + 22 + k * 17}
            y1={150}
            x2={STAGES[0].x + 18 + k * 17}
            y2={164}
          />
        ))}
        <path
          d={`M${STAGES[0].x + 40} 250 L${STAGES[0].x + 44} 268 L${STAGES[0].x + 38} 284`}
        />
        <path d={`M${STAGES[0].x + 96} 250 L${STAGES[0].x + 92} 264`} />
      </g>
      <Kicker x={STAGES[0].x + COL_W / 2} y={140} anchor="middle">
        rain
      </Kicker>
      <g fill="none" stroke={INK} strokeWidth="1.25">
        <path
          d={`M${STAGES[0].x + 6} 250 L${STAGES[0].x + 10} 228 L${STAGES[0].x + 34} 224 L${STAGES[0].x + 40} 250 Z`}
        />
        <path
          d={`M${STAGES[0].x + 46} 250 L${STAGES[0].x + 52} 232 L${STAGES[0].x + 72} 236 L${STAGES[0].x + 76} 250 Z`}
        />
        <path
          d={`M${STAGES[0].x + 84} 250 L${STAGES[0].x + 92} 222 L${STAGES[0].x + 114} 228 L${STAGES[0].x + 120} 250 Z`}
        />
        <path d={`M${STAGES[0].x + 42} 246 l4 -3 l3 4 z`} strokeWidth="1" />
        <path d={`M${STAGES[0].x + 78} 244 l4 -3 l3 4 z`} strokeWidth="1" />
      </g>

      {/* Stage 2: a skin of simple organisms */}
      <g fill="none" stroke={INK} strokeWidth="1">
        {[36, 52, 68, 84, 100].map((dx) => (
          <path
            key={dx}
            d={`M${STAGES[1].x + dx} 190 l-2 -6 M${STAGES[1].x + dx + 3} 190 l1 -7 M${STAGES[1].x + dx + 6} 190 l2 -5`}
          />
        ))}
      </g>

      {/* Stage 3: grass */}
      <g fill="none" stroke={INK} strokeWidth="1">
        {[30, 64, 98].map((dx) => (
          <path
            key={dx}
            d={`M${STAGES[2].x + dx} 142 l-6 -14 M${STAGES[2].x + dx} 142 l0 -16 M${STAGES[2].x + dx} 142 l6 -13`}
          />
        ))}
      </g>

      {/* Stage 4: a rooted plant */}
      <g fill="none" stroke={INK}>
        <path d={`M${last.x + 64} 112 V84`} strokeWidth="1.25" />
        <ellipse
          cx={last.x + 55}
          cy={94}
          rx="9"
          ry="4"
          transform={`rotate(-30 ${last.x + 55} 94)`}
          strokeWidth="1.25"
        />
        <ellipse
          cx={last.x + 73}
          cy={90}
          rx="9"
          ry="4"
          transform={`rotate(30 ${last.x + 73} 90)`}
          strokeWidth="1.25"
        />
        <path
          d={`M${last.x + 64} 120 C${last.x + 58} 136 ${last.x + 50} 152 ${last.x + 44} 174`}
          strokeWidth="1"
        />
        <path
          d={`M${last.x + 64} 120 C${last.x + 68} 138 ${last.x + 76} 156 ${last.x + 80} 182`}
          strokeWidth="1"
        />
        <path d={`M${last.x + 64} 120 V162`} strokeWidth="1" />
      </g>

      {/* Key, aligned to stage 4 */}
      <g fill="none" stroke={INK} strokeWidth="1">
        {last.bands.map((b) => (
          <line
            key={b.kind}
            x1={keyX + 2}
            y1={(b.top + b.bottom) / 2}
            x2={keyX + 18}
            y2={(b.top + b.bottom) / 2}
          />
        ))}
        <line x1={keyX + 2} y1={rockMid} x2={keyX + 18} y2={rockMid} />
      </g>
      <Label x={keyX + 26} y={120} size={14}>
        Organic matter
      </Label>
      <Label x={keyX + 26} y={146} size={14}>
        A horizon
      </Label>
      <Kicker x={keyX + 26} y={161} size={11}>
        mineral + organic
      </Kicker>
      <Label x={keyX + 26} y={189} size={14}>
        B horizon
      </Label>
      <Label x={keyX + 26} y={231} size={14}>
        C horizon
      </Label>
      <Kicker x={keyX + 26} y={246} size={11}>
        parent material
      </Kicker>
      <Label x={keyX + 26} y={319} size={14}>
        Bedrock
      </Label>
    </Canvas>
  );
}
