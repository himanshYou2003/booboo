# BLOOM API

See the [root setup guide](../README.md) for running the game and server together. Configuration is read from the backend working directory. The server uses Node, TypeScript, Fastify, Zod and the official MongoDB driver.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run mongo:local` | Start a persistent local development MongoDB on 127.0.0.1 port 27017 |
| `npm run dev` | Run the API in watch mode |
| `npm run seed` | Create indexes and upsert the published catalog without resetting players |
| `npm run build && npm start` | Compile and run the production server |
| `npm test` | Run HTTP integration tests against a separate temporary MongoDB |

The local database helper and tests use mongodb-memory-server-core with MongoDB 7.0.24. A compatible binary is downloaded and cached under `.cache`. Set MONGOMS_SYSTEM_BINARY to use an installed binary. Use a managed or separately operated database in production.

## Configuration

Development and seed commands use `.env.development` by default. The start and seed:production scripts select `.env.production`. Explicit process variables override file values. Production never loads the development file. See the [deployment guide](../README.md#production-configuration).

| Variable | Meaning |
| --- | --- |
| MONGO_URI | Required MongoDB connection string with database name |
| HOST | Optional override. The API binds to `0.0.0.0` when `NODE_ENV=production` and `127.0.0.1` otherwise. |
| PORT | API port, default 4000 |
| WEB_ORIGINS | Comma-separated exact browser origins allowed by CORS. Production requires HTTPS origins or `none` |

Use HTTPS for any non-local deployment. Keep the database private, restrict database access to the application database, and configure backups with your database provider. The local development database has no password. Never expose that listener publicly. Server logs omit request bodies and bearer keys.

## Application structure

The server starts in `src/server.ts`. The Fastify factory in `src/api.ts` registers HTTP middleware and route groups. The API and seed command share `src/config`. Controllers handle authentication and verified scores. Routes expose level and player endpoints. Repositories implement backup writes and leaderboard aggregation. The services directory applies game actions, validators check saved progress and middleware handles identity and HTTP policies.

## Models

The [models directory](src/models/) holds the Zod schemas used by API requests, database writes and catalog seeding. MongoDB collection names and existing document IDs stay unchanged. These checks run in the application. Gameplay checks such as reconstructing routes and verifying unlocks remain in `src/validators/progress.ts`.

| Module | Responsibility |
| --- | --- |
| [user.ts](src/models/user.ts) | Sign-in and registration inputs, password hash and salt, registered players and guest saves |
| [session.ts](src/models/session.ts) | Session token digest, account reference and expiration |
| [progress.ts](src/models/progress.ts) | Versioned saves, settings, move paths, parent seeds, best scores, flower variants, planting order and crosses |
| [level.ts](src/models/level.ts) | Stored layouts, active puzzles, target dots, level keys and catalog queries |
| [action.ts](src/models/action.ts) | Versioned move, hint, undo, restart, settings and crossing requests |
| [win.ts](src/models/win.ts) | Finish submissions, verified history entries and pagination |
| [index.ts](src/models/index.ts) | Model exports and database indexes |

## Storage and ownership

The **levels** collection stores 4,351 documents keyed by mode, index and optional target. Each contains a board bitmask and shortest cost. Classic entries also identify multiple solutions and reachable endpoints. Masterpiece filters Classic entries. Daily and weekly indices select cycling layouts, but each dated save has its own key. Endless boards are generated on demand.

The **players** collection stores one versioned save per private key, with timestamps and an atomic revision counter. A save includes the current puzzle, individual unfinished paths, scores, up to five distinct routes per puzzle, hint usage, deterministic flowers, planting order, hybrids, crosses and settings. Garden pages, discoveries and playback are derived from these records. Snapshots use a 2 MiB request limit. Very large future collections will need partitioned storage and incremental synchronization.

The app now keeps guests local and syncs registered accounts only. For compatibility with older clients the guest backup API still issues a random bearer key and stores only its digest. Anyone with the original key can read, replace or delete the save. Guest keys cannot be recovered. Disconnecting a device keeps the server copy. Older clients store the key in Expo SecureStore on native platforms and browser storage on web.

The server imports pure rules, layouts and progress functions through `src/engine/domain.ts` from the sibling frontend source tree. Build from the complete checkout. TypeScript copies those modules into `dist`, so deployment needs the full compiled directory, backend production dependencies and environment variables. New published layouts must be generated in frontend, tested and shipped with both builds. Direct edits to published MongoDB layouts will be replaced by the seed process.

## Accounts and scores

Account records in players have a unique normalized email, generated garden name and salted scrypt password hash. Session tokens are stored as digests in sessions with a 30-day expiration. Email verification and password reset are not implemented. Use TLS before deploying beyond localhost. The ranking API exposes only public names and score statistics.

| Endpoint | Behavior |
| --- | --- |
| POST /v1/auth/signup | Submit email, password, optional private `firstName` (1–20 Unicode code points after normalization) and optional validated guest save. Returns a session token and account snapshot including the supplied name |
| POST /v1/auth/signin | Submit email and password to start a new session. The response includes `firstName` when present. Public rankings use the separate generated garden name |
| POST /v1/auth/signout | Revoke the bearer session |
| POST /v1/me/wins | Submit a unique UUID id, puzzle key, numeric path and guided boolean. Requires an account |
| GET /v1/me/history?page=0 | Private verified finishes, newest first, 20 per page |
| GET /v1/community | Weekly forest goal and verified contributions, starting Monday at 00:00 UTC |
| GET /v1/community/daily?day=0 | Aggregate Daily Seed results for a zero-based day |
| GET /v1/community/gardens | Six opt-in gardens per page. Use `after` for the next page or `name` for exact lookup |
| GET /v1/leaderboard | Top 50 with optional personal standing when authenticated |

Each submitted path is replayed against the canonical puzzle. The server computes the score and records one immutable finish per user and event ID in wins. Duplicate event submissions are idempotent. Aggregation sums the maximum score per Classic key, breaks ties by public garden name and returns the current player's own row even outside the top 50. Best single score includes every mode. Verification establishes route validity, not that a human independently discovered the solution.

After running `npm run build:preview` from frontend, execute `node --import tsx scripts/browser.ts` from backend to exercise the account interface against an isolated database. The browser test needs the frontend development dependencies and Chromium.

## HTTP API

Use JSON bodies. Add `Authorization: Bearer <private key>` on every /v1/me route. Revisions begin at zero. Use the revision from the last successful response when writing. A 409 signals concurrent changes and requires a fresh read.

| Endpoint | Behavior |
| --- | --- |
| GET /health | Ping MongoDB |
| GET /v1/catalog | Counts, meadow names and calendar epoch |
| GET /v1/levels?mode=classic&offset=0&limit=40 | Browse stored layouts, up to 100 per page |
| GET /v1/level?key=trail/8/13 | Resolve a playable key and shortest cost |
| POST /v1/players | Start with `{}` or import `{"save": ...}`. Returns token, revision, save and updatedAt |
| GET /v1/me | Retrieve a private snapshot |
| GET /v1/me/garden | Plants in order, hybrids, crosses, discoveries and meadow names |
| PUT /v1/me | Validate and replace a snapshot using `{"revision": 0, "save": ...}` |
| POST /v1/me/actions | Apply a single game command and return the updated snapshot |
| DELETE /v1/me | Permanently remove a guest backup using `{"revision": 0, "confirm": "DELETE"}` |

Example command body for the opening move of Level 1

```json
{"revision":0,"action":{"type":"move","cell":2}}
```

Indices are zero-based. Cell 0 is A1, 2 is C1 and 12 is C3. Puzzle keys include classic/0, trail/8/13, daily/0, weekly/0, secret/0 and endless/0. Masterpiece uses Classic keys. Daily index zero is 1 December 2026. Weekly index zero covers the first seven daily seeds.

| Action type | Additional fields |
| --- | --- |
| open | key |
| move | cell |
| undo, restart | none |
| hint | stage from 1 to 3 |
| settings | values with any of sound, pip, vibrate and night |
| cross | first and second Classic indices from the same meadow |

The app plays locally and syncs validated snapshots. The action endpoint also supports clients that want server-applied moves. Snapshot validation reconstructs boards, checks target finishes, scores, variants, prerequisites and garden order. Historical cosmetic parent seeds, cross designs and guided flags come from the offline save. Snapshot writes never modify the verified win ledger.

The tests cover idempotent seeding, mode counts, authentication, invalid moves, all Classic and Butterfly records, secret and weekly unlocks, hints, settings, garden data, isolation, conflicting writes and deletion.

## Garden data

Deploy this API before clients that write the optional version 1 `world` object. The validator bounds decorations, musical phrases, companion settings and trial rewards. These are player-controlled cosmetics. Only verified wins contribute to weekly and daily statistics. Replaying the same puzzle counts once per account in a week.

Public visits require `world.publicGarden` to be true on the synced account. The directory returns the generated garden name, planting count, season, weather, up to five displayed flower seeds and supported decorations. Nicknames, solutions, email and account IDs stay private. Offline visibility changes take effect after sync.

## Sharing and voluntary playtests

Deploy the API first. Online hybrid sharing uses three POST routes under `/v1/together`. The invite route verifies a solved Classic, Daily or Butterfly path and issues a public ID and private receipt. The finish route verifies the partner’s solution and records a UTC creation day. The inbox route accepts up to 64 private receipts. Never log receipt tokens or include them in a public link. Invitations expire after 30 days or stop accepting new combinations after 16 distinct hybrids. Run `node --import tsx scripts/together-browser.ts` against a local preview export for the two-guest journey.

The optional `POST /v1/playtests` endpoint aggregates submissions by UTC week and diary age, with 13-week expiration and no public read route. Run `node --import tsx scripts/playtest-report.ts` with the configured database to inspect counts. Interpret these as voluntary reports. Devices may be shared, and a retry after a lost response may duplicate a submission. No individual player retention or causal change in downloads can be inferred from this sample alone.

### Opt-in retention

The separate installation study uses POST requests to `/v1/retention/join`, `/v1/retention/visit` and `/v1/retention/erase`. The server stores a digest of a random credential, the UTC enrollment day and distinct return days 1, 7 and 30. Revocation deletes the sample. Records expire after 91 days. With read-only database access and production settings, run `node --import tsx scripts/playtest-report.ts --production`. Wait for each UTC observation day to close. Results describe consenting online installations and may undercount offline returns.

Startup checks the layout revision and document count before reseeding. Use `npm run seed:production` for an explicit catalog refresh after a manual change.

### Classic trophy compatibility

Deploy this API before clients that sync trophy fields. Older saves may omit all four optional world fields. The private trophyAlbum holds compact winning paths, trophies holds up to five display proofs, trophyGoals stores up to 25 targets and shareTrophies controls public pattern visibility.

The gardens endpoint includes derived patterns only for opted-in public displays. It matches proofs to visible seeds in plot order and omits private paths, goals and album data. Replay validation establishes that the submitted route wins the level. It cannot establish whether someone used help. Public patterns can provide clues to a solution.
