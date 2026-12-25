import { MAX_NOTE_LENGTH } from "~/lib/notes";

export type SavedNote = { body: string; updatedAt: string };

export type NoteStatus =
  | { kind: "error"; message: string }
  | { kind: "saving" }
  | { kind: "unsaved" }
  | { kind: "saved"; updatedAt: string }
  | { kind: "empty" };

export type NoteDraft = {
  length: number;
  maxLength: number;
  tooLong: boolean;
  canSave: boolean;
  status: NoteStatus;
};

export function describeDraft({
  draft,
  saved,
  saving,
  error,
}: {
  draft: string;
  saved: SavedNote | null;
  saving: boolean;
  error: string | undefined;
}): NoteDraft {
  // The server trims before it validates and stores, so compare and count
  // what it will see.
  const body = draft.trim();
  const length = body.length;
  const tooLong = length > MAX_NOTE_LENGTH;
  const changed = body !== (saved?.body ?? "");
  const canSave = !saving && length > 0 && !tooLong && changed;

  return {
    length,
    maxLength: MAX_NOTE_LENGTH,
    tooLong,
    canSave,
    status: statusOf({ saving, error, changed, saved }),
  };
}

function statusOf({
  saving,
  error,
  changed,
  saved,
}: {
  saving: boolean;
  error: string | undefined;
  changed: boolean;
  saved: SavedNote | null;
}): NoteStatus {
  if (saving) return { kind: "saving" };
  if (error) return { kind: "error", message: error };
  if (changed) return { kind: "unsaved" };
  if (saved) return { kind: "saved", updatedAt: saved.updatedAt };
  return { kind: "empty" };
}
