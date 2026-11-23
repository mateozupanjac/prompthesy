import { NextResponse } from "next/server";

import { aiEnabled, READING_MODEL, streamText } from "@/lib/ai/anthropic";
import {
  INTERPRET_REQUEST,
  readingSystemPrompt,
} from "@/lib/ai/reading-prompt";
import { getCurrentUser } from "@/lib/auth/session";
import { getReading, saveInterpretation } from "@/lib/readings";

// Interpretations being written in this process: a second request for the
// same reading (a reload, another tab) waits for the first instead of paying twice
const inFlight = new Map<string, Promise<string>>();

/** Streams the reading's interpretation, writing it the first time. */
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  }
  const { id } = await params;
  const reading = await getReading(id, user.id);

  if (!reading) {
    return NextResponse.json({ error: "Reading not found" }, { status: 404 });
  }
  const plain = (text: string) =>
    new Response(text, {
      headers: { "content-type": "text/plain; charset=utf-8" },
    });

  if (reading.interpretation) return plain(reading.interpretation);
  const pending = inFlight.get(id);

  if (pending) return plain(await pending);
  if (!aiEnabled) {
    return NextResponse.json(
      { error: "Interpretations are off" },
      { status: 503 },
    );
  }

  let settle!: {
    resolve: (text: string) => void;
    reject: (e: unknown) => void;
  };
  const done = new Promise<string>((resolve, reject) => {
    settle = { resolve, reject };
  });
  const forget = () => inFlight.delete(id);

  inFlight.set(id, done);
  void done.then(forget, forget);

  return streamText(
    {
      model: READING_MODEL,
      max_tokens: 1500,
      system: readingSystemPrompt(reading, "interpret"),
      messages: [{ role: "user", content: INTERPRET_REQUEST }],
    },
    async (text) => {
      await saveInterpretation(id, text);
      settle.resolve(text);
    },
    settle.reject,
  );
}
