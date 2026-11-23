import clsx from "clsx";

import {
  GLYPH_HEIGHT,
  GLYPH_WIDTH,
  HexagramBars,
  lineCentre,
} from "@/components/iching/hexagram-glyph";
import { englishName } from "@/lib/iching/names";

type Trigram = { hanzi: string; name: string };

type HexagramSummary = {
  id: number;
  hanzi: string;
  pinyin: string;
  name: string;
  binary: string;
  upperTrigram: Trigram;
  lowerTrigram: Trigram;
};

// Room between the two hexagrams, where each changing line crosses over
const GAP = 80;

const listLines = (lines: number[]) =>
  lines.length === 1
    ? `Line ${lines[0]} changes`
    : `Lines ${lines.slice(0, -1).join(", ")} and ${lines.at(-1)} change`;

/**
 * The cast at a glance: where the situation stands (本卦) and where it leads
 * (之卦). Each changing line, cinnabar, crosses to the second hexagram and
 * settles there as its opposite; this plays once as the page opens.
 */
export function ReadingHero({
  base,
  result,
  movingLines,
}: {
  base: HexagramSummary;
  result: HexagramSummary;
  movingLines: number[];
}) {
  const changes = result.id !== base.id;
  const width = changes ? GLYPH_WIDTH * 2 + GAP : GLYPH_WIDTH;

  return (
    <div className="mx-auto w-full max-w-[500px]">
      <svg
        aria-hidden
        className={clsx(
          "mx-auto block text-silk",
          changes ? "w-full" : "w-[30%]",
        )}
        viewBox={`0 0 ${width} ${GLYPH_HEIGHT}`}
      >
        <HexagramBars binary={base.binary} movingLines={movingLines} />
        {changes && (
          <>
            {movingLines.map((position, i) => (
              <line
                key={position}
                className="change-cross"
                pathLength={1}
                stroke="#C2321F"
                strokeOpacity={0.75}
                strokeWidth={0.6}
                style={{ animationDelay: `${500 + i * 160}ms` }}
                x1={GLYPH_WIDTH + 8}
                x2={GLYPH_WIDTH + GAP - 8}
                y1={lineCentre(position)}
                y2={lineCentre(position)}
              />
            ))}
            <g className="change-arrive">
              <HexagramBars
                binary={result.binary}
                lineClassName={(p) =>
                  movingLines.includes(p) ? "change-settle" : undefined
                }
                x={GLYPH_WIDTH + GAP}
              />
            </g>
          </>
        )}
      </svg>

      {/* On phones the middle column is too narrow: titles align to the outer
          edge of their hexagram, and the changing lines go underneath */}
      <div
        className={clsx(
          "mt-hex-4 grid items-start gap-x-hex-3",
          changes
            ? "grid-cols-2 sm:grid-cols-[60fr_80fr_60fr] sm:gap-x-0"
            : "text-center",
        )}
      >
        <HexagramTitle
          caption="Where you stand"
          className={
            changes
              ? "items-start text-left sm:items-center sm:text-center"
              : undefined
          }
          hexagram={base}
          label="本卦"
        />
        {changes && (
          <>
            <p className="order-last col-span-2 mt-hex-4 text-center text-sm text-bone sm:order-none sm:col-span-1 sm:mt-0 sm:px-hex-1 sm:pt-hex-1">
              {listLines(movingLines)}
            </p>
            <HexagramTitle
              caption="Where it leads"
              className="change-arrive items-end text-right sm:items-center sm:text-center"
              hexagram={result}
              label="之卦"
            />
          </>
        )}
      </div>

      {!changes && (
        <p className="mt-hex-4 text-center text-[15px] text-bone">
          No lines are changing: the situation is settled.
        </p>
      )}
    </div>
  );
}

function HexagramTitle({
  hexagram,
  label,
  caption,
  className,
}: {
  hexagram: HexagramSummary;
  label: string;
  caption: string;
  className?: string;
}) {
  return (
    <div className={clsx("flex flex-col", className ?? "items-center")}>
      <p className="text-sm text-bone">
        <span className="font-hanzi" lang="zh-Hant">
          {label}
        </span>{" "}
        {caption}
      </p>
      <p className="mt-hex-2 flex items-baseline gap-hex-2">
        <span className="text-[15px] text-bone tabular-nums">
          {hexagram.id}
        </span>
        <span className="font-hanzi text-4xl text-silk" lang="zh-Hant">
          {hexagram.hanzi}
        </span>
      </p>
      <h2 className="mt-hex-1 text-lg leading-snug text-silk">
        {englishName(hexagram.name)}
      </h2>
      <p className="text-[15px] italic text-bone">{hexagram.pinyin}</p>
      {/* Upper trigram above the lower, as they sit in the hexagram */}
      <p className="mt-hex-2 flex flex-col text-[15px] leading-snug text-bone">
        <TrigramName trigram={hexagram.upperTrigram} />
        <span className="sr-only"> over </span>
        <TrigramName trigram={hexagram.lowerTrigram} />
      </p>
    </div>
  );
}

/** "Li – Fire" → 離 Fire: the image each half of the hexagram stands for */
function TrigramName({ trigram }: { trigram: Trigram }) {
  return (
    <span className="whitespace-nowrap">
      <span className="font-hanzi" lang="zh-Hant">
        {trigram.hanzi}
      </span>{" "}
      {englishName(trigram.name)}
    </span>
  );
}
