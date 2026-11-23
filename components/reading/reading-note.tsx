"use client";

import clsx from "clsx";
import { useActionState, useState } from "react";

import {
  saveNoteAction,
  type NoteState,
} from "@/app/(app)/readings/[id]/actions";

const ring =
  "outline-none focus-visible:ring-2 focus-visible:ring-huang focus-visible:ring-offset-4 focus-visible:ring-offset-xuan";

const IDLE: NoteState = { status: "idle" };

/** The reader's own words on the reading, kept with it. */
export function ReadingNote({
  readingId,
  initialNote,
  maxLength,
}: {
  readingId: string;
  initialNote: string | null;
  maxLength: number;
}) {
  const [state, save, pending] = useActionState(saveNoteAction, IDLE);
  const [draft, setDraft] = useState(initialNote ?? "");
  const saved = state.status === "saved" ? state.note : (initialNote ?? "");
  const changed = draft.trim() !== saved;

  return (
    <section aria-labelledby="note-heading">
      <h2
        className="font-noto-display text-2xl font-light text-silk"
        id="note-heading"
      >
        Your note
      </h2>
      <p className="mt-hex-1 text-[15px] text-bone" id="note-hint">
        What this reading means to you, in your own words. Only you can see it.
      </p>

      <form action={save} className="mt-hex-4 flex flex-col gap-hex-3">
        <input name="readingId" type="hidden" value={readingId} />
        <label className="sr-only" htmlFor="note">
          Your note
        </label>
        <textarea
          aria-describedby={
            state.status === "error" ? "note-hint note-error" : "note-hint"
          }
          className="min-h-[120px] w-full resize-y rounded-none border-0 border-b border-bone/50 bg-transparent px-0 py-hex-2 text-[17px] leading-[1.75] text-silk outline-none transition-colors placeholder:text-bone focus:border-huang"
          id="note"
          maxLength={maxLength}
          name="note"
          placeholder="What stays with you?"
          rows={4}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <div className="flex items-center justify-end gap-hex-3">
          {state.status === "error" ? (
            <p
              className="mr-auto text-[15px] text-huang"
              id="note-error"
              role="alert"
            >
              {state.message}
            </p>
          ) : (
            <p className="mr-auto text-[15px] text-bone" role="status">
              {state.status === "saved" && !changed ? "Note saved" : ""}
            </p>
          )}
          <button
            className={clsx(
              "h-11 shrink-0 rounded-heaven border border-huang px-hex-6 text-[17px] text-huang transition-colors hover:bg-huang hover:text-xuan disabled:pointer-events-none disabled:opacity-50",
              ring,
            )}
            disabled={pending || !changed}
            type="submit"
          >
            {pending ? "Saving…" : "Save note"}
          </button>
        </div>
      </form>
    </section>
  );
}
