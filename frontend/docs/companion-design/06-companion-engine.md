# Companion engine design

## Contract

The player owns the solution. Companions have a life outside the board. Their powers open interactive scenes in the garden, change how the player experiences their collection and leave something personal behind. No new hints, forced moves, modified boards, rewards, currencies, timers, streaks, paid chapter keys, or friendship decay. The existing puzzle advisor and economic calculations are separate legacy behavior.

One companion can be equipped. Anyone owned can be visited from the shelf without equipping them. An unowned companion offers chapter one and a reversible power demonstration using sample flowers. Buying still uses the existing market. Ownership grants the entire book, a usable signature power immediately, and unlimited replay. The player can jump to any unlocked chapter after a spoiler prompt. Reading unlocks personal variations. No player has to sit through a story to access the power.

### A complete visit

1. In My Garden tap Pip, then **Wake a flower**. Select a collected flower or the supplied house daisy. An overlay borrows its appearance. The saved plant and puzzle route remain intact.
2. Tap the petal to wake it or select Wake from the action list. It walks away. Pip draws a door in the soil. **Why does Pip do that?** opens his book at chapter one, with a way back to the sleeping flower.
3. At the crossing, pick footprints or bells. The scene reacts immediately. Save the preference explicitly. Returning to the alternative in a reread cannot overwrite it by accident.
4. Finish the book. On the next deliberate garden entry, a small gate appears beside Pip. Open it to see the saved answer play out. The scene is also available under Memories. It never interrupts a solve or expires.
5. Pick a different flower next time. It knows how to use the crossing. The flower’s colors come from your selection. The route, score, ownership and number of plants remain the same.

## One interaction for each cast member

Each row specifies the smallest playable version of the fantasy. A scene has an entrance, an action with a visible consequence and a voluntary return. The last column is the remembered response pair in manuscript order. Scripted behavior can be repeated indefinitely. A scene is a garden overlay with its own props, independent of the five plant slots.

| Catalog ID and character | Activate and act | What changes | A / B memories |
|---|---|---|---|
| pip · Pip | Wake a flower and draw a path to its destination | A flower walks to work and comes home by your route | Footprints / bells |
| mushroom · Dot | Shrink under a mushroom and choose a seat | The garden becomes a theater at ant scale | Cape seat / announcer’s horn |
| acorn · Oak | Grow a memory tree and turn over a leaf | Replay a selected saved flower or compare eyewitness accounts of the picnic | Rope / pie |
| cactus · Spike | Pour a sand dune and aim the lantern | A desert colony emerges in the shade you create | Sled ridge / cup tunnels |
| peach · Peach | Turn a branch through four seasons | Skate an outline on the frozen pond, then see it in spring petals | Lesson / cushion |
| bunny · Mochi | Unlock a tunnel and choose its exit | Walk through an underground kitchen to a new view of home | Pear chute / fish shadows |
| frog · Hop | Gather a cloud and direct rain onto leaves | Tiny performers use each drop as a springboard | Count / shell window |
| duck · Sunny | Fly the kitchen along a route of cloud islands | Land, open the hatch and serve breakfast above the garden | Map / pancake |
| chick · Peep | Offer a hatchling shelter or company | The creature signals when it wants to come out, then chooses a nook | Privacy sign / cooking club |
| cat · Miso | Enter a consenting dreamer's stage and restore missing spectators | Run a comic performance from the wings or the seats | Whiskered lemon / extra fork |
| fox · Ember | Pick a bloom and guide the ash carried by wind | A field of glowing descendants grows where the ash settles | Pocket hammock / twin flowers |
| bear · Maple | Fold a village around a garden bench | Visit the new room through a miniature train window or portrait gallery | Train stop / portrait |
| turtle · Moss | Slide between then and now at one fence post | Older art and current garden overlap, with optional verified flower replays | Cabbage paddles / trouser flag |
| bee · Buzz | Cross two flower appearances and choose a scent | Grow a new decorative hybrid with an illustrated family label | Sneezing mint / tablecloth violet |
| ladybug · Ruby | Stage a puppet ritual and invite a spirit | A spirit sits among the audience, then takes a bow | Stamp / blue curtain |
| panda · Bao | Raise an island and arrange its threshold | A floating home receives visitors when its inhabitant opens the gate | Moat / hinged tooth |
| otter · River | Invert the waterline and dive after lost objects | Return objects to a moving underwater lighthouse | Silver school / blinking mirror |
| owl · Hoot | Look through a feather and address the spirit court | Familiar garden features become streets where spirits live | Baker’s bell / chalk question |
| butterfly · Iris | Borrow an animal shape and perform a role | Change scale and perspective in a new play, then take a bow as yourself | Wave / mustache |
| axolotl · Lumi | Choose three petals and welcome a new creature | A unique combination of traits inhabits a nursery and draws its own map | Wheel / letter jar |

