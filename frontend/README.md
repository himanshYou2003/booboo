# BLOOM

A portrait puzzle game for Android, iOS and the web, built with Expo SDK 54, React Native and strict TypeScript. The design and original Classic coordinates live in [BLOOM.md](BLOOM.md).

See the [full-stack instructions](../README.md) for automatic account sync.

## Play locally

Use Node 22.13+ or a newer compatible Node release and npm. Run `npm ci` on a clean checkout.

- `npm run web` opens the browser version.
- `npm start` starts Metro. Use a development client or Expo Go compatible with SDK 54.
- `npm run android` targets a connected Android device or emulator.
- `npm run ios` targets a simulator on macOS with Xcode.

Choose the play card on Home. Tap the ring on Level 1, then tap the center. Open **My garden → My collection** and tap the flower numbered 1 to play back your solution. Open Adventure for the level map and optional challenges. Five different Classic wins unlock the first Secret Garden.

Tap the score ribbon to see exact totals for each mode. Home abbreviates scores from 10,000 upward. Only Classic points count toward the leaderboard. Large saves can briefly display an ellipsis while the game calculates scores in batches.

## Companion comics

Open **My garden → Companion comics** to read *The Blue Thread*. Every companion has a free opening chapter. Owning the companion opens the rest of the book. Individual market cards also open the reader. Scroll through the illustrations, use **Text** for prose, or select **Chapters** to jump or reread. Each story remembers one changeable reply. Finish all its chapters to see your garden memory in the chapter list and on the garden banner when that companion is equipped.

Reading position, completed chapters and replies stay on this device, separately for each account and guest session. Guest reading data does not transfer to a signed-in profile. Stories do not affect puzzle records or coins.

The [manuscripts](docs/companion-design/README.md) feed the offline shelf. After editing them, run `node --import tsx scripts/compile-stories.ts` from this directory and commit the regenerated `src/features/stories/books.json`. Keep chapter and panel ordering stable for bookmarks. Run `npm test` and `npm run check`. After a local `npm run build:preview`, use `node scripts/story-smoke.cjs` with Chromium for the reader flow.

## Design and extension points

| Location | Responsibility |
| --- | --- |
| App.tsx | Fonts, safe areas, gesture root and account-scoped query cache |
| src/engine/puzzle.ts | Pure midpoint rules, occupancy masks, target-aware shortest paths and possible destinations |
| src/content | Published layouts, puzzle IDs, dates and deterministic Endless generation |
| src/progress/game.ts | Reconstructing runs, combining flower seeds, win records and first-plant ordering |
| src/navigation | React Navigation stack history, a single mounted screen host and challenge links |
| src/store | Per-player Zustand progress and queued AsyncStorage writes |
| src/hooks | Session, sync, accessibility and animation hooks |
| src/config and src/services | Public endpoint configuration and remote requests |
| src/features/home | Home screen and game mode selection |
| src/features/gameplay | Touch gestures, previews, animation, hints and undo |
| theme/index.ts | Shared frontend theme |
| src/features/auth | Sign-up, sign-in and sessions |
| src/features/profile and src/features/settings | Profile, preferences and help |
| src/features/leaderboard | Score journal, history and Top 50 via TanStack Query |
| src/features/dailyChallenge and src/features/achievements | Daily Seed, weekly unlocks and discoveries |
| src/features/collection | Collection, solution variants, postcards, challenge links and save files |
| src/features/backup | Signed-in progress sync and conflict recovery |
| src/features/levelMap | Winding level map, meadow index and Classic to Endless numbering |
| src/features/adventure | Magic trails, seasonal stages, guardian boards and solver |
| src/features/living and botany | Garden scenes, placement, companion, quests and field guide |
| src/features/community and together | Weekly forest, visits and shared practice |
| src/features/symphony | Playback, composing and musical postcards |
| src/features/explore | Mode selection, calendar archive, Masterpiece and Butterfly selection |
| src/features/garden | Meadow pages, playback, crosses, discoveries and hybrid puzzle entry |
| src/components | Shared controls, icons, flowers and butterflies |
| src/platform | Native audio, sharing and platform-specific module selection |
| android and ios | Native projects, resources and build configuration |
| web | Browser audio synthesis and file sharing |
| assets/images and assets/sounds | Garden artwork and native tones |
| scripts and tests | Content generation, tone synthesis, route verification and browser smoke tests |

On Android and iOS, `FlatSvg` draws complex backgrounds as Skia pictures and caches small repeated sprites as PNGs. Web keeps the SVG tree. For new art, use a unique cache key including every visual variant. Width and height are included automatically. Pass an empty key for an animated picture that changes each frame. Use explicit SVG transforms and user-space radial gradients for consistent Android rendering. When profiling transitions, measure the active route separately from the dock, which stays mounted.

