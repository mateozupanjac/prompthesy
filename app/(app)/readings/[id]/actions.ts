"use server";

import { getCurrentUser } from "@/lib/auth/session";
import { InvalidReadingInput, saveNote } from "@/lib/readings";

export type NoteState =
  | { status: "idle" }
  | { status: "saved"; note: string }
  | { status: "error"; message: string };

export async function saveNoteAction(
  _prev: NoteState,
  form: FormData,
): Promise<NoteState> {
  const user = await getCurrentUser();
  const readingId = form.get("readingId");
  const note = form.get("note");

  if (!user) return { status: "error", message: "Sign in again to save." };
  if (typeof readingId !== "string" || typeof note !== "string") {
    return { status: "error", message: "The note couldn’t be saved." };
  }

  try {
    if (!(await saveNote(readingId, user.id, note))) {
      return { status: "error", message: "The note couldn’t be saved." };
    }
  } catch (error) {
    if (error instanceof InvalidReadingInput) {
      return { status: "error", message: "The note is too long." };
    }
    throw error;
  }

  return { status: "saved", note: note.trim() };
}