Powers can be played before reading. In that case use a generic cast of prop characters and no family revelations. A deferred reply uses the scene's common ending and a neutral prop, with both answers still available. For example Iris performs with the Gardener operating the curtain, and Lumi's courier runs the post office. For existing scenes where a choice supplies an essential action, let the named character complete the task unassisted when deferred.

## How magic persists

Use a small vocabulary of scene actions across the twenty books. Select and place, trace and follow, reveal paired layers, switch form, invite a resident, and combine appearances. Each has a one-tap or keyboard counterpart. A skipped gesture leads to the same result. Cache only the current scene and release it on exit. A suspended scene resumes at its last confirmed step, never mid-animation.

Remember one active arrangement per companion with Reset and Replace. Before replacing a custom resident or layout, preview both, require confirmation, and retain the earlier one in a small private album until explicitly removed. Proposed album capacity is twelve creations per profile. If full, allow temporary play and prompt for a slot only on Save. No deletion happens automatically. The nursery and the album reference the same creature. Removing an active creation first requires choosing a replacement or clearing its display.

- **Lumi** borrows one palette, one silhouette family and one behavior from three petals. Repeats and house samples are allowed. A versioned lookup maps each input appearance to a curated trait, with compatible outlines and motion. Example, rose palette + lily shape + a climbing vine’s habits produces a red lantern creature that tries to climb the reading lamp. Show all three inherited traits before confirming. A creature remains the same across devices even when its source variant rotates out of the collection. Store resolved trait IDs and recipe edition. Never promise global uniqueness. Give the creature a prewritten nickname locally. It can visit the garden without joining the paid roster.
- **Buzz** applies color and petal shape from two chosen appearances, then a scent animation from the recipe. Keep the lineage on a decorative label, separate from campaign solutions, social hybrids and achievements.
- **Bao and Maple** use fixed sockets with an ordered selection of authored props. **Oak and Moss** can show legitimate recorded paths. When earlier scenery is unknown, label the illustrated scene as the character's recollection. Never fabricate the player's actual garden history.
- **Story relationships** live in authored scenes. After Mochi, Bao or Iris and Lumi have been read, tap a blue stitch in that completed companion’s book to see a small postscript about where the fiber came from. Before then it is simply blue thread. No purchase is required to understand any individual ending.

## Reading and state rules

Treat content, access, reading, equipment and memories independently. One book per existing ID, one stable chapter ID per numbered scene, at most one remembered decision per first-edition book. Navigation order is a separate field from IDs. Each chapter references ordered shots with panel art sizes, spoken lines, narrator, visual description, translation keys, optional response branches and a shared return shot. Never execute behavior embedded in downloaded text. Use a fixed set of supported scene actions.

| Event | Durable effect | Edge case |
|---|---|---|
| Open story | Save the local reading position after a shot is in focus | Returning from a demo restores the market, never a purchase prompt |
| Finish chapter | On explicit completion add the chapter ID once | Skipping ahead leaves gaps marked unread. Reading a transcript counts exactly the same |
| Choose response | Preview in memory until Keep this memory | Closing a preview retains the last confirmed answer |
| Complete all first-edition chapters | Make the book’s ending cover and garden scene available | Only show the personal variation when the reply is confirmed |
| Enter garden | Offer one unseen callback for the equipped character, then oldest remaining by catalog order | When companions are hidden, use the Memories list only. Dismissal keeps access |
| Finish callback | Mark that response edition seen | Replays never create duplicate props. Changing the reply changes the displayed prop |
| Reset response | Explicitly restore neutral props and offer the choice again | Preserve chapters and existing creations |
| Change outfit or companion | Swap the visible visitor | Keep unfinished reading, replies, props and nursery occupants |

