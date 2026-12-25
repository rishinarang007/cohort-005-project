import { describeDraft, type NoteDraft, type SavedNote } from "./lib/draft";

export type { NoteDraft, NoteStatus, SavedNote } from "./lib/draft";

/**
 * Everything the note editor shows about what the Student has typed: the
 * character count, whether Save is allowed, and the line beside the button.
 */
export function describeNoteDraft(input: {
  draft: string;
  saved: SavedNote | null;
  saving: boolean;
  error: string | undefined;
}): NoteDraft {
  return describeDraft(input);
}
