import type { CastLine } from "@/lib/iching/casting";
import type { ReadingWithContent } from "@/lib/readings";

import clsx from "clsx";

import { footnoteApplies } from "@/lib/iching/footnote";
import { englishName, lineText } from "@/lib/iching/names";

type Hexagram = ReadingWithContent["baseHexagram"];

const LINE_NAMES: Record<number, string> = { 6: "old yin", 9: "old yang" };

/**
 * The texts of the reading in the order it unfolds: where you stand (本卦),
 * what is changing (變), where it leads (之卦). Each part and each changing
 * line carries a `data-stage` that the following glyph tracks.
 */
export function ReadingText({ reading }: { reading: ReadingWithContent }) {
  const base = reading.baseHexagram;
  const result = reading.resultHexagram;
  const casts = reading.tossesJson as CastLine[];
  const moving = base.lines.filter((l) =>
    reading.movingLines.includes(l.number),
  );
  const movingCount = reading.movingLines.length;
  const footnote = footnoteApplies(base.id, movingCount) && base.footnote && (
    <Passage
      title={
        movingCount === 0
          ? "With no changing lines"
          : "With all six lines changing"
      }
    >
      {base.footnote}
    </Passage>
  );

  return (
    <div className="flex flex-col gap-hex-16">
      <Movement
        hanzi={base.hanzi}
        hexagram={base}
        numeral={movingCount ? "I" : undefined}
        stage="base"
        title="Where you stand"
      >
        <HexagramPassages hexagram={base} />
        {movingCount === 0 && footnote}
      </Movement>

      {movingCount > 0 && (
        <Movement
          change
          hanzi="變"
          numeral="II"
          stage="change"
          title="What is changing"
        >
          {moving.map((line) => {
            const value = casts.find((c) => c.position === line.number)?.value;

            return (
              <div key={line.number} data-stage={`line-${line.number}`}>
                <Passage
                  change
                  title={`Line ${line.number}${value ? `, ${LINE_NAMES[value]}` : ""}`}
                >
                  {lineText(line.text)}
                </Passage>
              </div>
            );
          })}
          {footnote}
        </Movement>
      )}

      {result.id !== base.id && (
        <Movement
          hanzi={result.hanzi}
          hexagram={result}
          numeral="III"
          stage="result"
          title="Where it leads"
        >
          <HexagramPassages hexagram={result} />
        </Movement>
      )}
    </div>
  );
}

function Movement({
  stage,
  hanzi,
  numeral,
  title,
  hexagram,
  change = false,
  children,
}: {
  stage: string;
  hanzi: string;
  /** Only when the reading has more than one part */
  numeral?: string;
  title: string;
  hexagram?: Hexagram;
  /** The part about change: its character is cinnabar */
  change?: boolean;
  children: React.ReactNode;
}) {
  const id = `movement-${stage}`;

  return (
    <section aria-labelledby={id} data-stage={stage}>
      <div className="flex items-end gap-hex-4">
        <span
          aria-hidden
          className={clsx(
            "font-hanzi text-[88px] leading-[0.9] sm:text-[112px]",
            change ? "text-cinnabar" : "text-huang",
          )}
          lang="zh-Hant"
        >
          {hanzi}
        </span>
        <div className="pb-hex-1">
          <h2
            className="font-noto-display text-2xl font-light text-silk sm:text-3xl"
            id={id}
          >
            {numeral && (
              <span className="mr-hex-2 text-bone tabular-nums">{numeral}</span>
            )}
            {title}
          </h2>
          {hexagram && (
            <p className="mt-hex-1 text-[17px] text-bone">
              <span className="tabular-nums">{hexagram.id}</span>{" "}
              <span className="font-hanzi" lang="zh-Hant">
                {hexagram.hanzi}
              </span>{" "}
              {englishName(hexagram.name)}
            </p>
          )}
        </div>
      </div>
      <div className="mt-hex-6 flex flex-col gap-hex-6">{children}</div>
    </section>
  );
}

function HexagramPassages({ hexagram }: { hexagram: Hexagram }) {
  return (
    <>
      <Passage title="Judgment">{hexagram.judgment}</Passage>
      {hexagram.imageText && (
        <Passage title="Image">{hexagram.imageText}</Passage>
      )}
      {hexagram.comment && (
        <Passage title="Commentary">{hexagram.comment}</Passage>
      )}
    </>
  );
}

function Passage({
  title,
  change = false,
  children,
}: {
  title: string;
  /** A changing line: marked with a short cinnabar bar, like the line itself */
  change?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="flex items-center gap-hex-2 text-[15px] text-bone">
        {change && <span aria-hidden className="h-[3px] w-hex-3 bg-cinnabar" />}
        {title}
      </h3>
      <p
        className={clsx(
          "mt-hex-1",
          change
            ? "text-[20px] leading-[1.65] text-silk sm:text-[22px]"
            : "text-[17px] leading-[1.75] text-silk/90",
        )}
      >
        {children}
      </p>
    </div>
  );
}
