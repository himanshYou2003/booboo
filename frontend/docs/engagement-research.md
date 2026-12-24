# Why players come back and what BLOOM can learn

## Product decision

Give a player three satisfying ways to finish a session. Grow one flower, improve one route, or complete a set. Make the next goal easy to find when they choose to return. Keep every earned flower after a break.

This analysis uses published accounts, observed product rules and an exhaustive analysis of BLOOM boards. It has no access to either company’s code, player cohorts or private experiments. It cannot identify a single cause of repeat use. BLOOM has no measured retention lift yet.

## What the reference products tell us

| Observed behavior and evidence | Plausible reason to return | Decision for BLOOM |
| --- | --- | --- |
| King described high drop-off at an early version of level 65, changing that level, and designing for variety in [UK parliamentary testimony, Q1266 onwards](https://committees.parliament.uk/oralevidence/9464/html/). | A difficult puzzle can sustain interest if another attempt teaches something. One confusing bottleneck can cut off an entire campaign. | Vary challenge within each ten-level meadow. Preserve undo and free hints. Test specific opening traps before increasing difficulty. |
| [King designers interviewed by Mobilegamer](https://mobilegamer.biz/how-king-defines-a-good-candy-crush-saga-level-and-why-it-constantly-prunes-the-bad-ones/) describe separating difficulty from enjoyment and looking at abandonment alongside retries. | Players who can explain a failure have a reason to try a new plan. Many retries alone could also signal frustration. | Show the shortest target before the first tap and the route after a win. Give credit for any valid solution. Offer a replay only for a previously solved level with room to improve. |
| A [Candy Crush community description of Daily Win](https://community.king.com/en/candy-crush-saga/discussion/415852/daily-win) describes accumulating six stickers toward a chest. This is an example from one version of the feature. | A visible partial collection makes the next small goal legible. | Seven dated flowers become inputs to a Weekly Bloom. The reward uses the player’s own flowers. The next week leaves previous sets available. |
| Snapchat shows [reciprocal daily exchanges](https://help.snapchat.com/hc/en-gb/articles/7012394193684-How-do-Streaks-work-and-when-do-they-expire) and [changing friend symbols](https://help.snapchat.com/hc/en-us/articles/7012335460372-What-do-my-Friend-Emojis-mean-on-Snapchat). A [restore option](https://help.snapchat.com/hc/en-us/articles/7012318024852-I-lost-my-Streak-How-do-I-restore-it) can be available. | A small symbol can stand for a shared history. Reciprocity is specific to messaging. A solo puzzle cannot assume the same motivation. | Preserve visible progress through permanent gold petals. Keep the existing optional challenge and postcard sharing. No contact access, mandatory invitations or expiring streak. |
| [MediaSmarts youth interviews, p. 38](https://mediasmarts.ca/sites/default/files/publication-report/full/to-share-or-not-share.pdf#page=38) describe pressure and low-effort exchanges to maintain streaks. Qualitative evidence cannot estimate prevalence. | A growing counter may come to feel like an obligation, even when the activity loses meaning. | Let players catch up in any order, prevent future-day play and make a perfect week optional. No loss for missing a day, countdown or paid repair. |

The distinction between competence, autonomy and relatedness in [motivation research](https://selfdeterminationtheory.org/SDT/documents/2006_RyanRigbyPrzybylski_MandE.pdf) suggests three separate questions for playtests. Did players learn a move, choose their goal and have something they wanted to show someone? The third is a hypothesis for future testing. No social network was added.

## What the boards make possible

BLOOM takes every opposite pair around a tapped empty cell and replaces the group with one flower. A tap that captures several pairs can save moves. A legal tap can also leave a board with no winning continuation. These two properties create different kinds of difficulty.

The first 120 layouts keep their original order. Each of the next 88 meadows opens with a multi-pair opportunity, offers alternate winning destinations on the third puzzle, eases the move target at the sixth and ends with its longest route. These are the actual shortest move sequences by position in a meadow.

| Levels | Moves in order | Mean | Boards with multiple winning first taps | Boards with a losing first tap | Boards with a longer win |
| --- | --- | ---: | ---: | ---: | ---: |
| 1–120 | Original sequence | 5.19 | 92 | 85 | 58 |
| 121–300 | 3, 4, 5, 4, 6, 4, 5, 6, 5, 7 | 4.90 | 136 | 142 | 106 |
| 301–650 | 4, 5, 6, 5, 7, 4, 6, 5, 7, 8 | 5.70 | 303 | 290 | 247 |
| 651–1,000 | 4, 6, 5, 7, 6, 5, 6, 7, 6, 8 | 6.00 | 313 | 281 | 245 |

Method for reproducing these counts with [the puzzle engine](../src/engine/puzzle.ts) and [catalog](../src/content/layouts.json) — enumerate all 25 first taps, discard unchanged boards, and check whether each child has a winning route with the solver. For longer wins, traverse solvable children until a solved board exceeds the shortest depth. Deduplicate by board and depth. Columns overlap. A losing opening means at least one possible wrong move, independent of how often players choose it.

**656 boards offer a genuine move-saving replay.** On level 1, C1 → C2 → C4 → C3 wins in four taps for 130 points. C1 → C3 wins in two for 150. The faster route earns a gold petal, and replaying the slower route preserves the petal and personal best. Hints remain free. On the other 344 boards any win earns gold, so repeated attempts for the same score would be pointless. Alternative endpoints and alternate routes offer different goals.

**More moves do not guarantee more challenge.** In the last band, 313 of 350 boards admit multiple winning first taps. A longer route can be more forgiving. Repeating the same ten-position rhythm for many meadows could also become predictable. Playtest the transitions at 120, 300 and 650 and sample later meadows before adding more content.

## Progression and release boundaries

- The Classic campaign has 1,000 levels in 100 named meadows, 5,600 optimal moves, and a maximum of 240,000 Classic points. Each level pays 100 plus 25 per optimal move, less 10 per extra move. The home ribbon abbreviates large scores. Score details retain exact totals.
- Masterpiece reuses 916 Classic boards. Butterfly adds 2,103 target challenges. The first Secret Garden opens at five plants, the second at twenty, and each subsequent one at another ten through 1,000. The 100, 250, 500, 750 and 1,000 plant milestones award discovery titles.
- The 1,096 Daily Seed and 52 Weekly Bloom layouts cycle with separate dated records. Week one starts 1 December 2026. Returning from a daily win keeps that week available. Completing seven days unlocks the hybrid regardless of gold status.
- Published Classic, Daily, Weekly and Secret boards are unchanged. Endless keeps its original keys. Its first map number moves from 121 to 1,001. Previously completed Endless boards remain replayable. An unfinished locked run remains saved until its map stop opens. Deploy the matching API and seed the expanded catalog before releasing clients. Keep a pre-upgrade backup when testing older clients.
- The map and directories limit rendered items. A Classic score uses precomputed shortest length only for the matching board and mode. Target challenges still solve for their specified destination. A test save with one optimal finish per Classic level, the final Secret Garden and an unfinished Endless run used 100,185 bytes. This is one fixture. The 2 MiB import cap remains relevant for players with very large archives.

## How to decide whether it works

1. Run moderated, voluntary tests with new players and returning players. Ask them to solve a first meadow, explain a combo, recover from a losing move, find a replay and complete an archived week. Record where they hesitate and what they think will be lost after a missed day.
2. Compare the same boards with and without visible mastery goals in an opt-in pilot. Randomize by player, keep hints and content identical, and choose sample size and duration before viewing results. Separate existing 120-level finishers from new players.
3. Measure day 1 and day 7 voluntary returns among first-time solvers with complete observation windows. Pair those rates with reported enjoyment, perceived control, return after a missed day and successful use of catch-up. Track the fraction of players improving a route among those eligible to improve.
4. For each level, compare first-attempt wins, retries, hints, exits before a second attempt and completion within seven days. Separate end-of-meadow stops and technical failures. Review replays with consent before deciding whether to adjust teaching, controls or difficulty. Reject changes if players report more pressure or less enjoyment, even if visits rise.
5. On a lower-end Android release build, compare tap-to-first-frame, merge frame times and fast map scrolling with empty and full saves. Watch the 95th percentile and dropped frames over several runs. A 60 Hz device has about 16.7 ms per frame. Web checks and solver tests cannot establish native responsiveness.

This release adds no behavioral tracking. Those measurements require a separate consent and privacy plan. Time spent alone is a poor success criterion because it can include confusion, interruptions or technical delays.