The solver precomputes opposite pairs for each center. A move consumes every matching pair and writes one new bit. The piece count strictly decreases, so a per-puzzle memoized search never encounters a cycle. The worst case grows exponentially with piece count. The current content pipeline limits starting boards to eleven flowers. Check latency on low-end phones before raising that limit. A 6×6 grid needs a wider representation, revised geometry, input mapping and sound mapping.

Runs store committed centers. Replaying the prefix reproduces the board, including colors, so undo and reload share a single implementation. Special runs capture parent seeds. Only Classic wins can append to planting order. Masterpiece uses Classic records, while Butterfly records include the destination. Equal shapes on different dates keep separate keys.

### Add levels safely

1. Keep the 120 authored rows in Appendix A and the published generator draw order fixed. Levels 121–1,000 follow deterministic ten-board sequences. To expand further, append new draws after all existing pools, including the generated Classic boards. Increasing the Secret pool before generating Classic would shift published boards. See the [campaign report](docs/engagement-research.md) for pacing and migration details.
2. Run `npm run generate`. The generator rejects duplicate symmetries, invalid dots, unsolvable boards and edits to published starting layouts. Keep the checked-in layouts file so the special pools remain stable. Review its diff. Every ten more plants fill another meadow. Add a display name to the catalog if desired.
3. Update the release-specific campaign totals in the tests after independently verifying new boards. Run the checks below. Ship the new layouts file with the code.

For a new mode, extend Mode and puzzle() in the catalog, assign a separate key namespace, add an entry in Adventure or My garden and test its goal and progress behavior. Keep mode-specific unlocks outside the solver. Endless generates one solvable layout on demand with bounded search attempts and a verified fallback. Endless indices range from 0 through 4,294,967,295. A finite 5×5 board permits repeats. Version the generator before changing its sequence.

Guest progress persists in AsyncStorage under `bloom.native.1` with score events under `bloom.journal.guest`. Sign-in and sign-up stage a combined garden and deduplicated score queue, then record the owner before clearing the guest copies. Startup completes interrupted transfers. Signed-in games use separate keys for each API endpoint and account. The API validates the merged game before receiving individual win routes with their original event IDs. Sign-out leaves unsynced data on this device for the same account. Guests can play offline without uploading progress. Uninstalling or clearing storage can erase local data.

## Checks

```sh
npm run check
npm test
npm run build:preview
node scripts/smoke.cjs
npm run build:mobile
```

The browser script uses Chromium at /usr/bin/chromium and reads the exported web build locally. It exercises touch input, reload, the garden, a losing move, undo, the first five solves, Secret Garden access, archived Daily Seed wins, mastery, directory jumps and hints at two phone viewport sizes. The native export creates Hermes bundles. Installing a signed app requires a native build.

Tests check all 1,000 Classic layouts (5,600 optimal taps), the original 120 supplied routes, 2,103 target combinations, 1,096 daily layouts, 52 weekly layouts, 100 secret layouts and a sample of 200 Endless levels. The independent endpoint check uses coordinate sums. The game solver supplies optimal costs. Additional tests cover progress isolation, date indexing and replay.

## Differences from the browser design

The supplied file specifies the first 120 Classic layouts. Daily, weekly and secret pools are new solver-verified arrangements. Artwork, sound and flower styling are original to this implementation. Garden transitions and weather are simplified. A native challenge uses the bloom://play scheme unless EXPO_PUBLIC_SHARE_URL points to a deployed web app. Web challenges default to the current page URL. Localhost URLs work only on the host machine. Native deep links require an installed build with the scheme registered. Offline play requires no account or remote service. Test touch, assistive technology, vibration and audio on physical devices before release.

## Level map

[Preview the garden trail](docs/level-map.png). The map displays ten stops per meadow. The inverted list keeps a moving window of 80 meadows and draws only nearby sections. The trail uses Skia on Android and iOS, SVG in the browser, and a Reanimated marker on all three platforms. The play marker respects reduced motion. Fully locked sections reuse six repeating pictures for the meadow, road and locks. Every level retains a separate button and label. A section with a highlighted level, a saved win or fewer than ten stops draws its markers individually.

The first 1,000 stops use the published Classic boards. Later stops generate an Endless puzzle when opened. The map keeps the original Classic and Endless save keys, so adding campaign boards shifts the displayed Endless numbers while preserving progress. The save format allows 2³² Endless indices. Layouts can repeat.

Run `npm test` for progression checks. After exporting web to `dist`, run `node scripts/map-smoke.cjs` with Chromium installed. Set `CHROMIUM_PATH` if the executable is outside /usr/bin/chromium.

## Deployment

