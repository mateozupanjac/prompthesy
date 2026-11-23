"use client";

import type { ConversationMessage } from "@/lib/conversation";

import clsx from "clsx";
import NextLink from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

const ring =
  "outline-none focus-visible:ring-2 focus-visible:ring-huang focus-visible:ring-offset-4 focus-visible:ring-offset-xuan";
const textLink = clsx(
  "text-bone underline underline-offset-4 hover:text-silk",
  ring,
);

/** POSTs and hands each piece of the streamed text to `onText` as it arrives. */
async function streamPost(
  url: string,
  body: unknown,
  onText: (chunk: string) => void,
) {
  const response = await fetch(url, {
    method: "POST",
    headers:
      body === undefined ? undefined : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok || !response.body)
    throw new Error(`HTTP ${response.status}`);
  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  for (;;) {
    const { done, value } = await reader.read();

    if (done) break;
    onText(decoder.decode(value, { stream: true }));
  }
}

function Prose({ text, className }: { text: string; className?: string }) {
  return (
    <div className={clsx("flex flex-col gap-hex-3", className)}>
      {text
        .split(/\n\s*\n/)
        .filter((p) => p.trim())
        .map((paragraph, i) => (
          <p key={i}>{paragraph.trim()}</p>
        ))}
    </div>
  );
}

type Status = "writing" | "done" | "error";

/**
 * The interpretation written for the question, and the conversation that
 * follows it. The interpretation is written once, on the first visit, and
 * streams in as it's written.
 */
export function ReadingDialogue({
  readingId,
  initialInterpretation,
  initialMessages,
}: {
  readingId: string;
  initialInterpretation: string | null;
  initialMessages: ConversationMessage[];
}) {
  const [interpretation, setInterpretation] = useState(
    initialInterpretation ?? "",
  );
  const [status, setStatus] = useState<Status>(
    initialInterpretation ? "done" : "writing",
  );
  // Effects run twice in development; the interpretation is requested once
  const requested = useRef(false);

  const write = useCallback(async () => {
    setStatus("writing");
    setInterpretation("");
    try {
      await streamPost(
        `/api/readings/${readingId}/interpretation`,
        undefined,
        (chunk) => setInterpretation((text) => text + chunk),
      );
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }, [readingId]);

  useEffect(() => {
    if (initialInterpretation || requested.current) return;
    requested.current = true;
    void write();
  }, [initialInterpretation, write]);

  return (
    <div className="min-w-0 max-w-[640px]">
      <section
        aria-busy={status === "writing"}
        aria-labelledby="interpretation"
      >
        <h2
          className="font-noto-display text-2xl font-light text-silk"
          id="interpretation"
        >
          Interpretation
        </h2>
        <p className="mt-hex-1 text-[15px] text-bone">
          Written by AI from the texts of your reading.
        </p>

        <div className="mt-hex-4 text-[18px] leading-[1.75] text-silk">
          {status === "error" ? (
            <div className="flex flex-col items-start gap-hex-2 text-[17px]">
              <p className="text-huang" role="alert">
                The interpretation couldn’t be written.
              </p>
              <button className={textLink} type="button" onClick={write}>
                Try again
              </button>
            </div>
          ) : interpretation ? (
            <Prose text={interpretation} />
          ) : (
            <p className="text-[17px] text-bone motion-safe:animate-pulse">
              Reading the hexagrams…
            </p>
          )}
        </div>
      </section>

      {status === "done" && (
        <Conversation initialMessages={initialMessages} readingId={readingId} />
      )}
    </div>
  );
}

function Conversation({
  readingId,
  initialMessages,
}: {
  readingId: string;
  initialMessages: ConversationMessage[];
}) {
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState("");
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");
  const form = useRef<HTMLFormElement>(null);

  async function ask(event: { preventDefault: () => void }) {
    event.preventDefault();
    const question = draft.trim();

    if (!question || asking) return;
    const asked: ConversationMessage = {
      id: `asked-${Date.now()}`,
      role: "user",
      content: question,
    };
    const answer: ConversationMessage = {
      id: `${asked.id}-answer`,
      role: "assistant",
      content: "",
    };

    setAsking(true);
    setError("");
    setDraft("");
    setMessages((list) => [...list, asked, answer]);
    try {
      await streamPost(
        `/api/readings/${readingId}/chat`,
        { message: question },
        (chunk) =>
          setMessages((list) =>
            list.map((m) =>
              m.id === answer.id ? { ...m, content: m.content + chunk } : m,
            ),
          ),
      );
    } catch {
      // Nothing was saved; give the question back so it can be sent again
      setMessages((list) =>
        list.filter((m) => m.id !== asked.id && m.id !== answer.id),
      );
      setDraft(question);
      setError("The answer couldn’t be written. Ask again in a moment.");
    } finally {
      setAsking(false);
    }
  }

  return (
    <section aria-labelledby="conversation" className="mt-hex-12">
      <h2
        className="font-noto-display text-2xl font-light text-silk"
        id="conversation"
      >
        Ask about this reading
      </h2>
      <p className="mt-hex-1 text-[15px] text-bone">
        Follow-up questions stay with this reading. For a new question,{" "}
        <NextLink className={textLink} href="/">
          cast again
        </NextLink>
        .
      </p>

      {messages.length > 0 && (
        <ol className="mt-hex-6 flex flex-col gap-hex-6">
          {messages.map((message) =>
            message.role === "user" ? (
              <li
                key={message.id}
                className="whitespace-pre-line border-l-2 border-huang/70 pl-hex-3 text-[17px] text-silk"
              >
                {message.content}
              </li>
            ) : (
              <li key={message.id} className="text-[17px] leading-[1.75]">
                {message.content ? (
                  <Prose className="text-silk/90" text={message.content} />
                ) : (
                  <p className="text-bone motion-safe:animate-pulse">
                    Reading again…
                  </p>
                )}
              </li>
            ),
          )}
        </ol>
      )}

      <form
        ref={form}
        className="mt-hex-6 flex flex-col gap-hex-3"
        onSubmit={ask}
      >
        <label className="sr-only" htmlFor="follow-up">
          Your follow-up question
        </label>
        <textarea
          aria-describedby={error ? "follow-up-error" : undefined}
          className="min-h-[72px] w-full resize-none rounded-none border-0 border-b border-bone/50 bg-transparent px-0 py-hex-2 text-[17px] text-silk outline-none transition-colors placeholder:text-bone focus:border-huang"
          id="follow-up"
          maxLength={2000}
          placeholder="What would you like to understand better?"
          rows={2}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            // Enter asks; Shift+Enter starts a new line
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              form.current?.requestSubmit();
            }
          }}
        />
        <div className="flex items-center justify-between gap-hex-3">
          {error ? (
            <p
              className="text-[15px] text-huang"
              id="follow-up-error"
              role="alert"
            >
              {error}
            </p>
          ) : (
            <span />
          )}
          <button
            className={clsx(
              "h-11 shrink-0 rounded-heaven bg-huang px-hex-6 text-[17px] text-xuan transition-colors hover:bg-[#D6A93C] disabled:opacity-60",
              ring,
            )}
            disabled={asking || !draft.trim()}
            type="submit"
          >
            {asking ? "Answering…" : "Ask"}
          </button>
        </div>
      </form>
    </section>
  );
}
