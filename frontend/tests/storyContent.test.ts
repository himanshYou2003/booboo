import { bookFor, visiblePanels } from "../src/features/stories/comics";
import test from "node:test";
import assert from "node:assert/strict";
import { compileStories } from "../scripts/compile-stories";
import { companions } from "../src/content/companions";
import books from "../src/features/stories/books.json";

test("the bundled shelf includes the current manuscript for each companion", () => {
  assert.deepEqual(
    books,
    compileStories(),
    "Regenerate with node --import tsx scripts/compile-stories.ts",
  );
  assert.deepEqual(
    books.map((b) => b.id),
    companions.map((c) => c.id),
  );
  assert.equal(books.flatMap((b) => b.chapters).length, 90);
});

test("each route has readable scenes, a single decision, and a distinct garden memory", () => {
  for (const book of books) {
    assert.ok(book.title && book.chapters.length >= 4, book.id);
    const panels = book.chapters.flatMap((chapter) => {
      assert.ok(
        chapter.title && chapter.panels.some((p) => !("branch" in p)),
        book.id,
      );
      return chapter.panels;
    });
    for (const panel of panels) {
      assert.ok(panel.text.trim() && panel.text.length <= 240, book.id);
      assert.doesNotMatch(
        panel.text,
        /\*|^[-#] |Last silent panel|If you leave the decision|If you chose |On the first path/i,
      );
    }
    const choices = panels.filter((p) => p.kind === "choice");
    assert.equal(choices.length, 1, book.id);
    const choice = choices[0];
    assert.ok("options" in choice && choice.options);
    for (const pair of [book.memories, choice.options]) {
      assert.equal(pair.length, 2);
      assert.notEqual(pair[0], pair[1]);
      assert.ok(pair.every((text) => text.trim() && !text.includes("*")));
    }
    const branches = panels.flatMap((p, i) => {
      if (!("branch" in p)) return [];
      assert.ok(i > panels.indexOf(choice), book.id);
      return [p.branch];
    });
    assert.deepEqual(new Set(branches), new Set([0, 1]), book.id);
  }
});

test("Iris and Lumi keep the chosen transformation or rescue plan throughout the scene", () => {
  for (const [id, a, b] of [
    ["butterfly", "a wave can get stage fright", "lifting one corner"],
    ["axolotl", "rim of a wrecked ship", "little jars"],
  ]) {
    const book = books.find((book) => book.id === id);
    assert.ok(book);
    for (const branch of [0, 1]) {
      const route = book.chapters
        .flatMap((c) => c.panels)
        .filter((p) => !("branch" in p) || p.branch === branch)
        .map((p) => p.text)
        .join(" ");
      assert.equal(route.includes(a), branch === 0);
      assert.equal(route.includes(b), branch === 1);
    }
  }
});

test("Lumi's letter stays together and her courier fills in only when a decision is deferred", () => {
  const lumi = bookFor("axolotl");
  const letter = lumi.chapters[0].panels.find(
    (panel) => panel.kind === "letter",
  );
  assert.equal(letter?.text, "Dear Mum,\n\nPlease send my bowl.\n\nFin.");
  for (const choice of [undefined, 0, 1]) {
    const scenes = visiblePanels(lumi, 6, choice);
    assert.equal(
      scenes.some(({ panel }) => panel.text.includes("Acting Postmaster")),
      choice === undefined,
    );
  }
});
