import "server-only";

import Anthropic from "@anthropic-ai/sdk";

export const READING_MODEL = "claude-sonnet-5-5";

/**
 * Interpretations and the conversation are off unless switched on explicitly,
 * so a key left in the environment never runs up a bill. While off, the
 * reading page shows only the book's texts and the AI routes answer 503.
 */
export const aiEnabled =
  process.env.AI_ENABLED === "true" && Boolean(process.env.ANTHROPIC_API_KEY);

let client: Anthropic | null = null;

export function anthropic() {
  client ??= new Anthropic();

  return client;
}

/**
 * Streams the model's text to the response as plain UTF-8, and hands the full
 * text to `onComplete` once it's done. The generation runs to the end even if
 * the browser goes away, so a finished interpretation is never lost.
 */
export function streamText(
  params: Anthropic.MessageStreamParams,
  onComplete: (text: string) => Promise<void>,
  onError?: (error: unknown) => void,
): Response {
  const stream = anthropic().messages.stream(params);
  const encoder = new TextEncoder();
  let open = true;

  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      stream.on("text", (delta) => {
        if (open) controller.enqueue(encoder.encode(delta));
      });
      stream
        .finalText()
        .then(onComplete)
        .then(() => open && controller.close())
        .catch((error) => {
          // eslint-disable-next-line no-console
          console.error("AI stream failed", error);
          onError?.(error);
          if (open) controller.error(error);
        });
    },
    cancel() {
      open = false;
    },
  });

  return new Response(body, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
