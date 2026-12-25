import { describe, expect, it } from "vitest";
import { describeNoteDraft } from "../index";
import { MAX_NOTE_LENGTH } from "~/lib/notes";

const saved = {
  body: "Generics are type parameters.",
  updatedAt: "2026-12-01",
};
const idle = { saving: false, error: undefined };

describe("describeNoteDraft", () => {
  it("is empty and cannot save before anything is written", () => {
    const result = describeNoteDraft({ draft: "", saved: null, ...idle });
    expect(result.status).toEqual({ kind: "empty" });
    expect(result.canSave).toBe(false);
    expect(result.length).toBe(0);
    expect(result.maxLength).toBe(MAX_NOTE_LENGTH);
  });

  it("does not let whitespace alone be saved", () => {
    const result = describeNoteDraft({ draft: "   \n ", saved: null, ...idle });
    expect(result.canSave).toBe(false);
    expect(result.length).toBe(0);
  });

  it("marks new text as unsaved and lets it be saved", () => {
    const result = describeNoteDraft({ draft: "A note", saved: null, ...idle });
    expect(result.status).toEqual({ kind: "unsaved" });
    expect(result.canSave).toBe(true);
    expect(result.length).toBe(6);
  });

  it("shows when the saved note was last edited while the draft matches it", () => {
    const result = describeNoteDraft({ draft: saved.body, saved, ...idle });
    expect(result.status).toEqual({ kind: "saved", updatedAt: "2026-12-01" });
    expect(result.canSave).toBe(false);
  });

  it("ignores surrounding whitespace when comparing with the saved note", () => {
    const result = describeNoteDraft({
      draft: `  ${saved.body}\n`,
      saved,
      ...idle,
    });
    expect(result.status.kind).toBe("saved");
    expect(result.length).toBe(saved.body.length);
  });

  it("marks an edited note as unsaved", () => {
    const result = describeNoteDraft({
      draft: `${saved.body} And constraints.`,
      saved,
      ...idle,
    });
    expect(result.status).toEqual({ kind: "unsaved" });
    expect(result.canSave).toBe(true);
  });

  it("does not let a saved note be cleared, which the server rejects", () => {
    const result = describeNoteDraft({ draft: "  ", saved, ...idle });
    expect(result.status).toEqual({ kind: "unsaved" });
    expect(result.canSave).toBe(false);
  });

  it("allows a note at exactly the limit", () => {
    const result = describeNoteDraft({
      draft: "a".repeat(MAX_NOTE_LENGTH),
      saved: null,
      ...idle,
    });
    expect(result.tooLong).toBe(false);
    expect(result.canSave).toBe(true);
  });

  it("blocks a note over the limit", () => {
    const result = describeNoteDraft({
      draft: "a".repeat(MAX_NOTE_LENGTH + 1),
      saved: null,
      ...idle,
    });
    expect(result.tooLong).toBe(true);
    expect(result.canSave).toBe(false);
  });

  it("disables saving and says so while a save is in flight", () => {
    const result = describeNoteDraft({
      draft: "A note",
      saved: null,
      saving: true,
      error: "stale error",
    });
    expect(result.status).toEqual({ kind: "saving" });
    expect(result.canSave).toBe(false);
  });

  it("shows the server's error once the save has finished", () => {
    const result = describeNoteDraft({
      draft: "A note",
      saved: null,
      saving: false,
      error: "Your note is over the limit.",
    });
    expect(result.status).toEqual({
      kind: "error",
      message: "Your note is over the limit.",
    });
    expect(result.canSave).toBe(true);
  });
});
