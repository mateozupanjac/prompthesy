import "server-only";

import {
  castFromLines,
  castWithCoins,
  isLineValue,
  randomSeed,
  seededRandom,
  type LineValue,
} from "./iching/casting";
import prisma from "./prisma";

export type ReadingMethod = "3_coins" | "manual";

export type ReadingRequest = {
  method: ReadingMethod;
  question?: string | null;
  notes?: string | null;
  lines?: LineValue[]; // manual only: six values, bottom → top
};

export class InvalidReadingInput extends Error {}

const MAX_QUESTION = 1000;
const MAX_NOTES = 5000;

const optionalText = (value: unknown, field: string, max: number) => {
  if (value == null || value === "") return null;
  if (typeof value !== "string") {
    throw new InvalidReadingInput(`${field} must be a string`);
  }
  const trimmed = value.trim();

  if (trimmed.length > max) {
    throw new InvalidReadingInput(`${field} is longer than ${max} characters`);
  }

  return trimmed || null;
};

const validLines = (lines: unknown): LineValue[] => {
  if (
    !Array.isArray(lines) ||
    lines.length !== 6 ||
    !lines.every(isLineValue)
  ) {
    throw new InvalidReadingInput(
      "manual readings need lines: six values of 6, 7, 8 or 9 (bottom → top)",
    );
  }

  return lines;
};

/** Validates an untrusted request body (e.g. from POST /api/readings). */
export function parseReadingRequest(body: unknown): ReadingRequest {
  if (typeof body !== "object" || body === null) {
    throw new InvalidReadingInput("Body must be a JSON object");
  }
  const { method, question, notes, lines } = body as Record<string, unknown>;

  if (method !== "3_coins" && method !== "manual") {
    throw new InvalidReadingInput('method must be "3_coins" or "manual"');
  }

  const input: ReadingRequest = {
    method,
    question: optionalText(question, "question", MAX_QUESTION),
    notes: optionalText(notes, "notes", MAX_NOTES),
  };

  if (method === "manual") input.lines = validLines(lines);

  return input;
}

const hexagramSummary = {
  id: true,
  name: true,
  hanzi: true,
  pinyin: true,
  binary: true,
} as const;

export async function createReading(userId: string, input: ReadingRequest) {
  // The seed is always generated server-side: accepting one from the client
  // would let it pick the outcome. It's stored so the tosses can be audited.
  const seed = input.method === "3_coins" ? randomSeed() : null;
  const cast =
    seed !== null
      ? castWithCoins(seededRandom(seed))
      : castFromLines(validLines(input.lines));

  return prisma.reading.create({
    data: {
      method: input.method,
      seed,
      tossesJson: cast.lines,
      movingLines: cast.movingLines,
      baseHexagramId: cast.baseHexagramId,
      resultHexagramId: cast.resultHexagramId,
      question: input.question ?? null,
      notes: input.notes ?? null,
      userId,
    },
    omit: { seed: true, userId: true },
    include: {
      baseHexagram: { select: hexagramSummary },
      resultHexagram: { select: hexagramSummary },
    },
  });
}

export type CreatedReading = Awaited<ReturnType<typeof createReading>>;

const hexagramWithContent = {
  include: {
    lines: { orderBy: { number: "asc" } },
    upperTrigram: true,
    lowerTrigram: true,
  },
} as const;

/** One of the user's readings, or null if it doesn't exist or isn't theirs. */
// TODO: also open readings through a ShareLink token
export async function getReading(id: string, userId: string) {
  return prisma.reading.findFirst({
    where: { id, userId },
    omit: { seed: true, userId: true },
    include: {
      baseHexagram: hexagramWithContent,
      resultHexagram: hexagramWithContent,
    },
  });
}

export type ReadingWithContent = NonNullable<
  Awaited<ReturnType<typeof getReading>>
>;

export const MAX_NOTE = MAX_NOTES;

/** Replaces the reader's own note on a reading; false if it isn't theirs. */
export async function saveNote(id: string, userId: string, note: unknown) {
  const notes = optionalText(note, "note", MAX_NOTES);
  const { count } = await prisma.reading.updateMany({
    where: { id, userId },
    data: { notes },
  });

  return count === 1;
}

/** Saves the interpretation unless one was saved first (two tabs, a reload). */
export async function saveInterpretation(id: string, interpretation: string) {
  await prisma.reading.updateMany({
    where: { id, interpretation: null },
    data: { interpretation },
  });
}

/** The user's readings, newest first. */
export async function listReadings(userId: string) {
  return prisma.reading.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      createdAt: true,
      question: true,
      movingLines: true,
      baseHexagram: { select: hexagramSummary },
      resultHexagram: { select: hexagramSummary },
    },
  });
}
