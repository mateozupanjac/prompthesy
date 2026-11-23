import clsx from "clsx";
import NextLink from "next/link";
import { notFound } from "next/navigation";

import { ReadingDialogue } from "@/components/reading/reading-dialogue";
import { ReadingHero } from "@/components/reading/reading-hero";
import { ReadingNote } from "@/components/reading/reading-note";
import { ReadingScroll } from "@/components/reading/reading-scroll";
import { ReadingText } from "@/components/reading/reading-text";
import { RingBackdrop } from "@/components/reading/ring-backdrop";
import { aiEnabled } from "@/lib/ai/anthropic";
import { requireUser } from "@/lib/auth/session";
import { getConversation } from "@/lib/conversation";
import { getReading, MAX_NOTE } from "@/lib/readings";

export const metadata = { title: "Reading" };

const date = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const ring =
  "outline-none focus-visible:ring-2 focus-visible:ring-huang focus-visible:ring-offset-4 focus-visible:ring-offset-xuan";

export default async function ReadingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const [reading, conversation] = await Promise.all([
    getReading(id, user.id),
    aiEnabled ? getConversation(id, user.id) : [],
  ]);

  if (!reading) notFound();
  const base = reading.baseHexagram;
  const result = reading.resultHexagram;

  return (
    <article className="pb-hex-16">
      {/* As tall as the ring, so it sits clear of the header with the question
          and hero centred inside it. Sideways the ring overflows narrow
          screens; clip it there only */}
      <div className="relative flex min-h-[800px] flex-col justify-center overflow-x-clip px-hex-4 py-hex-8 lg:min-h-[1120px]">
        <RingBackdrop
          baseBinary={base.binary}
          className="pointer-events-none absolute left-1/2 top-1/2 w-[780px] max-w-none lg:w-[1040px] -translate-x-1/2 -translate-y-1/2"
          resultBinary={result.binary}
        />
        <div className="relative">
          <header className="text-center">
            <h1 className="mx-auto max-w-[24ch] font-noto-display text-3xl font-light leading-snug text-silk sm:text-4xl">
              {reading.question ?? "A question held in mind"}
            </h1>
            <p className="mt-hex-2 text-[15px] text-bone">
              <time dateTime={reading.createdAt.toISOString()}>
                {date.format(reading.createdAt)}
              </time>
            </p>
          </header>

          <div className="mt-hex-6">
            <ReadingHero
              base={base}
              movingLines={reading.movingLines}
              result={result}
            />
          </div>
        </div>
      </div>

      <div className="mx-auto mt-hex-8 w-full max-w-[1240px] px-hex-4 lg:px-hex-8">
        <ReadingScroll
          base={base}
          movingLines={reading.movingLines}
          result={result}
        >
          <ReadingText reading={reading} />

          {aiEnabled && (
            <div className="mt-hex-16">
              <ReadingDialogue
                initialInterpretation={reading.interpretation}
                initialMessages={conversation}
                readingId={reading.id}
              />
            </div>
          )}

          <div className="mt-hex-16 border-t border-bone/20 pt-hex-12">
            <ReadingNote
              initialNote={reading.notes}
              maxLength={MAX_NOTE}
              readingId={reading.id}
            />
          </div>

          <nav
            aria-label="After this reading"
            className="mt-hex-12 flex flex-wrap items-center gap-x-hex-6 gap-y-hex-3"
          >
            <NextLink
              className={clsx(
                "inline-flex h-12 items-center rounded-heaven bg-huang px-hex-8 text-[17px] text-xuan transition-colors hover:bg-[#D6A93C]",
                ring,
              )}
              href="/"
            >
              Cast again
            </NextLink>
            <NextLink
              className={clsx(
                "text-[17px] text-bone underline-offset-4 hover:text-silk hover:underline",
                ring,
              )}
              href="/readings"
            >
              All readings
            </NextLink>
          </nav>
        </ReadingScroll>
      </div>
    </article>
  );
}