Expo uses `.env.development` for local development. Use `npm run build:preview` for a local browser test. Release exports with `npm run build` and `npm run build:mobile` require the public HTTPS API URL in `.env.production` or the build environment. See [production configuration](../README.md#production-configuration).

## Native projects

The Android and iOS projects are checked in. Android development uses the SDK configured through ANDROID_HOME or android/local.properties. Run `npm run android` for a local debug build. Gradle uses the default user debug keystore. Supply release signing through your build service or a private signing configuration. For iOS, install CocoaPods on macOS, run `pod install` from ios, and select your development team in Xcode before installing on a device.

Changes to native dependencies or Expo plugins can require native project updates. Review generated changes to permissions and signing before committing. Regenerating the projects with a clean prebuild would overwrite native customizations. The mobile export verifies bundling only.

## Sharing and compatibility

Deploy the updated API before releasing the client. Existing version 1 saves can omit the optional `world` field. Garden edits, trial checkpoints and music sync with the account. Shared hybrid inventory holds 512 flowers. A merge that would exceed this limit preserves both saves and reports the conflict.

Set `EXPO_PUBLIC_SHARE_URL` to the hosted HTTPS game URL for recipients without the native app. Sharing is player initiated. For online invitations the server verifies both solutions and delivers a hybrid to both players. The sender checks for rewards on startup, resume and once per minute in the foreground. An offline link requires the recipient to send the hybrid back. A link stays active for 30 days and accepts 16 distinct hybrids. Gardens hold up to 64 active invitations. Treat challenge links as untrusted cosmetic data. They cannot submit ranked wins. Musical postcards carry pitches and playback settings.

After `npm run build:preview`, run `node scripts/world-smoke.cjs` for garden, magic, seasonal, Legendary Bloom, quest, music and invitation journeys. Run `node scripts/map-smoke.cjs` for navigation and `node scripts/smoke.cjs` for core gameplay.

## Gardens and collections

Home shows the current garden from the start. Each milestone changes the scene. My garden → Scene follows the device calendar until the player chooses a specific world. Return to automatic rotation with Follow the calendar. Clearing each pair of seasonal stages unlocks its motif, flower and resident. Guardian gifts and quest flowers remain in Arrange when players change seasons.

The guide classifies all 64 flower varieties using their frequency across one deterministic shortest route per Classic board. Regenerate the reference table with `node --import tsx scripts/field-guide.ts` after changing the campaign. The solver runs during generation. Each clue offers an optional route reveal. Ten permanent quests are accompanied by four weekly goals, three visible at once. Earlier weeks remain playable. The 64 weekly rewards cycle every 16 weeks.

Community comparisons appear after three verified Daily Seed players. Each participating account can claim the forest flower once the goal is reached, before the next Monday UTC. Cosmetic rewards never grant ranking points.

Use Profile → Playtest diary to measure voluntary replays, visits, invitation opens and finishes, first milestones, return days and merge delays. The counts cover this installation across accounts. They start when enabled. JS response samples above 33 ms are flagged. Test a release build with platform frame profiling for actual 60 FPS validation.

### Garden and Classic rewards

Classic level 11 introduces a free ten-flower opening. There are 98 eligible layouts. The gold sprout restores the ranked puzzle before move counting starts. Skipping consumes no reward. Collected suns persist across reloads. Daily Seed changes at 00:00 UTC. Legacy local-date progress is preserved and becomes visible at its UTC release.

Pip has five growth forms and can discover garden treasures while idle. Guardians unlock permanent visitors and decorations. Seasonal worlds have their own characters and flower art. Reduced motion keeps the rewards available.

### Android frame capture

With a foreground release build on a connected device, run `node scripts/native-frames.cjs 15` separately for continuous merges, map scrolling and navigation. This resets the app’s gfxinfo counters. Record the device, refresh rate and output for each run. The check requires at least 59.5 rendered frames per second and zero completed frames above 16.667 ms. An idle screen cannot pass. This measures Android rendering, not compositor presentation or iOS performance.

### Classic trophy garden

After a Classic win, choose **Plant this flower** or open **My garden → Trophy garden**. Gold tips record the incoming flowers on the final move. Read the leaf pairs from the bloom down to see merge sizes in order. A gold stem marks a shortest solution. The album keeps discovered formations and shortest patterns beyond the five recent replays. Older flowers without a saved route need a replay to gain these markings.

**Sets** offers Five Origins (level 1), Three Ways Home (42) and Five Voices (62). The canopy appears while their placement rules hold. Rearranging keeps discoveries. Trophies leave scores, earnings and puzzle rules unchanged.

In **Community → Visit Social**, inspect a shared flower and try its pattern or save up to 25 goals. Locked levels stay locked. Public gardens have a separate opt-in for sharing displayed patterns. A labeled example is available when there are no suitable shared gardens.

[View the win](docs/garden-trophies/win.png) · [Inspect a flower](docs/garden-trophies/album.png) · [See Five Origins](docs/garden-trophies/canopy.png)

After exporting the web app, run `node scripts/trophy-smoke.cjs`. Set `TROPHY_DIST` to override the default dist directory and `CHROMIUM_PATH` to override /usr/bin/chromium.
