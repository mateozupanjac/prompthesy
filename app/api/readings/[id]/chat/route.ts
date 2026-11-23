import { NextResponse } from "next/server";

import { aiEnabled, READING_MODEL, streamText } from "@/lib/ai/anthropic";
import {
  INTERPRET_REQUEST,
  readingSystemPrompt,
} from "@/lib/ai/reading-prompt";
import { getCurrentUser } from "@/lib/auth/session";
import {
  getConversation,
  MAX_MESSAGE,
  recentHistory,
  saveExchange,
} from "@/lib/conversation";
import { getReading } from "@/lib/readings";

/** Answers a follow-up question about the reading, streamed. */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  }
  if (!aiEnabled) {
    return NextResponse.json({ error: "Conversation is off" }, { status: 503 });
  }

  let message: unknown;

  try {
    ({ message } = await request.json());
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const question = typeof message === "string" ? message.trim() : "";

  if (!question || question.length > MAX_MESSAGE) {
    return NextResponse.json(
      { error: `message must be 1 to ${MAX_MESSAGE} characters` },
      { status: 400 },
    );
  }

  const { id } = await params;
  const reading = await getReading(id, user.id);

  if (!reading) {
    return NextResponse.json({ error: "Reading not found" }, { status: 404 });
  }
  if (!reading.interpretation) {
    return NextResponse.json(
      { error: "The interpretation isn't written yet" },
      { status: 409 },
    );
  }
  const history = recentHistory(await getConversation(id, user.id));

  // TODO: limit questions per user per day before going public
  return streamText(
    {
      model: READING_MODEL,
      max_tokens: 900,
      system: readingSystemPrompt(reading, "converse"),
      messages: [
        { role: "user", content: INTERPRET_REQUEST },
        { role: "assistant", content: reading.interpretation },
        ...history.map((m) => ({ role: m.role, content: m.content })),
        { role: "user", content: question },
      ],
    },
    (answer) => saveExchange(id, user.id, question, answer),
  );
}
