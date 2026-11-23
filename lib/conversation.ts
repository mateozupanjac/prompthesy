import "server-only";

import prisma from "./prisma";

export type ConversationMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

export const MAX_MESSAGE = 2000;
// Follow-ups sent to the model with each question; the interpretation and
// the reading itself always go along
const HISTORY = 30;

/** The follow-up conversation on one of the user's readings, oldest first. */
export async function getConversation(
  readingId: string,
  userId: string,
): Promise<ConversationMessage[]> {
  const session = await prisma.chatSession.findFirst({
    where: { readingId, userId },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });

  return (session?.messages ?? []).map((m) => ({
    id: m.id,
    role: m.role === "user" ? "user" : "assistant",
    content: m.content,
  }));
}

export function recentHistory(messages: ConversationMessage[]) {
  return messages.slice(-HISTORY);
}

/** Saves a question and its answer together, so a failed answer leaves nothing half-done. */
export async function saveExchange(
  readingId: string,
  userId: string,
  question: string,
  answer: string,
) {
  const session =
    (await prisma.chatSession.findFirst({ where: { readingId, userId } })) ??
    (await prisma.chatSession.create({ data: { readingId, userId } }));
  const now = Date.now();

  await prisma.chatMessage.createMany({
    data: [
      {
        sessionId: session.id,
        role: "user",
        content: question,
        createdAt: new Date(now),
      },
      {
        sessionId: session.id,
        role: "assistant",
        content: answer,
        createdAt: new Date(now + 1),
      },
    ],
  });
}
