import {
  ArrowMarker,
  Canvas,
  INK,
  Kicker,
  Label,
  MUTED,
  polar,
} from "./primitives";

const CX = 280;
const CY = 250;
const R = 150; // photosphere
const R_CONVECTIVE = 146; // inner edge of the thin photosphere shell
const R_RADIATIVE = 96;
const R_CORE = 42;
const R_CHROMOSPHERE = 157;
const R_CORONA = 180;

// The wedge cut out of the disk, in screen degrees (clockwise from +x).
const WEDGE_START = -25;
const WEDGE_END = 75;

/** Arc of a circle centred on the Sun, drawn clockwise from `a1` to `a2`. */
function arc(r: number, a1: number, a2: number): string {
  const [x1, y1] = polar(CX, CY, r, a1);
  const [x2, y2] = polar(CX, CY, r, a2);
  const large = a2 - a1 > 180 ? 1 : 0;
  return `M${x1} ${y1} A${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
}

function radial(rInner: number, rOuter: number, a: number) {
  const [x1, y1] = polar(CX, CY, rInner, a);
  const [x2, y2] = polar(CX, CY, rOuter, a);
  return { x1, y1, x2, y2 };
}

/** Leader from a point inside the cutaway out to the label column. */
function Leader({ r, a, y }: { r: number; a: number; y: number }) {
  const [x1, y1] = polar(CX, CY, r, a);
  return <line x1={x1} y1={y1} x2={470} y2={y} stroke={INK} strokeWidth="1" />;
}

const RADIATION_ANGLES = [-14, 9, 43, 63];
const CONVECTION_ANGLES = [1, 38, 60];
const WIND_ANGLES = [170, 180, 190];

export function SunLayers() {
  const [coreX1, coreY1] = polar(CX, CY, R_CORE, WEDGE_START);
  const [coreX2, coreY2] = polar(CX, CY, R_CORE, WEDGE_END);
  const edgeA = radial(0, R, WEDGE_START);
  const edgeB = radial(0, R, WEDGE_END);
  const [photoX, photoY] = polar(CX, CY, R, 88);
  const [promX1, promY1] = polar(CX, CY, R, 203);
  const [promX2, promY2] = polar(CX, CY, R, 227);
  const [promC1x, promC1y] = polar(CX, CY, 228, 191);
  const [promC2x, promC2y] = polar(CX, CY, 228, 239);
  const chromoLeader = radial(R_CHROMOSPHERE, 205, 305);

  return (
    <Canvas
      width={720}
      height={480}
      titleId="sun-layers-title"
      title="Cutaway of the Sun showing the core, radiative zone, convective zone, and photosphere, with the chromosphere, corona, sunspots, a flare, a prominence, and the solar wind outside"
    >
      <defs>
        <ArrowMarker id="sun-arrow" />
      </defs>

      {/* Outer atmosphere: chromosphere and corona, open where the wedge is cut. */}
      <path
        d={arc(R_CHROMOSPHERE, 100, 330)}
        fill="none"
        stroke={MUTED}
        strokeWidth="1"
      />
      <path
        d={arc(R_CORONA, 100, 295)}
        fill="none"
        stroke={MUTED}
        strokeWidth="1"
        strokeDasharray="3 5"
      />

      {/* Photosphere: the visible surface. */}
      <circle
        cx={CX}
        cy={CY}
        r={R}
        fill="none"
        stroke={INK}
        strokeWidth="2.25"
      />

      {/* Cut faces of the wedge and the layers they reveal. */}
      <g fill="none" stroke={INK} strokeWidth="1.25">
        <line {...edgeA} />
        <line {...edgeB} />
        <path d={arc(R_RADIATIVE, WEDGE_START, WEDGE_END)} />
        <path d={arc(R_CONVECTIVE, WEDGE_START, WEDGE_END)} strokeWidth="1" />
      </g>
      <path
        d={`M${CX} ${CY} L${coreX1} ${coreY1} A${R_CORE} ${R_CORE} 0 0 1 ${coreX2} ${coreY2} Z`}
        fill={INK}
      />
      <g stroke={MUTED} strokeWidth="1" strokeDasharray="3 3">
        {RADIATION_ANGLES.map((a) => (
          <line key={a} {...radial(50, 88, a)} />
        ))}
      </g>
      <g fill="none" stroke={INK} strokeWidth="1.25">
        {CONVECTION_ANGLES.map((a) => (
          <g key={a} transform={`rotate(${a} ${CX} ${CY})`}>
            <path
              d={`M${CX + 139} ${CY} A18 9 0 1 1 ${CX + 136.6} ${CY - 4.5}`}
              markerEnd="url(#sun-arrow)"
            />
          </g>
        ))}
      </g>

      {/* Surface features on the part of the disk we still see. */}
      <g>
        <ellipse
          cx="270"
          cy="362"
          rx="12"
          ry="8.5"
          fill="none"
          stroke={MUTED}
          strokeWidth="1"
        />
        <ellipse cx="270" cy="362" rx="6.5" ry="4.5" fill={INK} />
        <ellipse
          cx="247"
          cy="350"
          rx="7.5"
          ry="5.5"
          fill="none"
          stroke={MUTED}
          strokeWidth="1"
        />
        <ellipse cx="247" cy="350" rx="4" ry="3" fill={INK} />
      </g>
      <path
        d={`M${promX1} ${promY1} C${promC1x} ${promC1y} ${promC2x} ${promC2y} ${promX2} ${promY2}`}
        fill="none"
        stroke={INK}
        strokeWidth="1.25"
      />
      <g stroke={INK} strokeWidth="1.25" strokeLinecap="round">
        <line {...radial(152, 186, 238)} />
        <line {...radial(152, 198, 243)} />
        <line {...radial(152, 198, 248)} />
        <line {...radial(152, 186, 253)} />
      </g>
      <g stroke={INK} strokeWidth="1">
        {WIND_ANGLES.map((a) => (
          <line key={a} {...radial(192, 215, a)} markerEnd="url(#sun-arrow)" />
        ))}
      </g>

      {/* Leaders from each layer to the label column. */}
      <Leader r={36} a={10} y={203} />
      <Leader r={70} a={25} y={265} />
      <Leader r={120} a={22} y={327} />
      <line
        x1={photoX}
        y1={photoY}
        x2={470}
        y2={389}
        stroke={INK}
        strokeWidth="1"
      />
      <line x1="270" y1="374" x2="262" y2="438" stroke={INK} strokeWidth="1" />
      <line {...chromoLeader} stroke={INK} strokeWidth="1" />
      <line x1={CX} y1={56} x2={CX} y2={67} stroke={INK} strokeWidth="1" />

      <Label x={478} y={208} size={18}>
        Core
      </Label>
      <Kicker x={478} y={226}>
        nuclear fusion makes the energy
      </Kicker>
      <Label x={478} y={270} size={18}>
        Radiative zone
      </Label>
      <Kicker x={478} y={288}>
        energy moves out as radiation
      </Kicker>
      <Label x={478} y={332} size={18}>
        Convective zone
      </Label>
      <Kicker x={478} y={350}>
        hot plasma rises, cooler sinks
      </Kicker>
      <Label x={478} y={394} size={18}>
        Photosphere
      </Label>
      <Kicker x={478} y={412}>
        the visible surface
      </Kicker>

      <Kicker x={CX} y={52} anchor="middle">
        Corona
      </Kicker>
      <Kicker x={404} y={86}>
        Chromosphere
      </Kicker>
      <Kicker x={193} y={58} anchor="middle">
        Flare
      </Kicker>
      <Kicker x={96} y={108} anchor="end">
        Prominence
      </Kicker>
      <Kicker x={78} y={312} anchor="middle">
        Solar wind
      </Kicker>
      <Kicker x={262} y={454} anchor="middle">
        Sunspots
      </Kicker>
    </Canvas>
  );
}
