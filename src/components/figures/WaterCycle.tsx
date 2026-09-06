import {
  ArrowMarker,
  Canvas,
  INK,
  Kicker,
  Label,
  MUTED,
  PAPER,
} from "./primitives";

/** Flat-bottomed cloud, about 80 wide and 38 tall before scaling. */
function Cloud({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${scale})`}
      d="M6 30 H74 C90 30 90 12 74 14 C76 0 54 -4 48 8 C42 -8 20 -6 18 10 C4 8 -4 22 6 30 Z"
      fill={PAPER}
      stroke={INK}
      strokeWidth={1.25 / scale}
      strokeLinejoin="round"
    />
  );
}

/** Wavy line rising from (x, y0) to (x, y1), with an arrowhead. */
function Vapour({ x, y0, y1 }: { x: number; y0: number; y1: number }) {
  const step = (y1 - y0) / 4;
  const d = [
    `M${x} ${y0}`,
    `C${x - 6} ${y0 + step} ${x + 6} ${y0 + 2 * step} ${x} ${y0 + 2.6 * step}`,
    `C${x - 6} ${y0 + 3.2 * step} ${x + 6} ${y0 + 3.7 * step} ${x} ${y1}`,
  ].join(" ");
  return (
    <path
      d={d}
      fill="none"
      stroke={INK}
      strokeWidth="1.25"
      markerEnd="url(#water-arrow)"
    />
  );
}

// Terrain: sea bed rising to the shore at x=300, then hills and two peaks.
const TERRAIN =
  "M0 380 C120 382 220 345 300 300 C340 290 370 262 410 250 L470 200 L520 150 L560 175 L600 140 L650 190 L690 205 L720 200";

const RAIN: Array<[number, number]> = [
  [488, 174],
  [504, 158],
  [520, 142],
  [536, 152],
  [552, 162],
  [568, 160],
];

export function WaterCycle() {
  return (
    <Canvas
      width={720}
      height={410}
      titleId="water-cycle-title"
      title="The water cycle: the sun evaporates ocean water, vapour condenses into cloud, rain and snow fall on the mountains, and water returns to the sea as runoff, groundwater, and transpiration from plants"
    >
      <defs>
        <ArrowMarker id="water-arrow" />
      </defs>

      {/* Sun */}
      <circle
        cx="68"
        cy="66"
        r="22"
        fill="none"
        stroke={INK}
        strokeWidth="1.25"
      />
      <g stroke={INK} strokeWidth="1" strokeLinecap="round">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
          const rad = (a * Math.PI) / 180;
          return (
            <line
              key={a}
              x1={68 + 30 * Math.cos(rad)}
              y1={66 + 30 * Math.sin(rad)}
              x2={68 + 40 * Math.cos(rad)}
              y2={66 + 40 * Math.sin(rad)}
            />
          );
        })}
      </g>

      {/* Ocean surface and texture */}
      <path
        d="M0 300 Q40 292 80 300 T160 300 T240 300 T300 300"
        fill="none"
        stroke={INK}
        strokeWidth="2.25"
      />
      <g fill="none" stroke={MUTED} strokeWidth="1">
        <path d="M30 326 Q50 320 70 326 T110 326" />
        <path d="M140 330 Q160 324 180 330 T220 330" />
        <path d="M70 356 Q90 350 110 356 T150 356" />
      </g>

      {/* Terrain */}
      <path
        d={TERRAIN}
        fill="none"
        stroke={INK}
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M577 160 L585 154 L593 161 L601 155 L609 161 L620 160"
        fill="none"
        stroke={INK}
        strokeWidth="1"
        strokeLinejoin="round"
      />

      {/* Tree on the hillside */}
      <line
        x1="400"
        y1="252"
        x2="400"
        y2="222"
        stroke={INK}
        strokeWidth="2.25"
      />
      <path
        d="M400 222 C382 222 376 200 386 190 C384 176 400 170 408 178 C420 172 428 190 420 200 C426 214 412 226 400 222 Z"
        fill={PAPER}
        stroke={INK}
        strokeWidth="1.25"
      />

      {/* Clouds and the wind between them */}
      <Cloud x={150} y={120} />
      <Cloud x={470} y={70} scale={1.4} />
      <path
        d="M245 140 C320 130 390 110 456 102"
        fill="none"
        stroke={INK}
        strokeWidth="1"
        markerEnd="url(#water-arrow)"
      />

      {/* Evaporation from the sea, transpiration from the tree */}
      <Vapour x={165} y0={290} y1={160} />
      <Vapour x={190} y0={292} y1={160} />
      <Vapour x={215} y0={290} y1={160} />
      <Vapour x={392} y0={172} y1={144} />
      <Vapour x={408} y0={172} y1={144} />

      {/* Rain onto the mountains */}
      <g stroke={INK} strokeWidth="1" strokeLinecap="round">
        {RAIN.map(([x, y]) => (
          <line key={x} x1={x} y1={122} x2={x - 4} y2={y} />
        ))}
      </g>

      {/* Return: runoff over the slopes, infiltration, groundwater to the sea */}
      <g fill="none" stroke={INK} strokeWidth="1.25">
        <path d="M512 148 L478 182" markerEnd="url(#water-arrow)" />
        <path d="M456 206 L424 232" markerEnd="url(#water-arrow)" />
        <path
          d="M356 268 C344 274 334 279 322 284"
          markerEnd="url(#water-arrow)"
        />
      </g>
      <g fill="none" stroke={INK} strokeWidth="1" strokeDasharray="4 4">
        <path d="M545 168 V196" markerEnd="url(#water-arrow)" />
        <path d="M630 172 V200" markerEnd="url(#water-arrow)" />
        <path
          d="M600 240 C560 300 460 335 380 340 C340 343 310 343 285 345"
          markerEnd="url(#water-arrow)"
        />
      </g>

      {/* Process labels */}
      <Label x={30} y={214}>
        Evaporation
      </Label>
      <Kicker x={30} y={232}>
        warmed by the sun
      </Kicker>
      <Label x={190} y={88} anchor="middle">
        Condensation
      </Label>
      <Kicker x={190} y={104} anchor="middle">
        vapour cools into cloud
      </Kicker>
      <Label x={604} y={90}>
        Precipitation
      </Label>
      <Kicker x={604} y={108}>
        rain and snow
      </Kicker>
      <Label x={490} y={250} anchor="middle">
        Return
      </Label>
      <Kicker x={490} y={268} anchor="middle">
        runoff and groundwater
      </Kicker>

      {/* The four places water moves among */}
      <Kicker x={40} y={345}>
        ocean
      </Kicker>
      <Kicker x={330} y={50}>
        air
      </Kicker>
      <Kicker x={660} y={252}>
        land
      </Kicker>
      <Kicker x={400} y={134} anchor="middle">
        living things
      </Kicker>
    </Canvas>
  );
}
