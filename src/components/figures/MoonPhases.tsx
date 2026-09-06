import {
  ArrowMarker,
  Canvas,
  INK,
  Kicker,
  Label,
  MUTED,
  PAPER,
  polar,
} from "./primitives";

type Phase =
  | "new"
  | "waxing-crescent"
  | "first-quarter"
  | "waxing-gibbous"
  | "full"
  | "waning-gibbous"
  | "last-quarter"
  | "waning-crescent";

/** Outline of the shadowed part of a disk, as seen from the northern hemisphere. */
function shadowPath(
  cx: number,
  cy: number,
  r: number,
  phase: Phase,
): string | null {
  const top = `${cx} ${cy - r}`;
  const bottom = `${cx} ${cy + r}`;
  const a = Math.round(r * 0.55 * 10) / 10; // terminator half-width
  switch (phase) {
    case "new":
    case "full":
      return null;
    case "waxing-crescent":
      return `M${top} A${r} ${r} 0 0 0 ${bottom} A${a} ${r} 0 0 0 ${top} Z`;
    case "first-quarter":
      return `M${top} A${r} ${r} 0 0 0 ${bottom} Z`;
    case "waxing-gibbous":
      return `M${top} A${r} ${r} 0 0 0 ${bottom} A${a} ${r} 0 0 1 ${top} Z`;
    case "waning-gibbous":
      return `M${top} A${r} ${r} 0 0 1 ${bottom} A${a} ${r} 0 0 0 ${top} Z`;
    case "last-quarter":
      return `M${top} A${r} ${r} 0 0 1 ${bottom} Z`;
    case "waning-crescent":
      return `M${top} A${r} ${r} 0 0 1 ${bottom} A${a} ${r} 0 0 1 ${top} Z`;
  }
}

function Disk({
  cx,
  cy,
  r,
  phase,
}: {
  cx: number;
  cy: number;
  r: number;
  phase: Phase;
}) {
  const shadow = shadowPath(cx, cy, r, phase);
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={phase === "new" ? INK : PAPER} />
      {shadow ? <path d={shadow} fill={INK} /> : null}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={INK}
        strokeWidth="1.25"
      />
    </g>
  );
}

const EARTH_X = 330;
const EARTH_Y = 170;
const ORBIT_R = 112;

// Counter-clockwise from the new moon, as seen from above the North Pole.
const PHASES: Array<{ phase: Phase; angle: number; name: [string, string] }> = [
  { phase: "new", angle: 180, name: ["New", "moon"] },
  { phase: "waxing-crescent", angle: 135, name: ["Waxing", "crescent"] },
  { phase: "first-quarter", angle: 90, name: ["First", "quarter"] },
  { phase: "waxing-gibbous", angle: 45, name: ["Waxing", "gibbous"] },
  { phase: "full", angle: 0, name: ["Full", "moon"] },
  { phase: "waning-gibbous", angle: 315, name: ["Waning", "gibbous"] },
  { phase: "last-quarter", angle: 270, name: ["Last", "quarter"] },
  { phase: "waning-crescent", angle: 225, name: ["Waning", "crescent"] },
];

export function MoonPhases() {
  const [arcX1, arcY1] = polar(EARTH_X, EARTH_Y, ORBIT_R, 122);
  const [arcX2, arcY2] = polar(EARTH_X, EARTH_Y, ORBIT_R, 104);

  return (
    <Canvas
      width={720}
      height={450}
      titleId="moon-phases-title"
      title="The Moon's eight phases: above, the Moon's orbit around Earth lit by the Sun from the left, with the lit half always facing the Sun; below, how each position looks from Earth, from new moon through waxing crescent, first quarter, waxing gibbous, full moon, waning gibbous, last quarter, and waning crescent"
    >
      <defs>
        <ArrowMarker id="moon-arrow" />
      </defs>

      {/* Sun and its parallel light */}
      <circle
        cx="60"
        cy={EARTH_Y}
        r="26"
        fill="none"
        stroke={INK}
        strokeWidth="1.25"
      />
      <g stroke={INK} strokeWidth="1" strokeLinecap="round">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
          const [x1, y1] = polar(60, EARTH_Y, 33, a);
          const [x2, y2] = polar(60, EARTH_Y, 42, a);
          return <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} />;
        })}
      </g>
      <g stroke={INK} strokeWidth="1">
        {[110, 140, 170, 200, 230].map((y) => (
          <line
            key={y}
            x1="112"
            y1={y}
            x2="172"
            y2={y}
            markerEnd="url(#moon-arrow)"
          />
        ))}
      </g>
      <Kicker x={142} y={96} anchor="middle">
        sunlight
      </Kicker>

      {/* Orbit, direction of travel, Earth with its night side */}
      <circle
        cx={EARTH_X}
        cy={EARTH_Y}
        r={ORBIT_R}
        fill="none"
        stroke={MUTED}
        strokeWidth="1"
        strokeDasharray="3 5"
      />
      <path
        d={`M${arcX1} ${arcY1} A${ORBIT_R} ${ORBIT_R} 0 0 0 ${arcX2} ${arcY2}`}
        fill="none"
        stroke={INK}
        strokeWidth="1.25"
        markerEnd="url(#moon-arrow)"
      />
      <Disk cx={EARTH_X} cy={EARTH_Y} r={20} phase="last-quarter" />
      <path
        d="M318 160 C324 154 332 158 330 165 C328 171 322 174 316 170 Z M322 178 C326 176 330 178 328 183 C325 186 320 184 322 178 Z"
        fill={INK}
      />
      <Kicker x={EARTH_X} y={206} anchor="middle">
        Earth
      </Kicker>

      {/* Moon at eight points, always lit on the side facing the Sun */}
      {PHASES.map((item, i) => {
        const [mx, my] = polar(EARTH_X, EARTH_Y, ORBIT_R, item.angle);
        const [nx, ny] = polar(EARTH_X, EARTH_Y, ORBIT_R - 26, item.angle);
        return (
          <g key={item.phase}>
            <Disk cx={mx} cy={my} r={13} phase="last-quarter" />
            <Kicker x={nx} y={ny + 4} anchor="middle" size={11}>
              {i + 1}
            </Kicker>
          </g>
        );
      })}

      {/* Notes */}
      <Kicker x={500} y={112}>
        Seen from above the North Pole.
      </Kicker>
      <Kicker x={500} y={130}>
        The lit half always faces the Sun;
      </Kicker>
      <Kicker x={500} y={148}>
        what changes is how much of it
      </Kicker>
      <Kicker x={500} y={166}>
        we can see from Earth.
      </Kicker>
      <Kicker x={500} y={200}>
        The same face, the near side,
      </Kicker>
      <Kicker x={500} y={218}>
        stays turned toward Earth;
      </Kicker>
      <Kicker x={500} y={236}>
        the far side stays hidden.
      </Kicker>

      {/* How each position looks from Earth */}
      <Label x={24} y={330} size={14}>
        As seen from Earth
      </Label>
      {PHASES.map((item, i) => {
        const cx = 70 + i * 82;
        return (
          <g key={item.phase}>
            <Kicker x={cx} y={352} anchor="middle" size={11}>
              {i + 1}
            </Kicker>
            <Disk cx={cx} cy={382} r={22} phase={item.phase} />
            <Kicker x={cx} y={424} anchor="middle" size={11}>
              {item.name[0]}
            </Kicker>
            <Kicker x={cx} y={438} anchor="middle" size={11}>
              {item.name[1]}
            </Kicker>
          </g>
        );
      })}
    </Canvas>
  );
}