The relationship labels **Met**, **Traveling together**, **Story complete** and **Shared memory** derive from opening, ownership, chapter coverage and a confirmed callback respectively. Keep the flags independent so a player can own a companion before reading. No experience score. Offer post-story chatter only in home and garden, once per visit at most, after checking the matching chapter and choice. No guilt messages, invented dates or claims about a player's emotions. Existing Show, narration and reduced motion preferences take priority.

## Integration boundaries for a future build

1. In the frontend keep a versioned content index keyed by `content/companions.ts`. Use `content/market.ts` and its existing ownership helper for starters, purchases and legacy selections. Keep a permanent access record for a valid grandfathered selection before changing equipment. Validate any such migration on the server from the previously accepted profile. Never accept a story field as proof of ownership.
2. Register the shelf in `navigation/routes.ts` and `navigation/panels.tsx`. Give the reader its own surface in `navigation/GameNavigator.tsx` outside the shared scroll container. Add exhaustive screen entries in `content/chatter.ts`, silence `components/RoamingCompanion.tsx` during reading and suspend automatic scene changes. Respect normal navigation back and safe areas. The garden is the only scene host. Market samples use a disposable copy.
3. Ship backend schema support before enabling writers. Use an optional versioned companionStories branch in `progress/world.ts` mirrored by the backend progress model and validator. Store stable chapter IDs, confirmed option IDs or explicit reset, per-choice seen flags, bounded creation recipes and scene selections. Reject unknown combinations, oversized arrays and malformed data with a recoverable sync message. Allow sample completion on unowned books. Keep the existing save size checks with ample headroom. Exclude all art, free text, sample results and public sharing from this branch.
4. In `progress/merge.ts` and `mergeWorld`, union chapter and seen IDs. For choices, store a monotonic revision per character and a stable operation ID to deduplicate retries. Concurrent differing answers from the same prior revision keep both as candidates. Display the current local answer until the player chooses which to keep. Resolution supersedes both. Apply the same rule to conflicting saved creations and deletions. Preserve excess incoming creations in a local recovery copy pending slot choice. Never silently delete a guest’s work. Old clients omitting the branch leave the server copy intact.
5. In `store/local.ts`, key bookmarks by profile or guest generation, book, edition, chapter and shot. Use account bookmarks first on sign-in and offer the guest position when different. Scope pending writes and caches in `features/auth/services/session.ts` to prevent cross-profile reads after sign-out. Text should ship offline, art may download by chapter with a cache limit. Preserve the last valid edition until the replacement validates. A retired shot falls back to its chapter start. Later bonus chapters never revoke completion.
6. Existing scoring, coin calculations, quests, puzzle records and server route replay receive zero writes from stories. Story operations never write `world.unlocked`, `stages`, `rewards`, `shared`, `hybrids` or the board. Keep old economic accounting separately until a deliberate migration can preserve balances. Any product decision to remove the existing bonus system needs its own specification.

## Verification before release

- Validate twenty unique catalog IDs, chapter order, all branch destinations and return paths. Traverse A, B and defer for each book. Check every translated shot has a speaker or visual description, every finale has an exit and every prop has an accessible action.
- Compare identical saved games before and after reading, playing every power and switching companions. Confirm the same board, moves, ranking, coin balance and purchases aside from existing independent equip behavior. Include empty saves, legacy selections and a full flower history.
- Interrupt a decision, double-tap confirmation, go offline, sign in with conflicting guest choices, sign out during an art download, fill the album and replay older chapters after an update. Exercise absent and corrupted artwork. Check an old client cannot erase new data.
- Test web keyboard and screen readers, Android back, iOS edge swipe, small phones, tablets, large text, RTL, reduced motion and hidden companions. Verify all ninety chapters in transcript and panel order once storyboarded.
- Run the existing frontend and backend tests plus story-specific cases only during implementation. Production gates include art review, actual player interviews and device tests. This document describes a proposal.
