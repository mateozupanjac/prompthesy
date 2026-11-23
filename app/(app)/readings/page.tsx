import clsx from "clsx";
import NextLink from "next/link";

import { HexagramGlyph } from "@/components/iching/hexagram-glyph";
import { requireUser } from "@/lib/auth/session";
import { englishName } from "@/lib/iching/names";
import { listReadings } from "@/lib/readings";

export const metadata = { title: "Readings" };

const ring =
  "outline-none focus-visible:ring-2 focus-visible:ring-huang focus-visible:ring-offset-4 focus-visible:ring-offset-xuan";

const date = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export default async function ReadingsPage() {
  const user = await requireUser();
  const readings = await listReadings(user.id);

  return (
    <div className="mx-auto w-full max-w-[720px] px-hex-4 pb-hex-16 pt-hex-6">
      <h1 className="font-noto-display text-3xl font-light">Your readings</h1>

      {readings.length === 0 ? (
        <div className="mt-hex-6 flex flex-col items-start gap-hex-4">
          <p className="text-[17px] text-bone">
            Every question you ask is kept here, with its hexagram.
          </p>
          <NextLink
            className={clsx(
              "rounded-heaven bg-huang px-hex-6 py-hex-2 text-[17px] text-xuan transition-colors hover:bg-[#D6A93C]",
              ring,
            )}
            href="/"
          >
            Ask your first question
          </NextLink>
        </div>
      ) : (
        <ol className="mt-hex-6 border-t border-bone/20">
          {readings.map((reading) => {
            const base = reading.baseHexagram;
            const result = reading.resultHexagram;

            return (
              <li key={reading.id} className="border-b border-bone/20">
                <NextLink
                  className={clsx(
                    "-mx-hex-2 flex items-center gap-hex-4 px-hex-2 py-hex-3 transition-colors hover:bg-lacquer",
                    ring,
                  )}
                  href={`/readings/${reading.id}`}
                >
                  <HexagramGlyph
                    binary={base.binary}
                    className="w-9 text-silk"
                    movingLines={reading.movingLines}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[17px] text-silk">
                      {reading.question ?? "A question held in mind"}
                    </p>
                    <p className="mt-hex-1 truncate text-[15px] text-bone">
                      <span className="font-hanzi" lang="zh-Hant">
                        {base.hanzi}
                      </span>{" "}
                      {englishName(base.name)}
                      {result.id !== base.id && (
                        <>
                          {" "}
                          <span aria-hidden>→</span>
                          <span className="sr-only">changing to</span>{" "}
                          <span className="font-hanzi" lang="zh-Hant">
                            {result.hanzi}
                          </span>{" "}
                          {englishName(result.name)}
                        </>
                      )}
                    </p>
                  </div>
                  <time
                    className="hidden shrink-0 text-sm text-bone sm:block"
                    dateTime={reading.createdAt.toISOString()}
                  >
                    {date.format(reading.createdAt)}
                  </time>
                </NextLink>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
