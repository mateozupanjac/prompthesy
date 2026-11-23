import clsx from "clsx";

import { HEXAGRAMS, hexagramBinary } from "@/lib/iching/canonical";
import { fuxiAngle } from "@/lib/iching/fuxi";

// The ring of 64 from the sign-in page, flat and quiet behind the reading:
// every hexagram in Fu Xi order, the two of this reading lit, and a cinnabar
// arc along the inside showing the way from one to the other.
const RADIUS = 360; // bottom line, nearest the centre
const STEP = 9;
const BAR = 24;
const YIN = 9.5;
const THICKNESS = 4.5;
const ARC_RADIUS = RADIUS - 16;
const SIZE = (RADIUS + 6 * STEP + 24) * 2;

const degrees = (radians: number) => (radians * 180) / Math.PI;

/** Point on a circle at a Fu Xi angle (counter-clockwise from the top). */
const at = (angle: number, radius: number) =>
  [-radius * Math.sin(angle), -radius * Math.cos(angle)] as const;

function Bars({ binary }: { binary: string }) {
  return binary.split("").map((bit, line) => {
    const y = -(RADIUS + line * STEP) - THICKNESS / 2;

    return bit === "1" ? (
      <rect key={line} height={THICKNESS} width={BAR} x={-BAR / 2} y={y} />
    ) : (
      <g key={line}>
        <rect height={THICKNESS} width={YIN} x={-BAR / 2} y={y} />
        <rect height={THICKNESS} width={YIN} x={BAR / 2 - YIN} y={y} />
      </g>
    );
  });
}

export function RingBackdrop({
  baseBinary,
  resultBinary,
  className,
}: {
  baseBinary: string;
  resultBinary: string;
  className?: string;
}) {
  const lit = new Set([baseBinary, resultBinary]);
  const from = fuxiAngle(baseBinary);
  const to = fuxiAngle(resultBinary);
  // The shorter way round
  const span = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  const [x1, y1] = at(from, ARC_RADIUS);
  const [x2, y2] = at(to, ARC_RADIUS);
  // Positive angles run counter-clockwise, which is sweep 0 in SVG
  const arc = `M ${x1} ${y1} A ${ARC_RADIUS} ${ARC_RADIUS} 0 0 ${span > 0 ? 0 : 1} ${x2} ${y2}`;

  // Below lg the ring is wider than the screen and only its top and bottom
  // show, so there it turns to bring the way between the two hexagrams to the top
  const turn = degrees(from + span / 2);

  return (
    <svg
      aria-hidden
      className={clsx("max-lg:rotate-(--ring-turn)", className)}
      style={{ "--ring-turn": `${turn}deg` } as React.CSSProperties}
      viewBox={`${-SIZE / 2} ${-SIZE / 2} ${SIZE} ${SIZE}`}
    >
      <circle
        fill="none"
        r={RADIUS - 8}
        stroke="#8A8178"
        strokeOpacity={0.12}
        strokeWidth={0.75}
      />
      <circle
        fill="none"
        r={RADIUS + 5 * STEP + 9}
        stroke="#8A8178"
        strokeOpacity={0.12}
        strokeWidth={0.75}
      />

      {HEXAGRAMS.map((hexagram) => {
        const binary = hexagramBinary(hexagram);
        const isLit = lit.has(binary);

        return (
          <g
            key={binary}
            fill={isLit ? "#E8DFC8" : "#8A8178"}
            fillOpacity={isLit ? 0.85 : 0.16}
            transform={`rotate(${-degrees(fuxiAngle(binary))})`}
          >
            <Bars binary={binary} />
          </g>
        );
      })}

      {span !== 0 && (
        <g className="ring-path">
          <path
            d={arc}
            fill="none"
            pathLength={1}
            stroke="#C2321F"
            strokeOpacity={0.7}
            strokeWidth={1.25}
          />
          <circle cx={x1} cy={y1} fill="#C2321F" r={2.5} />
          <circle cx={x2} cy={y2} fill="#C2321F" r={2.5} />
        </g>
      )}
    </svg>
  );
}
