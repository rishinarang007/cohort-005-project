import { describeDraft, type NoteDraft } from "./lib/draft";

export type { NoteDraft, NoteStatus } from "./lib/draft";

/**
 * Everything the note editor shows about what the Student has typed: the
 * character count, whether Save is allowed, and the line beside the button.
 */
export function describeNoteDraft(input: {
  draft: string;
  saved: { body: string; updatedAt: string } | null;
  saving: boolean;
  error: string | undefined;
}): NoteDraft {
  return describeDraft(input);
}
