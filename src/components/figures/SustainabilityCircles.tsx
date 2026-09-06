import { Canvas, INK, Kicker, Label } from "./primitives";

// Three equal circles on an equilateral triangle of centres. Radius 140,
// centres 150 apart, so each single-circle lens is 150 wide and the shared
// centre still has room for two lines of text.
const R = 140;
const TOP_Y = 160;
const BASE_Y = 289.9;

export function SustainabilityCircles() {
  return (
    <Canvas
      width={720}
      height={460}
      titleId="sustainability-circles-title"
      title="Sustainability as the overlap of three circles: economy, society, and environment"
    >
      <g fill="none" stroke={INK} strokeWidth="1.25">
        <circle cx="360" cy={TOP_Y} r={R} />
        <circle cx="285" cy={BASE_Y} r={R} />
        <circle cx="435" cy={BASE_Y} r={R} />
      </g>

      <Label x={360} y={92} anchor="middle" size={18}>
        Economy
      </Label>
      <Label x={233} y={356} anchor="middle" size={18}>
        Society
      </Label>
      <Label x={487} y={356} anchor="middle" size={18}>
        Environment
      </Label>

      <Label x={360} y={260} anchor="middle">
        Sustainable
      </Label>
      <Kicker x={360} y={278} anchor="middle">
        all three at once
      </Kicker>
    </Canvas>
  );
}
