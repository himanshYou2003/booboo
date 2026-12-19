# BLOOM 2.0 · The living garden

**Game design, player guide and technical reference**  
19 December 2026 · Web prototype · 120 Classic levels · 12 meadows · Daily Seed and Secret Garden

[Play BLOOM](https://bloom-petal-lake.spekctrum-6806.chatgpt.site)

**Every flower remembers how you made it.** Find the empty spot that brings several flowers together. Open **Profile → My collection** to see your flowers and their solutions.

The final appendix contains a shortest route for each Classic level. Stop before it if you want to solve the levels yourself.

## 1. What to try first

1. In Level 1, tap the sprout between the two flowers at the top. Watch the two flowers become one.
2. Tap the middle of the whole board. Three pairs now share a center. Six flowers move at once.
3. Open **Level map** from the center tab and select your next level.
4. Solve two more distinct puzzles. Open **Profile → My collection → Treasures** and use **Moonlight** to see the garden after dark.
5. At five Classic flowers, choose **Explore → Secret Garden** to play your first hybrid puzzle.

Choose one of 20 companions in **Profile → Settings**. Tap your companion to chat. During a puzzle, tap to ask about the current board and tap again to dismiss the advice. Your companion checks winning routes, notices shared midpoints and can tell you how many moves to undo if you get stuck. It leaves the exact move for you to find. Use **Hint** for guided play.

Tap an empty spot along your companion’s path to call it over. During a puzzle it follows your last merge from below the board and stays nearby while you read a strategy tip. Try different companions to see how they move. With reduced motion enabled, the companion stays in place.

The companion remembers recent retries and conversations during the session. Advice runs on your device and does not change your score. On the level map, look beside your current level. If you scroll away, your companion waits by the meadow name. Tap **My level** to return.

Your companion keeps exploring when you change screens. Expect casual greetings at home, puzzle tips while playing and short messages about each screen you visit. On the map, tap the invitation beside your current level to play. The Show switch hides your companion while keeping your choice. With reduced motion enabled, expressions replace movement.

When you sign up, choose a first name or nickname for your companion to use in greetings, encouragement and celebrations. The game stores it with your account and on your signed-in device. The leaderboard uses a separate garden name. Guests and older accounts without a name still get companion messages.

A player can enjoy the puzzle with sound muted. The route, flower colors and flight carry the same story visually.

### Choose your session

Tap the score bar on Home to see your personal bests. Classic points count the best finish on each Classic level, while Best score covers a single puzzle in any mode. Planted counts distinct Classic flowers. Open a mode to review scores and replay solved puzzles. My score history lists individual finishes, including replays. Signed-in players can compare their saved points with the verified leaderboard total after syncing.

Open the four-square menu or tap the puzzle title. The level map shows 120 Classic boards, including the original 60. The updated sequence places additional puzzles between them. Returning players keep their original boards and progress under the new numbers.

| If you have… | Choose | What you get |
|---|---|---|
| A short break | Daily Seed | A shared board for the calendar date and a personal bloom |
| A few quiet minutes | Classic | A permanent meadow plant for each new level |
| An urge to experiment | Masterpiece | A second flower from a different solution to the same puzzle |
| A precision challenge | Butterfly trails | A specified final position, with hints that respect it |
| Five collected Classic flowers | Secret Garden | A puzzle made from the flowers you planted |
| Seven completed seeds from one set | Weekly Bloom | A hybrid puzzle made from those seven daily flowers |

### Daily Seed and the archive

The local calendar date selects a shared starting arrangement. Open **Daily Seed** and choose today or an earlier date. Change the week in the selector to revisit older sets. The seven-day sets start on 1 December 2026. A missed day stays available, so there is no streak to lose. Once a set is complete, **Weekly Bloom** appears beneath it. A weekly puzzle uses copies of those seven flowers and awards a hybrid. The parents stay in the archive.

The catalog contains 1,096 distinct daily layouts, indexed from that starting date. The geometry cycles after 1,096 days. Each date keeps its own record. The 52 weekly layouts cycle yearly in seven-day sets. The collection is local, and there is no online scoreboard. Open the Daily Seed menu again after midnight to see the next date.

### Butterfly trails and Masterpiece

**Butterfly trails** has 194 reachable targets across 59 Classic boards. Pick a level and a final coordinate. The butterfly marks that position. You can use the position earlier in the route. If the last flower lands elsewhere, undo and try another finish. For example, Level 9 has endings at D3 and D4. Each target has a separate record.

**Masterpiece** contains 102 Classic puzzles with at least two winning move sequences. A ring means you have one recorded flower. Green means you have saved different routes. A second solution can end on the same position. The game retains the latest winning route and up to four previous distinct ones per puzzle. Select an earlier flower to download its postcard. A different order sometimes makes a bigger visual difference than a shorter route.

## 2. Design brief

BLOOM is a quiet, single-player spatial puzzle for a short break or an extended session. The intended audience spans roughly ages 8–50 and beyond. That range is a design goal awaiting player tests.

The original reference was [Easybrain’s arrow puzzle](https://play.google.com/store/apps/details?id=com.easybrain.arrow.puzzle.game&hl=en_IN). The qualities worth keeping were a readable board, an immediate action and enough depth for many levels. BLOOM uses point symmetry. The most important thing on the screen can be the space between the pieces.

### The Purple Cow effect

The main surprise is that the garden itself becomes a puzzle. Two smaller surprises prepare the player for it. In the puzzle, a single tap gathers pieces from several directions. In the garden, the player discovers that those taps were also composing music and choreographing a butterfly. Someone watching a short clip should be able to see the connection.

A useful demonstration is Level 1 followed by its flower. A more revealing demonstration is Level 5. Its shortest route revisits the same point. The butterfly returns to that place and repeats the note. The garden preserves a decision a player can recognize.

### Principles

- One gesture carries the game. The first board teaches by showing a possible tap.
- All puzzle information is visible. Flower color, sound and outdoor effects never change the rules.
- Planning beats speed. There are no countdowns, lives, paid hints, advertisements, forced streaks or penalties for stepping away.
- Progress is permanent within the current browser save. Flowers do not wilt during an absence.
- A solution can be satisfying even when it takes extra moves. The shortest route is an optional challenge.

## 3. Exact rules

The board has 25 positions. Columns A through E run left to right. Rows 1 through 5 run top to bottom. These coordinates appear in hints and the garden’s playback caption. Grass marks empty spaces. A two-leaf sprout marks a playable space.

1. Choose an **empty** grid position.
2. Find every pair of flowers for which that position is the exact midpoint. The two flowers must be equally far away in opposite directions.
3. If no pair qualifies, the board stays as it was. Otherwise, all qualifying flowers move together, leaving one new flower on the chosen position.
4. This flower has the same gameplay properties as every other flower. Continue until exactly one remains anywhere on the board.

Horizontal, vertical, diagonal and other slopes all work. For example, A2 and E4 meet at C3. A flower closer to the center never blocks a more distant pair. A player cannot exclude a qualifying pair. The entire merge counts as one move.

**A legal move can still lose the puzzle.** Two flowers on B3 and E3 would meet halfway between C3 and D3. There is no position there. Undo is the intended way to explore another branch.

### Worked example · Level 2

| Choice | What moves | What follows |
|---|---|---|
| B3 first | A1, C1, A5 and C5 | B3 and E3 remain stranded. Undo once. |
| A3 first | A1 and A5 | The new flower faces E3 across C3. C1 and C5 also share C3. |
| C3 second | A3, E3, C1 and C5 | One flower remains. The shortest solution is two taps. |

The tempting four-flower opening teaches why it pays to look one move ahead.

## 4. Controls and feedback

Every screen except Home has the same top bar. Back returns to the previous screen, BLOOM opens Home, and the question mark opens Pip’s field notes.

| Control | Behavior |
|---|---|
| Hover, or hold and slide | Preview the participating flowers and their connecting lines. |
| Release on a sprout | Commit the merge. Slide off the board before releasing to cancel. |
| Undo | Restore the previous arrangement and its flower designs. No quota applies. |
| Hint | First highlight a row, then a pair, then give the exact position on a shortest route. If legal moves remain but none can win, report how many moves to undo. |
| Restart | Restore this level’s original board. Previously collected flowers remain. |
| Level title | Open Explore, then Classic. All 120 levels are available immediately. Completed levels are highlighted. |
| Speaker | Toggle sound in the puzzle or garden. |
| Question mark | Practice a merge and learn how Undo, Hint and Restart work. Practice leaves your puzzle unchanged. |
| Profile | Open Settings to adjust sound, vibration and Pip. Choose Game backup to sync or restore progress. |
| Level map | Start at level 1. Finish each level to unlock the next, or replay any completed level. |
| Next level | Continue to the next unsolved level, wrapping to earlier gaps when needed. |

A gold sprout and dashed lines show which flowers will merge. If no pairs remain and the board has several pieces, use Undo. The completion panel reports the move count and the shortest-route comparison or an all-pairs result. A guided finish records hint use. It also shows the finished flower and the latest garden discovery.

## 5. How the garden grows

Each numbered plot matches the level map. Finish all 120 Classic levels to enter Endless at level 121. The same unlock order applies in Masterpiece. Older saves keep completed flowers and unfinished moves. My level takes you to the first unfinished stop and skips any later wins once you reach them.

Tap a numbered level on **Level map** to start or resume it. Choose **Jump to level** to enter a number. Open **Profile → My collection** for flower details and Discoveries. Open Treasures after one Classic win to hear a flower’s melody. Two Classic wins unlock crossing.

Classic playback follows planting order within each meadow. Endless playback follows level order. Empty plots are skipped. Discoveries and Secret Garden unlocks still count Classic wins.

### Discoveries

| Flowers | What changes | How to see or hear it |
|---:|---|---|
| 1 | Your first flower appears in My collection. | Tap the flower to see its solution. |
| 2 | Cross two plants. | Open Treasures and choose two parents. |
| 3 | A visitor appears and a second lighting mode opens. | Choose Moonlight. Choose Sunrise to return. |
| 5 | Secret Garden unlocks and the current meadow becomes a musical sequence. | Choose Play garden. Stop ends playback. |
| 10 | Fireflies appear even in daylight. | Look just above the grass. |
| 20 | Shooting stars cross the sky. | Switch to Moonlight and watch the upper sky. |
| 30 | A lower octave accompanies the melody. | Play the meadow with sound enabled. |
| 40 | Loose petals drift over the landscape. | Watch either lighting mode with motion enabled. |
| 50 | An aurora appears. | Switch to Moonlight. |
| 60 | The selected meadow gains a closing performance. | Choose Play finale. After the individual routes, the butterflies in that meadow take flight together. |

### The Secret Garden

Dawn meadow unlocks the first Secret Garden after five Classic wins. The next eleven unlock after 20, 30, 40 and so on through 120 Classic wins. The first puzzle uses the first five flowers in completion order. Later puzzles use groups of ten in that same order, even when those flowers live in different numbered meadows. Victory adds a hybrid to Treasures and preserves the original flowers.

### Crosses, visitors and postcards

- Open **Treasures** at two Classic plants to select two parents. Their level IDs and flower seeds determine the hybrid. Using the same parents again reproduces it. Changing a parent through replay may change a future cross.
- At three plants, a ladybird, bee, snail or frog visits. Tap it to hear a plant chosen by day and meadow. Pip, the small green seed on the board, offers a general strategy tip. Hide Pip from the question-mark menu if desired.
- **Save flower postcard** downloads a 1,080 × 1,350 PNG with the bloom, its name and puzzle label. **Copy challenge link** is available for Classic, Daily Seed and Butterfly puzzles. The link identifies the puzzle without transferring progress. Recipients need access to the private site. Nothing is posted automatically.

Selecting a flower also shows its best score and latest recorded path. **Details** opens its card, with a replay option. Completing it replaces that flower’s design and route. The flower keeps its original planting position and the lowest move count you have achieved. A replay never inflates the collection count.

### How new flowers differ

BLOOM 2.0 has eight base silhouettes. Lotus, Cosmos, Orchid, Starbell, Poppy, Dahlia, Iris and Sunburst use different outlines and petal counts. The puzzle identifier, largest combination, diagonal participation, component colors, merge depth and route seed influence the silhouette, tint, center, flecks, rotation and second layer. Larger merges add rings, particles and musical chords. Optional vibration depends on browser support.

Names combine a prefix and species and can repeat. The generated styling varied across all 1,474 reference solves checked for this release. Equivalent paths and finite style codes make universal visual uniqueness impossible to promise. Existing unclassified flowers keep their heritage appearance until replayed.

### How a solution becomes a butterfly

- The game saves the center of each committed merge still in the winning history. Undone moves and invalid taps disappear from the record.
- The final flower combines the component palettes in a deterministic order. Its seed controls petal orientation and color placement. Composite flowers have two layers. The butterfly takes its wing colors from that flower.
- Each column maps to a note. A through E use intervals of 0, 3, 5, 7 and 10 semitones. Rows 1 and 2 raise the note one octave. Rows 3–5 share the lower register.
- Column and row also determine a point in the sky. The butterfly travels from the plant through those points, then returns. Several positions can sound alike while having distinct flight paths.
- Individual playback takes about 480 milliseconds per leg. Group playback uses about 265 milliseconds per leg with short gaps. The notes use synthesized tones with a gentle attack and fade.
- Repeating a solution reproduces its route. Different solutions can share colors or notes. The design does not promise a globally unique flower for every path.

## 6. Visual and interaction direction

The board opens onto a grassy valley. Dark green sprouts and bright petals stand out against the meadow. The garden opens the landscape so the flowers become part of the ground. It uses swaying stems, glowing particles, changing light and wing movement. A quieter board keeps motion out of the way while the player thinks.

The board uses individually labeled buttons with keyboard focus, a live instruction area, pointer previews, a sound toggle and support for the browser’s reduced-motion setting. With reduced motion enabled, the flying butterfly appears at a fixed point and most movement stops. The coordinate caption still communicates the route. Full screen-reader usability, physical-device touch accuracy and contrast across displays need dedicated testing.

## 7. Level design and scalability

The campaign contains 120 solver-checked layouts on a 5 × 5 grid. It takes **623 taps** to clear them by the listed shortest routes, an average of 5.19 moves. Level 3 is a deliberate one-tap spectacle. Level 4 now takes three taps on its shortest route, easing the earlier jump to five.

| Campaign metric | Original 60 | BLOOM 2.0 |
|---|---:|---:|
| At least one largest opening merge can lead to a win | 33 of 60 | 93 of 120 |
| Every largest opening loses | 27 of 60 | 27 of 120 |
| Different winning lengths are possible | 18 of 60 | 58 of 120 |
| Multiple finishing positions | 20 of 60 | 59 of 120 |
| At least two winning sequences | 46 of 60 | 102 of 120 |

The additional layouts all allow a winning largest opening, and each has a shortest route with a merge of four or more. Across the whole campaign, 86 levels admit a route that always chooses a largest available merge with suitable tie-breaking. These counts describe the moves available. They do not measure whether a player will notice them.

| Classic range | Total shortest taps | Average |
|---|---:|---:|
| 1–20 | 61 | 3.05 |
| 21–40 | 95 | 4.75 |
| 41–60 | 100 | 5.00 |
| 61–80 | 114 | 5.70 |
| 81–100 | 129 | 6.45 |
| 101–120 | 124 | 6.20 |

The later puzzles include recovery boards. Length is only one indicator of difficulty. Observe how often players discover a wrong turn many moves after making it.

### What the earlier research established

Before development, a simulation sampled 26,000 nine-flower arrangements on a 5 × 5 board. The earlier run reported 24,704 layouts after removing repeated arrangements, rotations and reflections. Of those, 19,740 were solvable. The preliminary screen retained 17,234, including 16,839 different decision-tree structures. The screen looked for at least three choices with losing alternatives along a winning route and a 1–35% success probability under uniform random legal play.

Those are exploratory counts from the design phase. The original 60-level release used a simpler selection process. The study does not establish that 16,839 boards would feel different to players or that a campaign of 10,000 levels would hold their interest.

### How these levels were selected

The first three boards are unchanged. The other original levels keep their relative order. A seeded offline generator interleaves new boards and rejects rotated and reflected duplicates. It screens by shortest path, possible starting merges and merge size. A second search finds all possible final positions. A capped path count identifies puzzles suitable for Masterpiece. The daily, weekly and secret pools also reject repeated layouts during generation.

## 8. Engineering reference

The prototype is a static browser game. It uses HTML, CSS, JavaScript, inline SVG flowers and butterflies, the Web Animations API, Web Audio and local browser storage. The game needs no account of its own. Access to this hosted preview remains private.

| Source | Responsibility |
|---|---|
| dist/index.html | Board layout, menus, responsive styles and dialog containers |
| dist/puzzle.js | Reflected pairs, legal moves, bit masks and shortest-route search |
| dist/levels.js | Campaign, migration table, daily, weekly, secret and alternative-ending data |
| dist/play.js | Inputs, previews, drawing flowers, merge history, sound, hints and completion |
| dist/garden.js | Planting order, discoveries, butterfly playback, routes and garden controls |
| dist/garden.css | Meadow layout, lighting, wind, particles and motion |
| dist/lake.png and dist/meadow.png | Painted puzzle and garden landscapes |
| dist/engine.js | Date calculations, save migration, mode definitions, merge traits and replay |
| dist/extras.js and dist/v2.css | Modes, hybrids, sharing, import, export, hints and visual refinements |
| original.js and select.js | Original layouts and legacy generation code |
| build.js | Seeded 2.0 content selection and target enumeration |
| check.js | Cross-mode solver, reconstruction, old-level mapping and style checks |
| verify.js | Route checks and solution-table generation |

### Solver

Map each position to a zero-based integer using `5 × row + column`. The upper-left position is 0 and the lower-right position is 24. One bit per position describes occupancy. The solver ignores cosmetic properties.

For candidate center M and occupied point P, compute Q = 2M − P separately on both axes. Reject out-of-range reflections and count each opposite pair once. If M is empty and at least one pair is present, remove all matched endpoints and set M. Each move strictly decreases the number of occupied positions, so repeated moves cannot form a cycle.

A single occupied position has zero moves remaining unless Butterfly mode requires another destination. A wrong destination has infinite cost. For other boards, the best cost is one plus the smallest cost of a legal successor. A state with no winning successor has infinite cost. The search caches its results by occupancy mask. This produces both the shortest count and a suggested next move. The game clears the cache when starting a level.

**Expansion constraint.** JavaScript’s bitwise operators use 32-bit integers. A 6 × 6 board requires a different representation, such as BigInt or multiple words. The current grid layout, coordinates, reflection tables, flower placement and playback mapping also assume five rows and columns.

### Save compatibility and privacy

The current key is `bloom2`. If absent, the game reads the legacy `bloomLake1` save. Levels 1–3 keep their numbers. For old levels 4–60, the new number is twice the old number minus three. For example, old Level 4 becomes Level 5 and old Level 60 becomes Level 117. Classic scores, saved flowers, recorded routes, collection order, sound and night preferences migrate. Pre-route flowers need a replay to record their actual flight.

The record stores `garden` and `order` for Classic plants, `book` for other modes, `runs` for unfinished paths, `current` for the selected puzzle, `variants` for alternate wins and `crosses` for hybrids. Replaying the stored taps reconstructs the board and undo stack. A completed board reopens as a fresh attempt on reload. Each unfinished puzzle has its own path. Classic progress and the daily archive remain separate.

Use **? → Export save** to keep a local JSON copy. Use **Restore save** with your own 2.0 JSON backup on another browser. Check the confirmation before replacing local progress. Export a copy of any progress you want to keep first. Storage can be lost if site data is cleared. There is no automatic cloud sync or user account service. Avoid simultaneous edits in multiple tabs.

### Verification

Run these checks in the source checkout with Node.js. The first prints the Classic solution table. The second checks all modes. Run without the test fixture environment variable.

```sh
cat dist/puzzle.js dist/levels.js verify.js | node
cat dist/levels.js dist/puzzle.js dist/engine.js check.js | node
```

The verifier compares each solver-selected set of endpoints with a separate coordinate-sum test, checks that each destination is empty, replays each route and checks Butterfly targets. Shortest costs come from the game solver. The five board families are counted below. Masterpiece reuses Classic positions.

| Mode | Cases tested |
|---|---:|
| Classic | 120 |
| Daily Seed | 1,096 |
| Weekly Bloom | 52 |
| Secret Garden | 12 |
| Butterfly board and target combinations | 194 |
| **Total** | **1,474** |

## 9. Test evidence and open questions

- The reference runs contained 7,881 legal merges. Reconstruction matched the solved boards. The 60 original layouts matched their new indices. The Classic collection stayed intact during simulated special puzzles.
- Browser checks included a simulated five-plant garden, the first secret transformation and hybrid, the archive, a Daily Seed reload after one move, completion of that date and a postcard download. Preview layouts included 390 × 844 and 360 × 680 frames and a desktop viewport.
- Test on physical phones, especially older devices, before claiming consistent performance or vibration. Dedicated tests are still needed for assistive technology, all backup restore scenarios, date transitions and lengthy play. Screen captures and deterministic checks cannot measure player enjoyment.
- No player analytics are built into this prototype. A daily feature is a reason to return, not evidence of a daily habit.

### Recommended player test

Observe new players before explaining the midpoint. Measure time to the first intentional merge, whether they can explain the rule after Level 1, how they recover in Level 2 and whether they recognize the butterfly’s flight. Ask them to show another person their favorite moment. Test children and adults separately with appropriate consent. Avoid collecting identifying data when observation alone answers the question.

If players repeatedly tap flowers, improve the midpoint lesson. If they find solutions by scanning sprouts without thinking, try reducing the contrast of the sprouts after the tutorial. If they miss the connection between the board and the flight, briefly reveal the same five-by-five pattern in the sky. These are proposals for testing.

## 10. Earlier decisions and future scope

The concept stage explored closing eyes, folding paper, peeling stickers, creatures inheriting directions, cats entering boxes and neighbors flipping between awake and asleep. The cat puzzle allowed every legal sequence to succeed in the small sample. The directional creature game was harder to populate with solvable sparse boards. BLOOM offered a useful combination of visible symmetry, deceptive choices and a personal visual reward.

The design goal is a puzzle people voluntarily revisit. No playtest has established universal appeal, worldwide originality, a 10/10 rating or commercial performance.

### Next validation priorities

1. Observe first-time players using the three-stage hint system and completing a first Secret Garden. Ask what they think happened to their original plants.
2. Invite a small voluntary group to play for a week. Track whether they return without prompting, which daily seeds they revisit and whether the weekly hybrid feels worthwhile. Separate visits on the next calendar day and seven days later from multiple sessions on launch day.
3. Compare artists’ and players’ judgments of flower distinctness. Give near-identical flowers more recognizable silhouettes and seasonal habitats where needed.
4. Profile inexpensive physical phones before expanding the board. The current solver runs on the main thread. Consider moving searches to a worker before larger layouts. Keep a replayable reference route for each release.
5. Consider optional account-based recovery, fully distinct illustrated habitats, native distribution and an offline package after testing. Current meadows use variations on one landscape. This web prototype does not include those services.

## Appendix A · Classic solutions and spoilers

**Stop here to play without spoilers.** Each row gives one shortest route. The starting positions are occupied. Tap the indicated sprouts in order. A repeated coordinate is legal once it has cleared. For target challenges use the in-game hints, since a Classic route can end on the wrong position.

| Level | Starting dots | Shortest taps | One shortest route |
|---:|---|---:|---|
| 1 | B1 D1 A2 E2 A4 E4 C5 | 2 | C1 → C3 |
| 2 | A1 C1 E3 A5 C5 | 2 | A3 → C3 |
| 3 | D1 E1 A2 E4 A5 B5 B2 D4 | 1 | C3 |
| 4 | E1 E5 C4 A5 A4 A3 | 3 | E3 → C3 → B4 |
| 5 | E2 A5 D2 A3 E4 D5 | 5 | A4 → C4 → D3 → D4 → D3 |
| 6 | A2 E3 E2 B5 A4 E4 | 3 | C3 → D3 → C4 |
| 7 | C5 E1 A5 D2 A3 | 2 | B4 → C3 |
| 8 | A5 C3 D3 B2 B3 D4 D2 | 2 | B4 → C3 |
| 9 | E1 E5 C4 B1 A5 E3 | 5 | C3 → D3 → C2 → C3 → D4 |
| 10 | D3 A3 C5 E2 C2 D1 | 3 | D2 → B4 → C3 |
| 11 | D1 B3 A4 D3 C5 | 4 | C2 → B3 → C3 → C4 |
| 12 | B5 D2 D3 B2 E1 A3 | 3 | C2 → C4 → C3 |
| 13 | E3 A1 E2 E1 D1 C4 | 3 | C1 → D3 → D2 |
| 14 | A2 E5 B4 A4 A3 C2 D4 | 2 | C4 → B3 |
| 15 | B4 B3 A5 C5 B1 | 4 | B2 → B3 → B5 → B4 |
| 16 | A4 D4 B2 D3 E2 A3 | 3 | C3 → B3 → C3 |
| 17 | C2 E5 D2 C5 C3 B3 D3 | 4 | C4 → C3 → D4 → D3 |
| 18 | B3 A5 A3 D1 C1 C3 | 3 | C2 → A4 → B3 |
| 19 | D4 A2 A5 D1 C1 A1 | 5 | B3 → C2 → B2 → C3 → B2 |
| 20 | A4 B2 B3 A1 C5 B5 C2 | 2 | B4 → B3 |
| 21 | E2 B1 D1 B2 A4 C2 B3 | 4 | D2 → C2 → B3 → B2 |
| 22 | E4 A4 B2 B3 D1 A3 D2 | 4 | C2 → C4 → C3 → B3 |
| 23 | A5 C2 C3 E4 C4 A1 | 5 | B4 → D4 → C4 → C3 → B2 |
| 24 | E1 C4 A3 C5 E5 A1 E2 | 4 | C2 → C3 → C4 → D3 |
| 25 | E2 E5 A4 D1 B1 D2 C4 | 6 | C1 → C3 → C2 → C3 → D4 → D3 |
| 26 | D5 E4 A1 A2 C2 A3 E1 E5 | 5 | B2 → C2 → D3 → D4 → C3 |
| 27 | C1 B1 E5 A2 B4 C5 | 5 | C3 → D4 → C4 → B3 → B2 |
| 28 | A1 E3 E4 D5 A3 B5 C1 | 4 | A2 → C5 → C3 → D3 |
| 29 | D3 A1 E1 B1 B3 B4 D1 | 6 | C3 → B2 → C1 → D1 → B3 → C2 |
| 30 | B2 D1 E1 B5 E2 B3 D3 | 4 | C3 → D2 → C2 → D2 |
| 31 | E5 C1 E3 A2 A4 A3 | 5 | B2 → A3 → C3 → D4 → C3 |
| 32 | E2 D4 E5 A1 B4 C1 C2 B5 | 5 | C4 → D3 → C4 → C3 → B2 |
| 33 | D5 D2 A2 B4 C3 E5 E2 | 6 | C2 → D4 → D3 → D4 → C4 → C3 |
| 34 | D3 D1 B1 B3 E3 D4 E1 | 4 | C1 → C3 → D2 → D3 |
| 35 | A1 C2 D4 E4 B4 B3 C1 | 6 | D3 → C3 → C2 → C4 → C3 → B2 |
| 36 | D4 B5 E3 B1 A2 C2 D5 | 4 | B2 → C3 → D3 → C4 |
| 37 | C2 B2 D4 E5 D2 C1 B1 E2 | 3 | D3 → D2 → C2 |
| 38 | C5 C2 D5 B5 D3 D1 A5 E3 | 5 | C3 → B4 → D4 → C4 → C3 |
| 39 | A2 A3 D3 E4 B4 B1 A5 | 6 | C3 → B3 → B2 → B3 → C3 → B4 |
| 40 | E1 B4 C2 A5 A3 D4 D3 | 4 | C3 → B3 → C4 → C3 |
| 41 | E5 D5 A1 C1 C5 B3 B2 A5 | 5 | D3 → C3 → B4 → B3 → C4 |
| 42 | E3 C4 A3 C1 A5 A1 C5 E2 | 3 | C2 → A4 → C3 |
| 43 | A4 C5 E3 A1 E2 C3 D2 | 6 | B2 → C2 → C3 → C4 → C3 → D3 |
| 44 | A4 E5 B1 D4 A3 E3 D5 C4 A5 | 4 | C3 → C5 → B4 → C4 |
| 45 | B3 D5 A1 C5 E1 D3 D2 C3 | 7 | C1 → C2 → D4 → D3 → C3 → C4 → C3 |
| 46 | D3 E3 C1 B3 D5 A2 C4 A3 | 5 | D2 → D4 → D3 → C3 → B3 |
| 47 | D2 E1 E5 C5 E2 D5 A3 | 4 | D3 → C4 → D4 → D3 |
| 48 | C5 E2 A3 B5 C3 E5 E1 D5 | 3 | C4 → C5 → D3 |
| 49 | B2 C3 D4 B1 A4 A5 D1 E5 | 7 | C1 → D3 → B4 → C4 → B4 → B3 → C3 |
| 50 | B5 B2 C3 D3 A2 D4 C4 E3 A3 | 4 | B3 → C3 → D3 → C4 |
| 51 | A3 B1 E5 B3 C2 B5 A1 | 6 | B4 → C4 → C3 → B2 → B3 → B2 |
| 52 | A3 B4 B2 C4 A4 E1 E4 A5 | 5 | C2 → D3 → B3 → C3 → B4 |
| 53 | A5 A4 C1 A2 A3 B3 B1 E5 E3 | 6 | B2 → A3 → C3 → D4 → C3 → B4 |
| 54 | A4 B4 C1 E3 A1 C2 C5 D2 | 5 | B1 → B3 → B2 → D4 → C3 |
| 55 | E1 C2 A3 B2 A2 A4 C3 D4 | 5 | D2 → C3 → B2 → C2 → B3 |
| 56 | E1 B3 E2 D3 A1 C1 B5 C4 E4 | 4 | E3 → C2 → D1 → C3 |
| 57 | E5 C4 E2 D5 B4 D3 B2 C1 A2 | 6 | D4 → C3 → C2 → C3 → D4 → C4 |
| 58 | A5 B2 E3 B3 D2 C3 D5 B5 | 5 | C2 → D3 → C4 → C3 → B4 |
| 59 | B2 D4 C4 E2 A4 D2 E4 D1 | 5 | C2 → B4 → C4 → D3 → D2 |
| 60 | E5 A3 C1 A1 D4 C3 B2 D2 | 5 | A2 → C2 → B2 → C3 → D4 |
| 61 | C4 D2 E3 A3 C5 C1 E1 B3 B2 | 4 | D1 → C2 → C3 → C4 |
| 62 | D1 D4 D2 C2 C3 A2 E5 A3 C5 A5 | 7 | B2 → B3 → C3 → B4 → D5 → D3 → C3 |
| 63 | C4 C2 C5 A3 D3 D5 E1 A2 | 5 | B2 → C2 → D4 → C3 → C4 |
| 64 | E1 E3 D4 B5 C3 E4 C5 A1 B4 | 6 | C1 → D2 → D3 → C4 → D4 → C4 |
| 65 | B1 B2 C2 A4 B4 E5 E2 D2 C3 | 6 | B3 → B2 → C2 → D2 → D4 → D3 |
| 66 | E5 C3 D1 B4 D3 C2 D4 A3 A5 | 4 | D2 → C4 → B4 → C3 |
| 67 | A4 B5 E2 B2 E5 B4 C2 C5 | 5 | B3 → D5 → C4 → D3 → C4 |
| 68 | A1 A2 A3 D5 C2 E1 D1 C1 B2 E2 | 5 | B1 → D2 → D3 → C2 → B2 |
| 69 | D3 E4 E1 C1 D5 E2 A2 E5 D1 | 6 | C2 → E3 → D2 → D3 → D4 → D3 |
| 70 | B3 B1 D1 A4 D4 D2 E1 A5 A3 | 4 | C3 → D3 → C2 → B3 |
| 71 | E5 A4 A5 B1 A2 E3 A1 B2 A3 | 6 | C5 → C3 → A3 → B4 → B3 → B2 |
| 72 | A1 A3 C3 E1 B1 D5 B3 D4 C2 | 6 | C1 → C4 → B3 → B2 → C3 → C2 |
| 73 | B2 A1 A2 B3 B5 E3 E4 C5 E5 D1 | 7 | B4 → C3 → B3 → C2 → C4 → C3 → D3 |
| 74 | C3 E5 C2 E2 B1 A3 B4 D5 C5 D3 | 7 | D2 → C2 → B3 → C3 → C4 → C3 → D4 |
| 75 | B1 B2 A3 D4 E5 A5 B3 A4 C3 | 6 | C5 → C4 → C3 → B2 → B4 → B3 |
| 76 | C5 D4 A2 B1 B3 A1 B4 C2 D3 | 6 | B2 → C3 → B2 → B3 → C3 → C4 |
| 77 | C1 D3 B5 B2 D5 C4 C2 B3 A3 A2 | 7 | B4 → B3 → C3 → B3 → C4 → C3 → C2 |
| 78 | A5 B4 E2 D5 E5 D1 D2 C5 A4 | 6 | C3 → D3 → B4 → D5 → D4 → C4 |
| 79 | C2 B3 A2 E1 A3 E5 E4 B2 B5 | 6 | D3 → B4 → C4 → B3 → C3 → D2 |
| 80 | B2 B3 B1 E5 A5 A4 C2 C1 E4 C5 | 5 | D3 → C2 → B5 → B4 → B3 |
| 81 | C4 A1 C5 B1 B2 B4 C1 D4 E4 D3 | 7 | C2 → B1 → B3 → B2 → C3 → C4 → D4 |
| 82 | C1 B2 A4 E2 B1 A3 D4 C4 B4 E5 | 7 | B3 → B2 → B4 → C3 → D4 → C4 → D3 |
| 83 | E1 A3 B5 A5 D1 B3 C5 C2 C3 | 8 | D2 → A4 → B4 → B3 → C2 → C3 → C4 → C3 |
| 84 | B1 B3 D2 B4 B2 D5 E2 C3 E5 E4 | 5 | C2 → D4 → C4 → D3 → C2 |
| 85 | E4 E1 E5 D4 A1 D2 E2 C3 B3 E3 | 5 | C1 → D3 → C3 → E3 → D3 |
| 86 | B1 D5 E4 A4 E3 E1 C4 C3 E2 B2 | 7 | D2 → D3 → C2 → C4 → C3 → D3 → D4 |
| 87 | B2 B1 A5 B4 D5 D2 A4 A2 A3 | 8 | B3 → C4 → B4 → C3 → A4 → A3 → B3 → B2 |
| 88 | B4 A2 D5 B5 E4 E3 D4 A4 E1 A1 | 7 | C1 → D2 → C3 → C5 → C4 → B4 → C4 |
| 89 | C4 A5 A4 B2 C3 B1 D3 A1 D4 C2 A2 | 6 | B3 → B4 → C3 → B2 → B3 → B2 |
| 90 | D4 B5 A2 D5 C5 D1 D3 C3 E3 D2 | 5 | C4 → B3 → D3 → C3 → D3 |
| 91 | C1 E4 B4 D3 A1 A3 A4 A5 C5 B3 | 7 | B1 → B2 → B3 → C3 → C4 → A4 → B4 |
| 92 | B5 C3 A2 D3 E3 E1 D2 A1 D5 B1 | 5 | B2 → E2 → C4 → C2 → C3 |
| 93 | D4 E4 D5 C2 D1 A4 E5 B5 B4 D3 A1 | 8 | D2 → B3 → D3 → C3 → C5 → C4 → D4 → C4 |
| 94 | C4 D1 A3 A5 B5 C5 E4 D4 C2 A1 | 5 | C3 → A2 → B4 → C3 → C4 |
| 95 | E1 D4 D2 D1 A5 D3 D5 C3 E3 B5 | 7 | E2 → B4 → C5 → C3 → D2 → C4 → D3 |
| 96 | B3 A5 D1 D2 D4 A4 C4 C2 B1 A3 | 7 | B2 → B3 → C2 → A4 → B4 → C4 → C3 |
| 97 | C4 E1 A5 D1 B3 C2 E2 D2 B4 B1 B5 | 6 | C1 → C3 → C2 → D2 → B4 → C3 |
| 98 | B5 E2 B1 A1 D5 C4 A4 E3 D3 E4 | 5 | C2 → B3 → D3 → C4 → D4 |
| 99 | B1 A2 C4 A5 B3 A1 C2 C3 D5 C5 | 7 | B5 → B4 → B3 → B2 → B3 → C4 → C3 |
| 100 | A5 C2 B2 E3 E2 B4 B5 C1 A2 D4 | 7 | D2 → B3 → B4 → C3 → B4 → C4 → B3 |
| 101 | E3 D1 D4 D5 E2 C4 C5 B3 C2 B5 B2 | 6 | C3 → D3 → C3 → C4 → D3 → D4 |
| 102 | D2 B1 D1 A1 B2 D5 C3 B5 E5 D3 | 5 | B3 → D4 → C3 → B2 → C2 |
| 103 | E3 B3 D5 D1 D3 B2 D4 A4 A1 D2 | 7 | C3 → B2 → C2 → B3 → D3 → C3 → D3 |
| 104 | E5 A2 C1 E3 D4 A1 B4 E4 E2 A4 | 5 | A3 → A2 → C3 → C4 → D3 |
| 105 | E2 D1 E3 B3 D3 C3 A5 A4 C1 C4 C2 | 6 | B4 → C3 → D3 → D2 → C3 → C2 |
| 106 | E5 D5 D3 A5 E3 C1 E4 B4 A2 A1 | 5 | C2 → D4 → C4 → C5 → C3 |
| 107 | C4 E2 E4 D3 C2 B4 A4 D2 E5 B2 A1 | 6 | B3 → E3 → C2 → C3 → D4 → D3 |
| 108 | E5 B2 A1 A4 A3 E4 D3 A2 D1 D4 | 5 | C3 → B3 → C2 → B3 → C3 |
| 109 | B4 A5 A2 A3 C2 B5 D4 B3 E4 E1 C5 | 8 | B2 → C2 → C3 → C4 → D4 → C4 → C3 → B4 |
| 110 | A4 E4 B5 A1 D2 B4 E3 D5 B2 D1 | 7 | C2 → C5 → D3 → D2 → C3 → C4 → B4 |
| 111 | C2 C4 D3 E2 C5 A1 E5 D4 A3 A4 A2 | 8 | B2 → A2 → C2 → B4 → C4 → D5 → D4 → C3 |
| 112 | D2 B5 E4 B2 E1 E5 B1 D5 B4 B3 | 7 | C2 → B2 → B3 → C5 → D3 → C3 → D4 |
| 113 | D4 E3 C1 B2 C3 D1 A3 B3 C2 E4 E1 | 8 | E2 → D2 → D3 → D2 → C2 → D3 → C3 → B3 |
| 114 | D3 A1 E5 D4 D1 E2 E3 C5 E1 A3 | 5 | C1 → C4 → C3 → D2 → D3 |
| 115 | B5 E3 B4 E5 C4 A4 D2 E2 C5 C1 D3 | 8 | E4 → E3 → D4 → C3 → C2 → B4 → C4 → C3 |
| 116 | A2 B1 C5 B4 C2 E1 D3 D1 C1 D4 | 5 | B2 → D2 → D1 → C1 → C3 |
| 117 | E5 A1 D2 E2 A2 A3 B4 B3 C2 C4 A4 | 8 | B2 → A2 → A3 → C3 → D3 → D4 → C3 → B3 |
| 118 | E2 E3 D5 B1 C5 C2 D3 C1 B5 A5 | 5 | D2 → C3 → B4 → C3 → C4 |
| 119 | B3 D1 E2 C5 A3 B4 D3 C1 B2 D2 | 5 | C2 → D2 → C3 → B3 → C3 |
| 120 | C2 A2 E1 A4 B2 C3 E3 A5 E2 B1 | 5 | D2 → C2 → C4 → B3 → B2 |
