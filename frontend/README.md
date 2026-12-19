# BLOOM

A portrait puzzle game for Android, iOS and the web, built with Expo SDK 54, React Native and strict TypeScript. The design and original Classic coordinates live in [BLOOM.md](BLOOM.md).

See the [full-stack instructions](../README.md) for MongoDB backup and restore.

## Play locally

Use Node 22.13+ or a newer compatible Node release and npm. Run `npm ci` on a clean checkout.

- `npm run web` opens the browser version.
- `npm start` starts Metro. Use a development client or Expo Go compatible with SDK 54.
- `npm run android` targets a connected Android device or emulator.
- `npm run ios` targets a simulator on macOS with Xcode.

Choose the play card on Home. Tap the ring on Level 1, then tap the center. Open **My garden** and tap the flower numbered 1 to play back your solution. Tap the grid icon to open Explore. Five different Classic wins unlock the first Secret Garden.

## Design and extension points

| Location | Responsibility |
| --- | --- |
| App.tsx | Fonts, safe areas, gesture root and account-scoped query cache |
| src/engine/puzzle.ts | Pure midpoint rules, occupancy masks, target-aware shortest paths and possible destinations |
| src/content | Published layouts, puzzle IDs, dates and deterministic Endless generation |
| src/progress/game.ts | Reconstructing runs, combining flower seeds, win records and first-plant ordering |
| src/navigation | Typed React Navigation stack, route names, screen layout and challenge links |
| src/store | Per-player Zustand progress and queued AsyncStorage writes |
| src/hooks | Session, backup, accessibility and animation hooks |
| src/config and src/services | Public endpoint configuration and remote requests |
| src/features/home | Home screen and game mode selection |
| src/features/gameplay | Touch gestures, previews, animation, hints and undo |
| theme/index.ts | Shared frontend theme |
| src/features/auth | Sign-up, sign-in and sessions |
| src/features/profile and src/features/settings | Profile, preferences and help |
| src/features/leaderboard | Score journal, history and Top 50 via TanStack Query |
| src/features/dailyChallenge and src/features/achievements | Daily Seed, weekly unlocks and discoveries |
| src/features/collection | Collection, solution variants, postcards, challenge links and save files |
| src/features/backup | Optional server backup, private keys and restore confirmation |
| src/features/levelMap | Winding level map, meadow index and Classic to Endless numbering |
| src/features/explore | Mode selection, calendar archive, Masterpiece and Butterfly selection |
| src/features/garden | Meadow pages, playback, crosses, discoveries and hybrid puzzle entry |
| src/components | Shared controls, icons, flowers and butterflies |
| src/platform | Native audio, sharing and platform-specific module selection |
| android and ios | Native projects, resources and build configuration |
| web | Browser audio synthesis and file sharing |
| assets/images and assets/sounds | Garden artwork and native tones |
| scripts and tests | Content generation, tone synthesis, route verification and browser smoke tests |

The solver precomputes opposite pairs for each center. A move consumes every matching pair and writes one new bit. The piece count strictly decreases, so a per-puzzle memoized search never encounters a cycle. The worst case grows exponentially with piece count. The current content pipeline limits starting boards to eleven flowers. Check latency on low-end phones before raising that limit. A 6×6 grid needs a wider representation, revised geometry, input mapping and sound mapping.

Runs store committed centers. Replaying the prefix reproduces the board, including colors, so undo and reload share a single implementation. Special runs capture parent seeds. Only Classic wins can append to planting order. Masterpiece uses Classic records, while Butterfly records include the destination. Equal shapes on different dates keep separate keys.

### Add levels safely

1. Append consecutive rows to Appendix A using the existing coordinate and route format. Keep published numbers stable. For a major reorder, introduce an ID migration before shipping.
2. Run `npm run generate`. The generator rejects duplicate symmetries, invalid dots, unsolvable boards and edits to published starting layouts. Keep the checked-in layouts file so the special pools remain stable. Review its diff. Every ten more plants fill another meadow. Add a display name to the catalog if desired.
3. Update the release-specific campaign totals in the tests after independently verifying new boards. Run the checks below. Ship the new layouts file with the code.

For a new mode, extend Mode and puzzle() in the catalog, assign a separate key namespace, add an entry in Explore or Garden and test its goal and progress behavior. Keep mode-specific unlocks outside the solver. Endless generates one solvable layout on demand with bounded search attempts and a verified fallback. There is no fixed last level. A finite 5×5 board permits repeats. Version the generator before changing its sequence.

Progress is stored locally under bloom.native.1. The current implementation serializes one versioned save. Before growing to very large collections, split records into per-puzzle storage or SQLite, migrate the version and test interrupted writes. Local progress is device and browser specific. Enable backup in Field notes for automatic uploads and key-based restore.

## Checks

```sh
npm run check
npm test
npm run build:preview
node scripts/smoke.cjs
npm run build:mobile
```

The browser script uses Chromium at /usr/bin/chromium and reads the exported web build locally. It exercises touch input, reload, the garden, a losing move, undo, the first five solves, Secret Garden access and Endless hints at two phone viewport sizes. The native export creates Hermes bundles. Installing a signed app requires a native build.

Tests check all 120 supplied Classic routes (623 taps), 194 target combinations, 1,096 daily layouts, 52 weekly layouts, 12 secret layouts and a sample of 200 Endless levels. The independent endpoint check uses coordinate sums. The game solver supplies optimal costs. Additional tests cover progress isolation, date indexing and replay.

## Differences from the browser design

The supplied file specifies Classic layouts in full. Daily, weekly and secret pools are new solver-verified arrangements. Artwork, sound and flower styling are original to this implementation. Garden transitions and weather are simplified. Use Profile → Game backup → Save files for JSON exports and imports. Legacy migration covers supported Classic records only. A native challenge uses the bloom://play scheme unless EXPO_PUBLIC_SHARE_URL points to a deployed web app. Web challenges use the current page URL. Localhost URLs work only on the host machine. Native deep links require an installed build with the scheme registered. Offline play requires no account or remote service. Test touch, assistive technology, vibration and audio on physical devices before release.

## Level map

[Preview the garden trail](docs/level-map.png). The map displays ten stops per meadow. The inverted list keeps a moving window of 80 meadows and draws only nearby sections. The trail uses Skia on Android and iOS, SVG in the browser, and a Reanimated marker on all three platforms. The play marker respects reduced motion.

The first campaign.length stops use the authored boards. Later stops generate an Endless puzzle when opened. The map keeps the original Classic and Endless save keys, so adding campaign boards shifts the displayed Endless numbers while preserving progress. The save format allows 2³² Endless indices. Layouts can repeat.

Run `npm test` for progression checks. After exporting web to `dist`, run `node scripts/map-smoke.cjs` with Chromium installed. Set `CHROMIUM_PATH` if the executable is outside /usr/bin/chromium.

## Deployment

Expo uses `.env.development` for local development. Use `npm run build:preview` for a local browser test. Release exports with `npm run build` and `npm run build:mobile` require the public HTTPS API URL in `.env.production` or the build environment. See [production configuration](../README.md#production-configuration).

## Native projects

The Android and iOS projects are checked in. Android development uses the SDK configured through ANDROID_HOME or android/local.properties. Run `npm run android` for a local debug build. Gradle uses the default user debug keystore. Supply release signing through your build service or a private signing configuration. For iOS, install CocoaPods on macOS, run `pod install` from ios, and select your development team in Xcode before installing on a device.

Changes to native dependencies or Expo plugins can require native project updates. Review generated changes to permissions and signing before committing. Regenerating the projects with a clean prebuild would overwrite native customizations. The mobile export verifies bundling only.
