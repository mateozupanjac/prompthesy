import clsx from "clsx";

// Six bars in a 60 × 56 box, line 1 at the bottom. Yin is broken in the
// middle. Moving lines turn cinnabar, the colour reserved for change.
export const GLYPH_WIDTH = 60;
export const GLYPH_HEIGHT = 56;
const BAR = 6;
const STEP = 10;
const YIN_GAP = 12;

/** Vertical centre of line 1..6 inside the glyph box. */
export const lineCentre = (position: number) => (6 - position) * STEP + BAR / 2;

/**
 * The bars of a hexagram as an SVG group, for drawing inside a larger SVG.
 * Static lines take the current text colour.
 */
export function HexagramBars({
  binary,
  movingLines = [],
  x = 0,
  lineClassName,
}: {
  binary: string;
  /** Positions 1..6 drawn in cinnabar */
  movingLines?: readonly number[];
  x?: number;
  /** Extra class for a line, by position 1..6 */
  lineClassName?: (position: number) => string | undefined;
}) {
  const half = (GLYPH_WIDTH - YIN_GAP) / 2;

  return (
    <g transform={x ? `translate(${x} 0)` : undefined}>
      {binary.split("").map((bit, i) => {
        const position = i + 1;
        const y = lineCentre(position) - BAR / 2;
        const fill = movingLines.includes(position)
          ? "#C2321F"
          : "currentColor";
        const className = lineClassName?.(position);

        return bit === "1" ? (
          <rect
            key={i}
            className={className}
            fill={fill}
            height={BAR}
            rx={1}
            width={GLYPH_WIDTH}
            y={y}
          />
        ) : (
          <g key={i} className={className} fill={fill}>
            <rect height={BAR} rx={1} width={half} y={y} />
            <rect
              height={BAR}
              rx={1}
              width={half}
              x={GLYPH_WIDTH - half}
              y={y}
            />
          </g>
        );
      })}
    </g>
  );
}

/** A hexagram drawn from its binary (bottom → top, "1" = yang). */
export function HexagramGlyph({
  binary,
  movingLines,
  label,
  className,
}: {
  binary: string;
  /** Positions 1..6 of moving lines */
  movingLines?: readonly number[];
  /** Accessible name; without one the glyph is decorative */
  label?: string;
  className?: string;
}) {
  return (
    <svg
      aria-hidden={label ? undefined : true}
      aria-label={label}
      className={clsx("shrink-0", className)}
      role={label ? "img" : undefined}
      viewBox={`0 0 ${GLYPH_WIDTH} ${GLYPH_HEIGHT}`}
    >
      <HexagramBars binary={binary} movingLines={movingLines} />
    </svg>
  );
}
