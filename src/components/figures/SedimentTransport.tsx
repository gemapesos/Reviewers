import { ArrowMarker, Canvas, INK, Kicker, Label } from "./primitives";

const ARROW = "url(#arrow-sediment)";

const IONS: [number, number][] = [
  [70, 126],
  [96, 142],
  [120, 120],
  [150, 150],
  [180, 130],
  [86, 166],
  [128, 168],
  [164, 112],
  [200, 156],
  [60, 150],
];

const SUSPENDED: [number, number][] = [
  [236, 110],
  [262, 138],
  [288, 104],
  [312, 150],
  [340, 120],
  [366, 160],
  [394, 106],
  [420, 140],
  [448, 118],
  [476, 156],
  [504, 128],
  [530, 102],
  [558, 148],
  [586, 124],
  [614, 158],
  [640, 110],
  [662, 140],
  [250, 166],
  [330, 168],
  [460, 172],
  [600, 172],
  [520, 168],
];

export function SedimentTransport() {
  return (
    <Canvas
      width={720}
      height={430}
      titleId="sediment-transport-title"
      title="A stream in cross-section: dissolved and suspended load in the water column, and bedload moving by saltation and traction along the bed"
    >
      <defs>
        <ArrowMarker id="arrow-sediment" />
      </defs>

      {/* Water surface and flow */}
      <path
        d="M24 72 Q44 64 64 72 T104 72 T144 72 T184 72 T224 72 T264 72 T304 72 T344 72 T384 72 T424 72 T464 72 T504 72 T544 72 T584 72 T624 72 T664 72 T696 72"
        fill="none"
        stroke={INK}
        strokeWidth="1.25"
      />
      <line
        x1="48"
        y1="96"
        x2="120"
        y2="96"
        stroke={INK}
        strokeWidth="1.25"
        markerEnd={ARROW}
      />
      <Kicker x={130} y={100}>
        flow
      </Kicker>

      {/* Dissolved ions and suspended particles */}
      <g fill="none" stroke={INK} strokeWidth="1">
        {IONS.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" />
        ))}
        <path d="M240 128 q10 -6 20 0 t20 0 t20 0" />
        <path d="M380 150 q10 -6 20 0 t20 0 t20 0" />
        <path d="M520 112 q10 -6 20 0 t20 0 t20 0" />
      </g>
      <g fill={INK}>
        {SUSPENDED.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" />
        ))}
      </g>
      <Label x={60} y={190}>
        Dissolved and suspended load
      </Label>
      <Kicker x={60} y={208}>
        ions in solution · fine particles held aloft by turbulence
      </Kicker>

      {/* Stream bed with embedded pebbles */}
      <path
        d="M24 336 C80 330 120 344 180 338 S280 330 340 338 S460 332 520 340 S640 334 696 336"
        fill="none"
        stroke={INK}
        strokeWidth="2.25"
      />
      <g fill="none" stroke={INK} strokeWidth="1">
        <ellipse cx="70" cy="337" rx="6" ry="3.5" />
        <ellipse cx="360" cy="338" rx="7" ry="4" />
        <ellipse cx="620" cy="337" rx="6" ry="3.5" />
        <ellipse cx="660" cy="335" rx="5" ry="3" />
      </g>

      {/* Saltation: grains hopping along the bed */}
      <g fill="none" stroke={INK} strokeWidth="1.25" markerEnd={ARROW}>
        <path d="M120 332 Q145 292 170 334" />
        <path d="M170 334 Q195 292 220 334" />
        <path d="M220 334 Q245 292 270 332" />
      </g>
      <g fill={INK}>
        <circle cx="120" cy="330" r="3.5" />
        <circle cx="170" cy="331" r="3.5" />
        <circle cx="220" cy="331" r="3.5" />
        <circle cx="270" cy="330" r="3.5" />
        <circle cx="145" cy="313" r="3" />
      </g>
      <Label x={195} y={262} anchor="middle">
        Saltation
      </Label>
      <Kicker x={195} y={278} anchor="middle">
        grains bounce along the bed
      </Kicker>

      {/* Traction: stones rolling or sliding */}
      <g fill="none" stroke={INK} strokeWidth="1.25">
        <ellipse cx="440" cy="326" rx="16" ry="11" />
        <ellipse cx="490" cy="324" rx="18" ry="12" />
        <ellipse cx="540" cy="326" rx="15" ry="10" />
      </g>
      <g fill="none" stroke={INK} strokeWidth="1" markerEnd={ARROW}>
        <path d="M426 318 Q440 298 454 318" />
        <path d="M474 316 Q490 294 506 316" />
        <path d="M527 318 Q540 300 553 318" />
        <path d="M562 334 H592" />
      </g>
      <Label x={490} y={262} anchor="middle">
        Traction
      </Label>
      <Kicker x={490} y={278} anchor="middle">
        larger stones roll or slide on the bed
      </Kicker>

      {/* Bedload bracket */}
      <path
        d="M110 356 V366 H592 V356 M351 366 V376"
        fill="none"
        stroke={INK}
        strokeWidth="1"
      />
      <Label x={351} y={396} anchor="middle">
        Bedload
      </Label>
      <Kicker x={351} y={414} anchor="middle">
        coarse material on or near the bed: saltation + traction
      </Kicker>
    </Canvas>
  );
}
