import type { ReadingWithContent } from "@/lib/readings";

import { describe, expect, it } from "vitest";

import { readingSystemPrompt } from "./reading-prompt";

const trigram = (hanzi: string, name: string) => ({ hanzi, name });
const hexagram = (
  id: number,
  hanzi: string,
  name: string,
  footnote: string,
) => ({
  id,
  hanzi,
  name,
  pinyin: "x",
  binary: "000000",
  judgment: `Judgment of ${id}`,
  imageText: null,
  comment: `Commentary of ${id}`,
  footnote,
  upperTrigram: trigram("離", "Li – Fire"),
  lowerTrigram: trigram("艮", "Gen – Mountain"),
  lines: [1, 2, 3, 4, 5, 6].map((number) => ({
    number,
    text: `${number === 2 ? "Second" : "Other"}: text of line ${number}`,
  })),
});

const reading = (movingLines: number[], resultId: number) =>
  ({
    question: "Što me čeka?",
    movingLines,
    tossesJson: [1, 2, 3, 4, 5, 6].map((position) => ({
      position,
      value: movingLines.includes(position) ? 6 : 7,
    })),
    baseHexagram: hexagram(56, "旅", "Lü – The Wanderer", "Unchanging 56"),
    resultHexagram:
      resultId === 56
        ? hexagram(56, "旅", "Lü – The Wanderer", "Unchanging 56")
        : hexagram(18, "蠱", "Gu – Work on Decay", "Unchanging 18"),
  }) as unknown as ReadingWithContent;

describe("readingSystemPrompt", () => {
  it("gives the changing lines and the hexagram they lead to", () => {
    const prompt = readingSystemPrompt(reading([2], 18), "interpret");

    expect(prompt).toContain("<question>Što me čeka?</question>");
    expect(prompt).toContain("Present hexagram: 56 旅 (x), The Wanderer");
    expect(prompt).toContain(
      "- Line 2 (old yin, becoming yang): text of line 2",
    );
    expect(prompt).not.toContain("text of line 3");
    expect(prompt).toContain("Hexagram the lines change into: 18 蠱");
    expect(prompt).not.toContain("Unchanging");
    expect(prompt).toContain("Now write the interpretation");
  });

  it("adds the unchanging note when no lines change", () => {
    const prompt = readingSystemPrompt(reading([], 56), "converse");

    expect(prompt).toContain("Changing lines: none");
    expect(prompt).not.toContain("Hexagram the lines change into");
    expect(prompt).toContain("Note for this kind of reading: Unchanging 56");
    expect(prompt).toContain("answer the person's follow-up questions");
  });
});
