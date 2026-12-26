# BLOOM · Three ways home

[Open the standalone garden experiment](index.html). Inspect a flower, try its merge pattern, then plant your version. The sample owner is fictional. The puzzle, valid moves and final seeds come from Classic 42. This is a local experiment with simplified flower artwork and temporary state. The notes below describe the original design. See the [implemented game flow](../../README.md#classic-trophy-garden) for current behavior and screenshots.

## Make the result legible

The six incoming flowers in the reference image tell a story. The reward image loses their directions. Today a collector can admire the result but cannot work backward from a leaf or petal to what happened. Preserve the existing colors, species and reward art. Add an outer whorl of small gold tips that grow from the actual incoming directions. Near and far flowers on the same line produce two tips. Each move opens one row of paired leaves down the stem, one pair per pair merged. The stroke along the stem turns gold only for a shortest solve on that exact path. These marks express geometry, order and efficiency separately.

At 58-point garden size prioritize a recognizable silhouette. Inspecting the flower enlarges it, shows numbers, and lets the visitor scrub the growth from flower to root in reading order, with text alternatives. Keep a uniform order in all artwork and descriptions. The demo shows the first merge immediately beneath the flower and subsequent moves below. Use flower to root in production too. For long paths reveal the complete stem in detail view. Keep weather and petal color independent of the marks.

At victory, freeze the last lines for a beat. Fold them into the rim of the flower, then unfold the stem. Give the result a sentence and an action. “You finished Level 42 in three moves. Six flowers met on the last move. Two other shortest patterns finish here.” Offer **Plant this flower**, **Find another pattern**, and the normal next-level action. Reduced motion shows the final diagram and flower side by side. Never interrupt a merge with an extra task.

## Five plots worth arranging

Each plot remains free for ordinary flowers. No change to basic progress or scoring. Allow one planted trophy to be featured. A player can preview neighbors before swapping, see empty silhouettes for discoverable matches, and undo the arrangement. No automatic eviction of an intentional display. The public preview uses exactly the same explicit selection.

1. **First collection.** Classic 1 has 53 legal wins but only five distinct final formations, defined by the final center and occupied incoming cells before the last tap. Two mirrored diagonals, a vertical line, a cross and a six-point burst. Preserve the diagonals as separate orientations. Place the burst centrally, mirrored pairs on opposite sides and the other two in either remaining plot. Their etched lines join into a canopy. A first-time player can see the entire set without reaching the endgame. A longer exploratory solve remains valuable while the best score stays intact.
2. **Three ways home.** On 42 place the three shortest patterns that end at C3 side by side. Each successive plant lights up its neighbor. Tap the group to replay the three growth sequences together. The last two flowers share an identical final formation. Their stem leaves differ. That is the reason for encoding earlier moves.
3. **Five voices.** On 62 there are seven shortest seven-move patterns ending at C3 with one four-flower merge. Display five different ones ordered by when that merge occurs. An arc travels across the five stems as the larger pairs unfold. Mark the display as five of seven, with a separate label for completing the arrangement. Permit reverse order and an accessible auto-arrange action. No additional puzzle power, income, or leaderboard advantage.

Set discoveries are permanent in the album. The joint visual effect appears when the matching plants are on display. An optional unarranged beauty garden is still legitimate. Give visitors a list alternative for tiny or overlapping hit targets. Use narrative labels such as “Same finish, three solutions” on public cards instead of a generic trophy total.

## A visitor brings a question home

On Social, surface public gardens offering a pattern missing from the visitor's album on a level they can access. Rank locally from the published display summaries. A guest sees the same challenge without personal claims about the owner. A shared starter garden works when no public players are available. Label it explicitly as an example.

Tap a plant to inspect the moment it was earned. Show the board number, required finish, moves and merge counts. For a geometry goal reveal only the required formation. For a rhythm goal showing the last board is an optional hint because it can narrow the solution. Full routes stay private. Offer **Try this pattern** or **Save for Level 42** when locked. Respect the normal campaign gate. Protect current attempts by using a separate scratch board or explicitly resuming the matching attempt. Do not silently replace an unfinished puzzle.

If the visitor wins differently, show the divergence and keep the legitimate discovery. If they match, show the two flowers alongside each other. Another valid move order can yield a different color. The owner never loses the original. Give the visitor an optional private note of which garden inspired them, removable if sharing is withdrawn. As a later social feature, let the visitor offer a complementary pattern back. Only an accepted, verified pair lights a temporary arc between their gardens. No inbox spam or automatic publication.

## What counts as proof

For a Classic display, retain puzzle ID, rules edition, and the selected winning path independently of the rotating five variants. Derive seed, final center, incoming mask, ordered merge counts and path-specific optimality via the existing engine. Verify against the player's stored winning route or validate a saved route on the server before public display. A route proves an outcome, not that no hints or external help were used. Never award an achievement from a seed alone, the account's peak, the best length of a different solve, or a theatrical Legendary opening. Keep older seed-only flowers intact. Offer to reconnect a uniquely matching surviving record locally or replay the objective.

The initial public contract needs only opt-in visible slot, image seed, level, goal type, finish, pattern and proof status. Do not return paths, timestamps, private records or account identifiers. Recheck public visibility when opening a shared link. Cap at five entries. For permanent discovery store compact IDs of completed objectives separately from the five pinned proofs. Avoid the existing rewards array because it affects currency. Evaluate possible goals offline and bundle small lookup tables, keeping enumeration off phones and away from the move loop.

## Evidence and release decision

From frontend, run `node --import tsx docs/garden-trophies/study.cjs`. This exhaustively visits winning branches of the 1,000 current Classic layouts using the shipped engine. Counts describe levels permitting a feat, never player rarity or measured difficulty.

| Distinct patterns at one finishing cell | At least two | At least three | At least five |
|---|---:|---:|---:|
| Ordered merge counts, shortest wins only | 512 | 264 | 55 |

Across all possible finishing cells, 741 boards have at least two final formations, 555 at least three and 290 at least five. Twelve allow six flowers on the final tap. Only Classic 3 allows eight at the end, and that puzzle is solved in one move. Ninety-four boards allow two or more merges of at least four flowers in one winning run. A high merge count is a striking visual, not proof of difficulty.

Pilot with 1, 10, 42 and 62. Show players an unknown garden without a tutorial. Ask what was difficult, which plant they want and how they would get it. Measure visits leading to challenge starts, different valid discoveries, matches that players deliberately plant, and owners who later change their featured group. Compare to ordinary visits and monitor abandoned puzzles. If players tap the plants but cannot explain their goals, simplify the marks before adding content. If they solve and never plant, examine the win preview and the five-slot tradeoff.
