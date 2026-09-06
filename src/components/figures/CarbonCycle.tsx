import {
  ArrowMarker,
  Canvas,
  INK,
  Kicker,
  Label,
  MUTED,
  PAPER,
} from "./primitives";

const SOIL_DOTS: Array<[number, number]> = [
  [20, 268],
  [52, 282],
  [96, 266],
  [130, 268],
  [128, 292],
  [72, 314],
  [118, 320],
  [156, 304],
  [200, 296],
  [214, 318],
  [298, 306],
  [300, 266],
  [330, 272],
  [372, 266],
  [384, 280],
  [440, 268],
  [458, 274],
];

/** Short diagonal ticks that read as bedrock. */
const ROCK_TICKS: Array<[number, number]> = [];
for (let row = 0; row < 4; row++) {
  const y = 352 + row * 24;
  for (let col = 0; col < 20; col++) {
    const x = 14 + col * 36 + (row % 2) * 18;
    if (x > 700) continue;
    // Leave room for the "Rock" and "fossil fuels" notes and the fuel seam.
    if (x < 70 && y > 366 && y < 392) continue;
    if (x > 280 && x < 424 && y > 344 && y < 396) continue;
    ROCK_TICKS.push([x, y]);
  }
}

export function CarbonCycle() {
  return (
    <Canvas
      width={720}
      height={440}
      titleId="carbon-cycle-title"
      title="The carbon cycle: plants take carbon dioxide from the air by photosynthesis; plants and animals return it by respiration; dead matter carries carbon into soil and, buried over ages, into rock as fossil fuels; burning them returns carbon to the air; the ocean takes up and releases carbon dioxide"
    >
      <defs>
        <ArrowMarker id="carbon-arrow" />
      </defs>

      {/* Ground: land surface, shore, sea bed */}
      <path
        d="M0 250 H470 C488 254 498 280 506 300 L720 320"
        fill="none"
        stroke={INK}
        strokeWidth="1.25"
      />
      {/* Soil horizon and bedrock */}
      <path
        d="M0 330 C60 326 120 334 180 330 S300 328 360 330 S440 334 500 330"
        fill="none"
        stroke={MUTED}
        strokeWidth="1"
      />
      <g fill={MUTED}>
        {SOIL_DOTS.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="1.3" />
        ))}
      </g>
      <g stroke={MUTED} strokeWidth="1" strokeLinecap="round">
        {ROCK_TICKS.map(([x, y]) => (
          <line key={`${x}-${y}`} x1={x} y1={y} x2={x + 10} y2={y - 6} />
        ))}
      </g>
      <path
        d="M290 356 C320 346 380 346 410 358 C380 368 320 368 290 356 Z"
        fill={INK}
      />

      {/* Ocean surface, texture, a fish */}
      <path
        d="M482 262 Q502 256 522 262 T562 262 T602 262 T642 262 T682 262 T720 262"
        fill="none"
        stroke={INK}
        strokeWidth="2.25"
      />
      <g fill="none" stroke={MUTED} strokeWidth="1">
        <path d="M530 284 Q545 278 560 284 T590 284" />
        <path d="M640 300 Q655 294 670 300 T700 300" />
      </g>
      <g fill={PAPER} stroke={INK} strokeWidth="1.25" strokeLinejoin="round">
        <path d="M668 290 C676 281 690 281 698 290 C690 299 676 299 668 290 Z" />
        <path d="M669 290 L660 284 V296 Z" />
      </g>
      <circle cx="691" cy="288.5" r="1.2" fill={INK} />

      {/* Tree */}
      <path d="M175 250 L178 200 H182 L185 250 Z" fill={INK} />
      <path
        d="M180 200 C150 204 132 178 146 158 C136 136 160 118 180 130 C200 116 226 134 214 158 C230 178 210 204 180 200 Z"
        fill={PAPER}
        stroke={INK}
        strokeWidth="1.25"
      />
      <g stroke={INK} strokeWidth="1" strokeLinecap="round">
        <line x1="180" y1="250" x2="166" y2="270" />
        <line x1="180" y1="250" x2="194" y2="268" />
        <line x1="180" y1="250" x2="180" y2="276" />
      </g>

      {/* Grazing animal */}
      <g
        fill={PAPER}
        stroke={INK}
        strokeWidth="1.25"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <line x1="286" y1="232" x2="284" y2="250" strokeWidth="1.5" />
        <line x1="294" y1="234" x2="293" y2="250" strokeWidth="1.5" />
        <line x1="306" y1="234" x2="307" y2="250" strokeWidth="1.5" />
        <line x1="314" y1="232" x2="316" y2="250" strokeWidth="1.5" />
        <path d="M274 218 L266 210" />
        <ellipse cx="300" cy="222" rx="26" ry="13" />
        <path d="M316 214 L334 196 L344 203 L326 224 Z" />
        <ellipse cx="341" cy="197" rx="9" ry="6" />
        <path d="M336 192 L338 184 L342 191" />
      </g>
      <circle cx="345" cy="195.5" r="1.1" fill={INK} />

      {/* Factory */}
      <g fill={PAPER} stroke={INK} strokeWidth="1.25" strokeLinejoin="round">
        <path d="M398 250 V214 H444 V250 Z" />
        <path d="M404 214 V176 H414 V214" />
        <rect x="422" y="224" width="8" height="8" />
        <rect x="434" y="224" width="6" height="8" />
      </g>

      {/* Flows */}
      <g fill="none" stroke={INK} strokeWidth="1.25">
        <path d="M140 80 L156 122" markerEnd="url(#carbon-arrow)" />
        <path d="M204 122 L218 80" markerEnd="url(#carbon-arrow)" />
        <path d="M300 205 V120" markerEnd="url(#carbon-arrow)" />
        <path
          d="M409 172 C403 158 415 142 409 128 C403 116 412 108 409 100"
          markerEnd="url(#carbon-arrow)"
        />
        <path d="M590 200 V256" markerEnd="url(#carbon-arrow)" />
        <path d="M626 270 V200" markerEnd="url(#carbon-arrow)" />
        <path d="M230 256 V300" markerEnd="url(#carbon-arrow)" />
        <path d="M350 310 V346" markerEnd="url(#carbon-arrow)" />
        <path d="M412 352 L421 254" markerEnd="url(#carbon-arrow)" />
      </g>

      {/* Labels */}
      <Label x={360} y={40} anchor="middle" size={18}>
        Atmosphere
      </Label>
      <Kicker x={360} y={58} anchor="middle">
        carbon dioxide in the air
      </Kicker>

      <Label x={128} y={92} anchor="end">
        Photosynthesis
      </Label>
      <Kicker x={128} y={110} anchor="end">
        CO₂ taken in
      </Kicker>
      <Kicker x={224} y={86}>
        respiration
      </Kicker>
      <Label x={312} y={118}>
        Respiration
      </Label>
      <Kicker x={312} y={136}>
        breathed out
      </Kicker>
      <Label x={424} y={100}>
        Combustion
      </Label>
      <Kicker x={424} y={118}>
        burning fossil fuels
      </Kicker>
      <Label x={608} y={170} anchor="middle">
        Ocean
      </Label>
      <Kicker x={608} y={188} anchor="middle">
        CO₂ dissolves and is released
      </Kicker>

      <Kicker x={30} y={300}>
        soil
      </Kicker>
      <Kicker x={238} y={286}>
        dead matter to soil
      </Kicker>
      <Kicker x={338} y={322} anchor="end">
        buried over ages
      </Kicker>
      <Kicker x={428} y={312}>
        extracted
      </Kicker>
      <Kicker x={30} y={382}>
        rock
      </Kicker>
      <Kicker x={350} y={388} anchor="middle">
        fossil fuels
      </Kicker>
    </Canvas>
  );
}
