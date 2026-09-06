import { ArrowMarker, Canvas, INK, Kicker, Label } from "./primitives";

const ARROW = "url(#arrow-decomposition)";

const SOIL_DOTS: [number, number][] = [
  [60, 330],
  [90, 372],
  [118, 392],
  [150, 376],
  [176, 404],
  [206, 380],
  [232, 404],
  [258, 366],
  [300, 384],
  [420, 400],
  [446, 412],
  [470, 398],
  [520, 404],
  [556, 416],
  [588, 400],
  [620, 412],
  [650, 396],
  [676, 420],
  [560, 440],
  [612, 446],
  [664, 448],
  [60, 410],
  [100, 440],
  [150, 450],
  [200, 446],
  [440, 450],
  [480, 440],
  [516, 452],
  [40, 360],
];

export function DecompositionCycle() {
  return (
    <Canvas
      width={720}
      height={470}
      titleId="decomposition-cycle-title"
      title="A fallen leaf is eaten, broken down by fungi and bacteria, leached into the soil, mixed in by earthworms and mites, and its nutrients are taken up again by the tree"
    >
      <defs>
        <ArrowMarker id="arrow-decomposition" />
      </defs>

      {/* Ground */}
      <path
        d="M30 300 C120 296 200 304 300 300 S520 296 690 300"
        fill="none"
        stroke={INK}
        strokeWidth="1.25"
      />
      {SOIL_DOTS.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" fill={INK} />
      ))}

      {/* Living tree */}
      <path
        d="M132 300 C134 260 136 230 134 194"
        fill="none"
        stroke={INK}
        strokeWidth="2.25"
      />
      <g fill="none" stroke={INK} strokeWidth="1.25">
        <path d="M92 176 C60 170 54 128 84 116 C74 84 112 60 140 76 C160 52 208 68 204 104 C232 116 226 164 194 172 C184 200 128 202 116 178 Z" />
        <path
          d="M134 194 V150 M134 160 C120 150 112 140 100 132 M134 150 C150 140 162 128 172 118"
          strokeWidth="1"
        />
        <path d="M134 300 C124 320 104 330 88 346" />
        <path d="M134 300 C132 320 136 336 138 350" />
        <path d="M134 300 C146 320 166 328 182 342" />
      </g>
      <Label x={134} y={50} anchor="middle">
        Living tree
      </Label>

      {/* Falling leaf */}
      <path
        d="M210 150 C288 150 314 220 332 286"
        fill="none"
        stroke={INK}
        strokeWidth="1"
        strokeDasharray="3 3"
      />
      <g fill="none" stroke={INK} strokeWidth="1.25">
        <path d="M280 214 Q292 190 308 198 Q296 218 280 214 Z" />
        <path d="M281 213 Q294 204 306 199" strokeWidth="1" />
      </g>
      <Label x={320} y={198}>
        Fallen leaf
      </Label>

      {/* Litter, insects, fungi */}
      <g fill="none" stroke={INK} strokeWidth="1.25">
        <path d="M300 292 Q312 280 326 290 Q312 296 300 292 Z" />
        <path d="M312 298 Q330 284 350 296 Q330 304 312 298 Z" />
        <path d="M346 300 Q366 288 386 298 Q366 306 346 300 Z" />
        <ellipse cx="372" cy="284" rx="8" ry="5" />
        <path d="M372 279 V289" strokeWidth="1" />
        <path
          d="M366 281 l-5 -4 M366 284 l-6 0 M366 287 l-5 4 M378 281 l5 -4 M378 284 l6 0 M378 287 l5 4"
          strokeWidth="1"
        />
        <path d="M409 300 V286 H415 V300 M400 286 Q412 270 424 286 Z" />
        <path d="M428 300 V290 H433 V300 M421 290 Q430.5 279 440 290 Z" />
      </g>
      <circle cx="381" cy="283" r="3" fill={INK} />

      <line
        x1="388"
        y1="276"
        x2="470"
        y2="214"
        stroke={INK}
        strokeWidth="1.25"
        markerEnd={ARROW}
      />
      <Label x={478} y={210}>
        Insects and animals
      </Label>
      <Kicker x={478} y={228}>
        into the food web
      </Kicker>

      <line x1="426" y1="280" x2="470" y2="268" stroke={INK} strokeWidth="1" />
      <Label x={478} y={272}>
        Fungi and bacteria
      </Label>
      <Kicker x={478} y={290}>
        break the leaf into litter
      </Kicker>

      {/* Leaching */}
      <g
        fill="none"
        stroke={INK}
        strokeWidth="1.25"
        strokeDasharray="3 3"
        markerEnd={ARROW}
      >
        <line x1="330" y1="312" x2="330" y2="340" />
        <line x1="352" y1="312" x2="352" y2="340" />
        <line x1="374" y1="312" x2="374" y2="340" />
      </g>
      <Label x={316} y={328} anchor="end">
        Leaching
      </Label>
      <Kicker x={316} y={346} anchor="end">
        into the soil
      </Kicker>

      {/* Decomposers in the soil */}
      <path
        d="M382 366 C394 348 404 384 418 366 S440 348 452 366"
        fill="none"
        stroke={INK}
        strokeWidth="1.25"
      />
      <circle cx="453" cy="366" r="2" fill={INK} />
      <g fill="none" stroke={INK} strokeWidth="1">
        <circle cx="466" cy="356" r="2.4" />
        <circle cx="476" cy="372" r="2.4" />
        <circle cx="488" cy="360" r="2.4" />
      </g>
      <Label x={500} y={366}>
        Earthworms, soil mites
      </Label>
      <Kicker x={500} y={384}>
        mix litter into soil
      </Kicker>

      {/* Back to the roots */}
      <line
        x1="262"
        y1="398"
        x2="190"
        y2="352"
        stroke={INK}
        strokeWidth="1.25"
        markerEnd={ARROW}
      />
      <Label x={330} y={424} anchor="middle">
        Organic-rich soil
      </Label>
      <Kicker x={330} y={442} anchor="middle">
        nutrients taken up by roots
      </Kicker>
    </Canvas>
  );
}
