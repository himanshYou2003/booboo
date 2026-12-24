import assert from "node:assert/strict";
import test from "node:test";
import { initial, update } from "../src/progress/game";
import { mergeWorld } from "../src/progress/world";
import { claim, fieldGuide } from "../src/features/botany/quests";
import { inventory } from "../src/features/living/landscape";
import {
  invitation,
  challenge,
  hybrid,
  musicQuery,
} from "../src/features/together/invite";
import { fusionIndex, peakMerge } from "../src/engine/fusion";
import { campaign } from "../src/content/catalog";

test("Rewards survive replay and replanting, with no duplicate claims", () => {
  const win = update(initial, { path: [2, 12], guided: false });
  assert.equal(peakMerge(win.current.board, [2, 12]), 6);
  assert.equal(win.world?.peak, 6);
  assert.equal(fusionIndex(6), 2);
  assert.equal(claim(initial, "combo"), initial);
  const garden = claim(win, "combo");
  assert.equal(claim(garden, "combo"), garden);
  assert.ok(inventory(garden).includes(garden.world!.slots![0]));
  assert.ok(!fieldGuide(garden).remaining.find((q) => q.id === "combo"));
});
test("world merges retain earned stages and never enable public visibility through a guest", () => {
  const guest = {
    season: 7,
    slots: [42],
    publicGarden: true,
    stages: ["season-7"],
  };
  assert.equal(mergeWorld(undefined, guest)?.publicGarden, false);
  assert.equal(mergeWorld({ publicGarden: true }, guest)?.slots, undefined);
  const world = mergeWorld(
    { publicGarden: true, stages: ["guardian-25"] },
    { ...guest, publicGarden: false },
  );
  assert.equal(world?.publicGarden, false);
  assert.deepEqual(world?.stages, ["guardian-25", "season-7"]);
  assert.throws(
    () =>
      mergeWorld(
        { hybrids: Array.from({ length: 512 }, (_, i) => i) },
        { hybrids: [999] },
      ),
    /512/,
  );
});
test("puzzle links resolve only published playable challenge types and carry no tap list", () => {
  const url = "https://example.org/?";
  const query = challenge(campaign[23], {
    seed: 80,
    path: [7, 12, 17, 13],
    guided: false,
  });
  assert.ok(!query.includes("path"));
  const entry = invitation(url + query);
  assert.equal(entry?.kind, "puzzle");
  if (entry?.kind === "puzzle") assert.equal(entry.puzzle.key, "classic/23");
  assert.equal(hybrid(7, 8), hybrid(8, 7));
  for (const bad of [
    "puzzle=classic/1000",
    "puzzle=weekly/0",
    "puzzle=classic/0&seed=4294967296&moves=3",
    "music=12345678901",
    "puzzle=daily/4294967295",
    "puzzle=trail/0/77",
  ])
    assert.equal(invitation(url + bad), undefined);
});
test("duet postcards keep pitches, duration and arrangement without serializing positions", () => {
  const url =
    "bloom://play?" +
    musicQuery(
      [
        [7, 12],
        [16, 3],
      ],
      true,
      450,
    );
  const card = invitation(url);
  assert.deepEqual(card, {
    kind: "music",
    tracks: [
      [2, 12],
      [11, 3],
    ],
    tempo: 450,
    duet: true,
  });
});
