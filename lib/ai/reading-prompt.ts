import type { CastLine } from "@/lib/iching/casting";
import type { ReadingWithContent } from "@/lib/readings";

import { footnoteApplies } from "../iching/footnote";
import { englishName, lineText } from "../iching/names";

type Hexagram = ReadingWithContent["baseHexagram"];

const GUIDANCE = `You are the reader at Prompthesy, where people consult the I Ching, the Book of Changes. Someone has cast a reading with three coins. You help them understand it in the light of their question, grounded in the texts of the reading given below.

How to read
- The present hexagram (本卦) describes the situation as it stands.
- The changing lines are the most specific counsel in a reading, so give them the most weight. A changing line is old yin (6) or old yang (9) and turns into its opposite.
- The hexagram the lines change into (之卦) shows where the situation is heading.
- With no changing lines the situation is settled: read the present hexagram as a whole.

How to write
- Speak to the person directly, and address their actual question from the start.
- The Changes counsel attitude, timing and conduct. They don't predict events: never state what will happen as fact, and don't promise outcomes.
- Be calm, clear and warm. No mystical filler, flattery or vague generalities; tie what you say to the texts.
- Write in the language the question is written in; with no question, write in English. Translate anything you quote from the texts into that language.
- Name a hexagram by number and name, with its characters the first time, e.g. "56 旅, The Wanderer".
- Plain paragraphs only: no headings, lists, bold or other formatting.
- If the question touches health, law, money or safety, offer the reading as reflection and suggest the right professional as well. If the person seems to be in danger or crisis, respond with care and encourage them to contact someone they trust or local emergency services.`;

const INTERPRET = `Now write the interpretation: four to six paragraphs, about 300 to 450 words. Begin with what the reading says to the question, go through the present hexagram, the changing lines and the hexagram they lead to, and end with one question or practice for the person to carry with them.`;

const CONVERSE = `You have already given the interpretation, earlier in this conversation. Now answer the person's follow-up questions about this reading, in one to three short paragraphs. If they ask something unrelated to the reading, answer briefly and lead back to it; if they want to ask the Changes something new, suggest casting a new reading.`;

/** The opening request, sent before the interpretation (the API's conversations start with the user). */
export const INTERPRET_REQUEST = "Please interpret my reading.";

const LINE_NAMES: Record<number, string> = {
  6: "old yin, becoming yang",
  9: "old yang, becoming yin",
};

function hexagramBlock(title: string, hexagram: Hexagram) {
  const upper = hexagram.upperTrigram;
  const lower = hexagram.lowerTrigram;

  return [
    `${title}: ${hexagram.id} ${hexagram.hanzi} (${hexagram.pinyin}), ${englishName(hexagram.name)}`,
    `Trigrams: ${upper.hanzi} ${englishName(upper.name)} above, ${lower.hanzi} ${englishName(lower.name)} below`,
    `Judgment: ${hexagram.judgment}`,
    hexagram.imageText && `Image: ${hexagram.imageText}`,
    hexagram.comment && `Commentary: ${hexagram.comment}`,
  ].filter(Boolean);
}

/** Everything the model knows about the reading: guidance, the cast and its texts. */
export function readingSystemPrompt(
  reading: ReadingWithContent,
  mode: "interpret" | "converse",
) {
  const base = reading.baseHexagram;
  const result = reading.resultHexagram;
  const casts = reading.tossesJson as CastLine[];
  const moving = base.lines.filter((l) =>
    reading.movingLines.includes(l.number),
  );
  const footnote =
    footnoteApplies(base.id, reading.movingLines.length) && base.footnote;

  const lines = [
    `<question>${reading.question ?? "(The person held a question in mind without writing it down.)"}</question>`,
    "",
    ...hexagramBlock("Present hexagram", base),
    "",
    moving.length === 0
      ? "Changing lines: none"
      : [
          "Changing lines:",
          ...moving.map((line) => {
            const value = casts.find((c) => c.position === line.number)?.value;

            return `- Line ${line.number} (${LINE_NAMES[value ?? 0] ?? "changing"}): ${lineText(line.text)}`;
          }),
        ].join("\n"),
    ...(result.id !== base.id
      ? ["", ...hexagramBlock("Hexagram the lines change into", result)]
      : []),
    ...(footnote ? ["", `Note for this kind of reading: ${footnote}`] : []),
  ];

  return [
    GUIDANCE,
    `<reading>\n${lines.join("\n")}\n</reading>`,
    mode === "interpret" ? INTERPRET : CONVERSE,
  ].join("\n\n");
}
