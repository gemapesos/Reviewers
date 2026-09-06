import { ArrowMarker, Canvas, INK, Kicker, Label, MUTED } from "./primitives";

// Crystal flecks that mark igneous rock: inside the cone and around the chamber.
const IGNEOUS_FLECKS: Array<[number, number]> = [
  [135, 130],
  [190, 132],
  [110, 150],
  [135, 152],
  [200, 148],
  [222, 150],
  [92, 170],
  [120, 172],
  [140, 168],
  [72, 190],
  [100, 192],
  [128, 188],
  [52, 210],
  [84, 212],
  [112, 208],
  [136, 214],
  [190, 216],
  [230, 214],
  [270, 216],
  [34, 228],
  [70, 230],
  [104, 226],
  [146, 230],
  [178, 228],
  [214, 230],
  [250, 226],
  [290, 230],
  [20, 260],
  [60, 270],
  [110, 262],
  [170, 266],
  [220, 264],
  [30, 300],
  [90, 306],
  [150, 300],
  [210, 296],
  [24, 340],
  [66, 350],
  [20, 390],
  [44, 420],
  [30, 456],
  [70, 462],
  [130, 466],
  [190, 464],
];

const SEDIMENT_LAYERS = [312, 326, 340, 354, 368];
const METAMORPHIC_BANDS = [392, 408, 424, 440];

export function RockCycle() {
  return (
    <Canvas
      width={720}
      height={480}
      titleId="rock-cycle-title"
      title="The rock cycle in cross-section: magma cools into igneous rock at a volcano; weathering and erosion carry broken rock to the sea, where layers are buried into sedimentary rock; deeper heat and pressure make metamorphic rock; melting returns rock to magma and uplift raises deep rock back to the surface"
    >
      <defs>
        <ArrowMarker id="rock-arrow" />
      </defs>

      {/* Igneous texture and magma chamber */}
      <g fill={INK}>
        {IGNEOUS_FLECKS.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="1.1" />
        ))}
      </g>
      <ellipse cx="160" cy="400" rx="80" ry="42" fill={INK} />
      <path
        d="M153 360 L153 108 M167 360 L167 108"
        stroke={INK}
        strokeWidth="1.25"
      />
      <path
        d="M160 350 V124"
        stroke={INK}
        strokeWidth="1"
        strokeDasharray="4 4"
      />
      <path
        d="M160 122 L156 130 M160 122 L164 130"
        stroke={INK}
        strokeWidth="1"
        fill="none"
      />

      {/* Terrain: volcano, sea floor, uplifted hill */}
      <path
        d="M0 240 H10 L146 100 L153 108 H167 L176 100 L330 236 L380 280 L440 300 H560 L600 246 L650 200 L700 190 L720 195"
        fill="none"
        stroke={INK}
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Lava on the flank and a puff of ash */}
      <path
        d="M178 103 L226 145"
        stroke={INK}
        strokeWidth="2.25"
        strokeLinecap="round"
      />
      <g fill="none" stroke={INK} strokeWidth="1">
        <circle cx="163" cy="80" r="6" />
        <circle cx="173" cy="66" r="8" />
      </g>

      {/* Sea */}
      <path
        d="M330 246 Q350 240 370 246 T410 246 T450 246 T490 246 T530 246 T570 246 T600 246"
        fill="none"
        stroke={INK}
        strokeWidth="2.25"
      />
      <g fill={MUTED}>
        {[
          [352, 252],
          [368, 262],
          [392, 274],
          [416, 286],
          [452, 294],
          [490, 296],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" />
        ))}
      </g>

      {/* Sedimentary layers and metamorphic bands */}
      <g fill="none" stroke={MUTED} strokeWidth="1">
        {SEDIMENT_LAYERS.map((y, i) => (
          <path
            key={y}
            d={`M${386 + i * 4} ${y} C480 ${y - 2} 560 ${y + 2} 700 ${y}`}
          />
        ))}
        {METAMORPHIC_BANDS.map((y) => (
          <path
            key={y}
            d={`M380 ${y} C420 ${y - 8} 460 ${y + 8} 500 ${y} S580 ${y - 8} 620 ${y} S680 ${y + 8} 700 ${y}`}
          />
        ))}
      </g>

      {/* Processes */}
      <g fill="none" stroke={INK} strokeWidth="1.25">
        <path d="M208 112 L328 218" markerEnd="url(#rock-arrow)" />
        <path d="M500 306 V386" markerEnd="url(#rock-arrow)" />
        <path d="M400 462 L208 436" markerEnd="url(#rock-arrow)" />
        <path d="M712 440 V180" markerEnd="url(#rock-arrow)" />
      </g>

      {/* Rock types */}
      <Label x={222} y={182} anchor="middle" size={18}>
        Igneous
      </Label>
      <Kicker x={230} y={204} anchor="middle">
        cools and hardens
      </Kicker>
      <Label x={368} y={330} anchor="end" size={18}>
        Sedimentary
      </Label>
      <Kicker x={368} y={348} anchor="end">
        cemented layers
      </Kicker>
      <Label x={368} y={412} anchor="end" size={18}>
        Metamorphic
      </Label>
      <Kicker x={368} y={430} anchor="end">
        remade deep down
      </Kicker>

      {/* Process labels */}
      <Label x={300} y={150}>
        Weathering and erosion
      </Label>
      <Kicker x={300} y={168}>
        broken rock washes to the sea
      </Kicker>
      <Label x={500} y={270} anchor="middle">
        Burial
      </Label>
      <Kicker x={500} y={288} anchor="middle">
        pressed and heated
      </Kicker>
      <Label x={412} y={466}>
        Melting
      </Label>
      <Label x={704} y={290} anchor="end">
        Uplift
      </Label>
    </Canvas>
  );
}
