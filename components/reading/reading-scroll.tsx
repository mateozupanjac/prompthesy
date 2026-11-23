"use client";

import clsx from "clsx";
import { useEffect, useRef, useState } from "react";

import {
  GLYPH_HEIGHT,
  GLYPH_WIDTH,
  HexagramBars,
} from "@/components/iching/hexagram-glyph";

type HexagramMark = { id: number; hanzi: string; binary: string };

// A stage counts as being read once its top passes this share of the viewport
const READING_LINE = 0.4;
const STRIP_HEIGHT = 56;

/**
 * Lays the texts out beside a hexagram that follows the reader: it lights the
 * changing line being read and turns into the second hexagram for the last
 * part. On small screens it becomes a strip along the top.
 */
export function ReadingScroll({
  base,
  result,
  movingLines,
  children,
}: {
  base: HexagramMark;
  result: HexagramMark;
  movingLines: number[];
  children: React.ReactNode;
}) {
  const content = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState("base");
  // The strip on small screens shows only while the texts pass under it
  const [inTexts, setInTexts] = useState(false);

  useEffect(() => {
    const root = content.current;

    if (!root) return;
    const markers = Array.from(
      root.querySelectorAll<HTMLElement>("[data-stage]"),
    );
    let frame = 0;

    const update = () => {
      frame = 0;
      const line = window.innerHeight * READING_LINE;
      const current = markers.findLast(
        (m) => m.getBoundingClientRect().top < line,
      );

      setStage(current?.dataset.stage ?? "base");
      setInTexts(
        markers.length > 0 &&
          markers[0].getBoundingClientRect().top < 0 &&
          markers[markers.length - 1].getBoundingClientRect().bottom >
            STRIP_HEIGHT,
      );
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const leads = stage === "result";
  const reading = stage.startsWith("line-") ? Number(stage.slice(5)) : null;
  const current = leads ? result : base;
  const caption = leads
    ? "Where it leads"
    : reading
      ? `Line ${reading}`
      : stage === "change"
        ? "What is changing"
        : "Where you stand";

  const glyph = (className: string) => (
    <div aria-hidden className={clsx("relative", className)}>
      <svg
        className={clsx(
          "block w-full transition-opacity duration-700 motion-reduce:transition-none",
          leads && "opacity-0",
        )}
        viewBox={`0 0 ${GLYPH_WIDTH} ${GLYPH_HEIGHT}`}
      >
        <HexagramBars
          binary={base.binary}
          lineClassName={(p) =>
            clsx(
              "transition-[fill,opacity] duration-500 motion-reduce:transition-none",
              !movingLines.includes(p)
                ? reading
                  ? "fill-bone opacity-50"
                  : "fill-silk"
                : reading && reading !== p
                  ? "fill-cinnabar opacity-40"
                  : "fill-cinnabar",
            )
          }
        />
      </svg>
      <svg
        className={clsx(
          "absolute inset-0 block w-full transition-opacity duration-700 motion-reduce:transition-none",
          !leads && "opacity-0",
        )}
        viewBox={`0 0 ${GLYPH_WIDTH} ${GLYPH_HEIGHT}`}
      >
        <HexagramBars
          binary={result.binary}
          lineClassName={() => "fill-silk"}
        />
      </svg>
    </div>
  );

  const label = (
    <>
      <span className="text-bone tabular-nums">{current.id}</span>{" "}
      <span className="font-hanzi" lang="zh-Hant">
        {current.hanzi}
      </span>
    </>
  );

  return (
    <div className="lg:grid lg:grid-cols-[160px_minmax(0,640px)_160px] lg:justify-center lg:gap-hex-12">
      <div className="hidden lg:block">
        <div className="sticky top-hex-12 flex flex-col items-center gap-hex-3 pt-hex-2">
          {glyph("w-[72px]")}
          <p className="text-center text-lg text-silk">{label}</p>
          <p className="text-center text-[15px] text-bone">{caption}</p>
        </div>
      </div>

      <div
        aria-hidden={!inTexts}
        className={clsx(
          "fixed inset-x-0 top-0 z-30 flex items-center gap-hex-3 border-b border-bone/15 bg-xuan/90 px-hex-4 py-hex-2 backdrop-blur transition-[translate,opacity] duration-300 motion-reduce:transition-none lg:hidden",
          !inTexts && "pointer-events-none -translate-y-full opacity-0",
        )}
        style={{ height: STRIP_HEIGHT }}
      >
        {glyph("w-7")}
        <p className="text-[15px] text-silk">
          {label} <span className="ml-hex-1 text-bone">{caption}</span>
        </p>
      </div>

      <div ref={content} className="min-w-0">
        {children}
      </div>
    </div>
  );
}
