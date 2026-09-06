import { Canvas, INK, Kicker, Label, polar } from "./primitives";

const SPOTS: [number, number][][] = [
  [
    [-9, -4],
    [9, -4],
  ],
  [
    [-9, -10],
    [9, -10],
    [-8, 10],
    [8, 10],
  ],
  [
    [-9, -12],
    [9, -12],
    [-12, 2],
    [12, 2],
    [-6, 14],
    [6, 14],
    [0, -2],
  ],
];

/** Ladybird beetles of one species, differing only in their spots. */
function Beetle({
  cx,
  cy,
  spots,
}: {
  cx: number;
  cy: number;
  spots: [number, number][];
}) {
  return (
    <g>
      <circle cx={cx} cy={cy - 26} r="8" fill={INK} />
      <ellipse
        cx={cx}
        cy={cy}
        rx="20"
        ry="26"
        fill="none"
        stroke={INK}
        strokeWidth="1.25"
      />
      <path
        d={`M${cx} ${cy - 26} V${cy + 26} M${cx - 4} ${cy - 33} l-6 -8 M${cx + 4} ${cy - 33} l6 -8`}
        fill="none"
        stroke={INK}
        strokeWidth="1"
      />
      {spots.map(([dx, dy]) => (
        <circle
          key={`${dx}-${dy}`}
          cx={cx + dx}
          cy={cy + dy}
          r="3.2"
          fill={INK}
        />
      ))}
    </g>
  );
}

function Conifer({ x, base, h }: { x: number; base: number; h: number }) {
  const t1 = base - h * 0.45;
  const t2 = base - h * 0.75;
  return (
    <g fill="none" stroke={INK} strokeWidth="1.25">
      <path
        d={`M${x - 12} ${t1} L${x - 5} ${t1} L${x - 15} ${t2} L${x - 6} ${t2} L${x} ${base - h} L${x + 6} ${t2} L${x + 15} ${t2} L${x + 5} ${t1} L${x + 12} ${t1} Z`}
      />
      <path d={`M${x} ${t1} V${base}`} />
    </g>
  );
}

export function BiodiversityGrid() {
  return (
    <Canvas
      width={720}
      height={350}
      titleId="biodiversity-grid-title"
      title="Biodiversity at three levels: variation within one species (genes), the variety of kinds (species), and the variety of living places (ecosystems)"
    >
      {/* Genes */}
      <Label x={130} y={52} anchor="middle" size={18}>
        Genes
      </Label>
      <Kicker x={130} y={72} anchor="middle">
        variation within one species
      </Kicker>
      <Beetle cx={70} cy={205} spots={SPOTS[0]} />
      <Beetle cx={130} cy={205} spots={SPOTS[1]} />
      <Beetle cx={190} cy={205} spots={SPOTS[2]} />
      <Kicker x={130} y={314} anchor="middle" size={11}>
        one species, varied markings
      </Kicker>

      {/* Species */}
      <Label x={360} y={52} anchor="middle" size={18}>
        Species
      </Label>
      <Kicker x={360} y={72} anchor="middle">
        the variety of kinds
      </Kicker>
      <g fill="none" stroke={INK} strokeWidth="1.25">
        {/* fish */}
        <path d="M272 148 C290 124 324 124 342 148 C324 172 290 172 272 148 Z" />
        <path d="M272 148 L254 134 L258 148 L254 162 Z" />
        <path
          d="M314 136 Q308 148 314 160 M296 130 L302 118 L316 128"
          strokeWidth="1"
        />
        {/* bird */}
        <ellipse cx="420" cy="150" rx="22" ry="12" />
        <circle cx="440" cy="138" r="7" />
        <path
          d="M410 148 Q424 130 440 146 M398 150 L384 142 M398 152 L384 156 M416 162 V172 M424 162 V172"
          strokeWidth="1"
        />
        {/* fern */}
        <path d="M300 288 C300 268 300 248 300 222 M300 222 Q296 212 304 210" />
        <path
          d="M300 232 l-10 -4 M300 232 l10 -4 M300 244 l-16 -4 M300 244 l16 -4 M300 256 l-20 -4 M300 256 l20 -4 M300 268 l-22 -4 M300 268 l22 -4 M300 280 l-22 -4 M300 280 l22 -4"
          strokeWidth="1"
        />
        {/* mushroom */}
        <path d="M394 252 C398 226 442 226 446 252 Z" />
        <path d="M412 252 L410 282 L430 282 L428 252" />
        <path
          d="M400 252 L404 258 M420 252 L420 260 M440 252 L436 258"
          strokeWidth="1"
        />
      </g>
      <g fill={INK}>
        <circle cx="326" cy="144" r="2" />
        <circle cx="442" cy="136" r="1.2" />
        <path d="M447 137 L456 140 L447 142 Z" />
      </g>
      <Kicker x={360} y={314} anchor="middle" size={11}>
        fish · bird · fern · fungus
      </Kicker>

      {/* Ecosystems */}
      <Label x={590} y={52} anchor="middle" size={18}>
        Ecosystems
      </Label>
      <Kicker x={590} y={72} anchor="middle">
        the variety of living places
      </Kicker>
      {/* forest */}
      <path
        d="M496 178 Q540 168 584 178"
        fill="none"
        stroke={INK}
        strokeWidth="1"
      />
      <Conifer x={522} base={176} h={44} />
      <Conifer x={546} base={174} h={56} />
      <Conifer x={568} base={176} h={40} />
      <Kicker x={540} y={198} anchor="middle" size={11}>
        forest
      </Kicker>
      {/* reef */}
      <g fill="none" stroke={INK}>
        <path d="M600 134 q10 -6 20 0 t20 0 t20 0 t20 0" strokeWidth="1" />
        <path d="M600 186 H680" strokeWidth="1" />
        <path
          d="M640 186 V166 M640 172 L630 160 M640 168 L652 156 M630 160 L624 150 M652 156 L658 146"
          strokeWidth="1.25"
        />
        <path
          d="M668 186 V176 M668 176 L660 168 M668 176 L676 166"
          strokeWidth="1.25"
        />
        <path
          d="M608 160 C614 152 626 152 632 160 C626 168 614 168 608 160 Z M608 160 L600 154 V166 Z"
          strokeWidth="1.25"
        />
      </g>
      <circle cx="627" cy="158" r="1.2" fill={INK} />
      <Kicker x={640} y={204} anchor="middle" size={11}>
        reef
      </Kicker>
      {/* desert */}
      <g fill="none" stroke={INK} strokeWidth="1.25">
        <path d="M540 290 H640" strokeWidth="1" />
        <path d="M584 290 V228 Q590 216 596 228 V290" />
        <path d="M584 266 H570 V246 Q577 234 584 246 V258" />
        <path d="M596 254 H610 V238 Q603 226 596 238 V246" />
        <circle cx="626" cy="236" r="8" />
        {Array.from({ length: 8 }, (_, i) => {
          const [x1, y1] = polar(626, 236, 11, i * 45);
          const [x2, y2] = polar(626, 236, 15, i * 45);
          return (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="1" />
          );
        })}
      </g>
      <Kicker x={590} y={308} anchor="middle" size={11}>
        desert
      </Kicker>
    </Canvas>
  );
}
