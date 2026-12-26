import test from "node:test";
import assert from "node:assert/strict";
import {
  applyBookmark,
  readProgress,
  storyKey,
} from "../src/features/stories/storyProgress";

test("guest generations and account bookmarks occupy independent storage", () => {
  const keys = [
    storyKey("guest"),
    storyKey("guest", "1"),
    storyKey("guest", "2"),
    storyKey("endpoint.alex"),
    storyKey("endpoint.lee"),
    storyKey("other.alex"),
  ];
  assert.equal(new Set(keys).size, keys.length);
});

test("moving to a new chapter clears the old panel while preserving memories and previous chapter completions", () => {
  const start = applyBookmark({}, "pip", {
    chapter: 1,
    panel: 2,
    choice: 0,
    completed: [0],
    updated: 1,
  });
  const result = applyBookmark(start, "pip", {
    chapter: 2,
    completed: [1, 0],
    updated: 2,
  });
  assert.deepEqual(result.pip, {
    chapter: 2,
    panel: 0,
    choice: 0,
    completed: [0, 1],
    updated: 2,
  });
  assert.equal(start.pip?.panel, 2);
  const changed = applyBookmark(result, "pip", { choice: 1 });
  assert.equal(changed.pip?.choice, 1);
  assert.equal(
    applyBookmark(changed, "pip", { choice: undefined }).pip?.choice,
    undefined,
  );
});

test("restore validates against current comic lengths and retains other books", () => {
  const progress = readProgress(
    JSON.stringify({
      ghost: { chapter: 1 },
      pip: {
        chapter: 7,
        panel: 10000,
        choice: false,
        completed: [0, -1, 0, 2, 4, "3"],
        updated: -1,
      },
      mushroom: [],
      axolotl: { chapter: 7, panel: 1, choice: 1, completed: [7], updated: 19 },
    }),
  );
  assert.deepEqual(progress, {
    pip: {
      chapter: 0,
      panel: 0,
      choice: undefined,
      completed: [0, 2],
      updated: 0,
    },
    axolotl: { chapter: 7, panel: 1, choice: 1, completed: [7], updated: 19 },
  });
  const updated = applyBookmark(progress, "pip", { chapter: 2, panel: 1 });
  assert.deepEqual(readProgress(JSON.stringify(updated)), updated);
  assert.deepEqual(updated.axolotl, progress.axolotl);
});

test("a changed answer cannot leave the reader anchored to an invisible panel", async () => {
  const { bookFor } = await import("../src/features/stories/comics");
  const book = bookFor("pip");
  const chapter = book.chapters.findIndex((ch) =>
    ch.panels.some((p) => p.branch === 0),
  );
  assert.ok(chapter >= 0);
  const panel = book.chapters[chapter].panels.findIndex((p) => p.branch === 0);
  const answered = applyBookmark({}, "pip", { chapter, panel, choice: 0 });
  assert.equal(answered.pip?.panel, panel);
  assert.equal(applyBookmark(answered, "pip", { choice: 1 }).pip?.panel, 0);
});
