import { ArrowMarker, Canvas, INK, Kicker, Label, polar } from "./primitives";

const ARROW = "url(#arrow-photosynthesis)";

const LEAVES = [
  // [outline, midrib]
  ["M360 268 Q300 212 262 214 Q292 270 360 268 Z", "M360 268 Q310 242 266 217"],
  ["M360 226 Q420 164 462 178 Q432 236 360 226 Z", "M360 226 Q414 202 458 181"],
  ["M360 186 Q312 128 280 132 Q300 192 360 186 Z", "M360 186 Q322 158 284 135"],
  ["M360 152 Q402 92 432 102 Q410 160 360 152 Z", "M360 152 Q396 126 428 105"],
  ["M360 152 Q332 106 312 114 Q328 156 360 152 Z", "M360 152 Q336 132 316 117"],
];

const SOIL_DOTS: [number, number][] = [
  [306, 350],
  [334, 344],
  [352, 358],
  [378, 348],
  [404, 354],
  [432, 346],
  [372, 372],
  [338, 400],
  [368, 398],
  [398, 404],
  [436, 396],
  [312, 392],
  [466, 404],
  [288, 404],
  [458, 358],
];

export function Photosynthesis() {
  return (
    <Canvas
      width={720}
      height={440}
      titleId="photosynthesis-title"
      title="Photosynthesis: a plant takes in sunlight, carbon dioxide, and water, and makes glucose and oxygen"
    >
      <defs>
        <ArrowMarker id="arrow-photosynthesis" />
      </defs>

      {/* Sun */}
      <g fill="none" stroke={INK} strokeWidth="1.25">
        <circle cx="96" cy="84" r="28" />
        {Array.from({ length: 12 }, (_, i) => {
          const [x1, y1] = polar(96, 84, 36, i * 30);
          const [x2, y2] = polar(96, 84, 48, i * 30);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
        })}
      </g>
      <Label x={96} y={150} anchor="middle">
        Sunlight
      </Label>

      {/* Ground and soil */}
      <path
        d="M40 330 C140 324 220 336 320 330 S520 324 680 330"
        fill="none"
        stroke={INK}
        strokeWidth="1.25"
      />
      {SOIL_DOTS.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" fill={INK} />
      ))}

      {/* Plant */}
      <path
        d="M360 330 C363 280 357 220 360 150"
        fill="none"
        stroke={INK}
        strokeWidth="2.25"
      />
      <g fill="none" stroke={INK} strokeWidth="1.25">
        <path d="M360 330 C352 352 328 368 300 396" />
        <path d="M360 330 C370 356 396 372 420 396" />
        <path d="M360 330 C358 350 350 372 348 392" />
        <path d="M330 366 C322 372 316 380 312 386" strokeWidth="1" />
        <path d="M392 368 C400 374 406 382 410 388" strokeWidth="1" />
      </g>
      {LEAVES.map(([outline, midrib]) => (
        <g key={outline} fill="none" stroke={INK}>
          <path d={outline} strokeWidth="1.25" />
          <path d={midrib} strokeWidth="1" />
        </g>
      ))}

      {/* Inputs */}
      <g fill="none" stroke={INK} strokeWidth="1.25" markerEnd={ARROW}>
        <line x1="150" y1="96" x2="264" y2="150" />
        <line x1="150" y1="122" x2="246" y2="200" />
        <line x1="180" y1="250" x2="250" y2="236" />
        <line x1="262" y1="380" x2="312" y2="368" />
        <line x1="462" y1="386" x2="410" y2="372" />
      </g>
      <Label x={170} y={254} anchor="end">
        Carbon dioxide
      </Label>
      <Kicker x={170} y={272} anchor="end">
        from the air
      </Kicker>
      <Label x={250} y={384} anchor="end">
        Water
      </Label>
      <Kicker x={250} y={402} anchor="end">
        from the soil
      </Kicker>

      {/* Outputs */}
      <line
        x1="446"
        y1="112"
        x2="540"
        y2="124"
        stroke={INK}
        strokeWidth="1.25"
        markerEnd={ARROW}
      />
      <Label x={552} y={128}>
        Oxygen
      </Label>
      <Kicker x={552} y={146}>
        released to the air
      </Kicker>

      <line x1="432" y1="222" x2="540" y2="236" stroke={INK} strokeWidth="1" />
      <Label x={552} y={240}>
        Glucose
      </Label>
      <Kicker x={552} y={258}>
        sugar stored in the plant
      </Kicker>

      <Kicker x={360} y={430} anchor="middle">
        sunlight + carbon dioxide + water → glucose + oxygen
      </Kicker>
    </Canvas>
  );
}
