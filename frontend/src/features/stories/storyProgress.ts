import { companions, type CompanionId } from "../../content/companions";
import { bookFor, panelVisible } from "./comics";

export type Bookmark = {
  chapter: number;
  panel: number;
  completed: number[];
  choice?: number;
  updated: number;
};
export type StoryProgress = Partial<Record<CompanionId, Bookmark>>;

export const storyKey = (saveKey: string, guestGeneration?: string | null) =>
  "bloom.stories.v1." + JSON.stringify([saveKey, guestGeneration ?? null]);

function index(value: unknown, length: number): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value < length
  );
}

function sanitize(id: CompanionId, value: Partial<Bookmark>): Bookmark {
  const { chapters } = bookFor(id);
  const chapter = index(value.chapter, chapters.length) ? value.chapter : 0;
  const { panels } = chapters[chapter];
  const choice = index(value.choice, 2) ? value.choice : undefined;
  const position =
    value.chapter === chapter && index(value.panel, panels.length)
      ? value.panel
      : 0;
  return {
    chapter,
    // A reply may change on reread. Never restore to a hidden branch.
    panel: panelVisible(panels[position], choice) ? position : 0,
    completed: Array.isArray(value.completed)
      ? [
          ...new Set(value.completed.filter((n) => index(n, chapters.length))),
        ].sort((a, b) => a - b)
      : [],
    choice,
    updated: index(value.updated, Number.MAX_SAFE_INTEGER) ? value.updated : 0,
  };
}

export function readProgress(raw: string | null): StoryProgress {
  if (!raw) return {};
  const data = JSON.parse(raw);
  const result: StoryProgress = {};
  for (const { id } of companions) {
    const entry = data?.[id];
    if (entry && typeof entry === "object" && !Array.isArray(entry))
      result[id] = sanitize(id, entry);
  }
  return result;
}

export function applyBookmark(
  progress: StoryProgress,
  id: CompanionId,
  patch: Partial<Bookmark>,
): StoryProgress {
  const previous = progress[id];
  const changedChapter =
    patch.chapter !== undefined && patch.chapter !== previous?.chapter;
  return {
    ...progress,
    [id]: sanitize(id, {
      ...previous,
      ...(changedChapter ? { panel: 0 } : {}),
      ...patch,
      completed: [...(previous?.completed ?? []), ...(patch.completed ?? [])],
    }),
  };
}
