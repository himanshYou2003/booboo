# BLOOM

- [frontend](frontend/README.md) contains the Expo React Native game, [original design](frontend/BLOOM.md), assets, level generator and browser checks.
- [backend](backend/README.md) contains the Fastify API, MongoDB storage, gameplay validation, seed process and integration tests.

- [frontend/theme/index.ts](frontend/theme/index.ts) combines the shared color, typography and spacing modules.

The [frontend architecture](frontend/README.md#design-and-extension-points) covers the native projects, web adapters, state and feature modules. The [backend architecture](backend/README.md#application-structure) covers the API layers and data models. Keep the two projects together when compiling the API because the server consumes the same pure puzzle engine as the game.

## Play and compete

Open **Home → Level map** to climb the [garden trail](frontend/docs/level-map.png). Levels 1–1,000 are Classic, and Level 1,001 begins Endless. See the [research and progression report](frontend/docs/engagement-research.md) for design decisions and playtest criteria. Tap any numbered platform to play. Use the grid in the upper right to jump to a number or a meadow. **My level** takes you back to your current puzzle.

From Home, press the play card to start. On Level 1, tap the ring and then the center.

- **Adventure** holds the map, Daily Seed, Butterfly trails, Masterpiece, Magic trails, seasonal puzzles and guardian encounters. The 89 optional boards include 10 lessons, 16 seasonal stages and 21 three-stage guardians. Guardians arrive at Level 25 and every 50 levels from 50 through 1,000. Finish a stage to save it. Leaving mid-stage resets that board. After your first Classic win, try Legendary Bloom for a five-pair collision.
- **My garden** lets you plant flowers in five spots, change the weather, decorate the scene and customize your companion. Open Field guide for quests and rarities, My collection for solution playback and postcards, or Bloom Symphony to arrange and save a solo or duet.
- **Community** includes Top 50, weekly forest progress, Daily Seed results and opt-in garden visits. Bloom Together lets a friend solve a puzzle in guest practice and automatically receive a dated hybrid with its own melody in both gardens. Offline players can exchange a return link. Practice leaves the campaign and score queue unchanged.

**Profile → Playtest diary** is optional. Counters stay on this device unless you choose to send a one-time summary. The diary measures time from dispatch to the next JavaScript frame. Native frame rates need separate device profiling.

Open **Profile → Sign up** to register with an email address and an 8–128 character password. Signing up or signing in moves this device’s guest progress and score queue into that account. Existing wins are combined and each personal best is retained. An unfinished puzzle keeps the longer attempt if both players have one, with account progress winning ties. Up to five distinct flower variants are retained per puzzle. Signing out opens a fresh guest garden. Unsynced account changes stay under the account on this device until the next sign-in.

**Top 50** lists accounts on the configured server by their total Classic score. Public garden names are generated automatically. Emails are private. **Profile → Score history** shows each completed puzzle, route, score and timestamp. Guests have local history. Guest wins are submitted for server verification after sign-in. Only verified routes award ranking points. A verified finish earns 100 + 25 × shortest moves − 10 × extra moves. Hints cost nothing. The Classic total counts each Classic level’s best score once. The personal high score is the highest single finish in any mode.

## Local development

Use Node.js 22.13+ and npm. Install once from the project root.

```sh
npm ci --prefix frontend
npm ci --prefix backend
```

On a fresh checkout, copy `backend/.env.example` to `backend/.env.development` if the latter is absent. For local frontend overrides copy `frontend/.env.example` to `frontend/.env.development`. The local connection is `MONGO_URI=mongodb://127.0.0.1:27017/bloom`. To use your own database, change this server-side value and restart the API. Include the database name in the URI. Never put database credentials in the Expo application.

Run each command in its own terminal. Skip the first when using an existing MongoDB server.

```sh
npm --prefix backend run mongo:local
npm --prefix backend run dev
npm --prefix frontend run web
```

The development database downloads MongoDB on first use and stores data in `backend/.data`. Keep that directory between sessions. The API creates its indexes and seeds published levels on startup. Check [health](http://127.0.0.1:4000/health) and [catalog](http://127.0.0.1:4000/v1/catalog).

## Connect the game

Guest games save automatically on the device. Removing the app or clearing app or browser data can erase local progress. Sign in and wait for sync before switching devices. The app retries interrupted uploads and combines conflicting server revisions. There is no manual game file export or import.

The default API host is 127.0.0.1 on web and iOS, and 10.0.2.2 on the Android emulator. For a physical phone, configure a reachable HTTPS API using `EXPO_PUBLIC_API_URL` in `frontend/.env.development` and restart Expo. Set the API host and allowed web origins in `backend/.env.development` as appropriate. The local database and development API listen on loopback by default. With `NODE_ENV=production`, the API listens on all IPv4 interfaces unless you override `HOST`.

For an isolated browser regression, run `npm --prefix frontend run build:preview` with the default web API endpoint and then `cd backend && node --import tsx scripts/browser.ts`. This uses a temporary MongoDB database and Chromium.

## Production configuration

Copy each project's `.env.production.example` to `.env.production` or set the variables on your hosting and build services. Real environment files are ignored by Git. Host variables take precedence. Use a separate production database. The following domains are examples.

| File | Variable | Value |
| --- | --- | --- |
| backend/.env.production | MONGO_URI | Private MongoDB URI including the database name before any query string |
| backend/.env.production | WEB_ORIGINS | `https://play.example.com` or comma-separated exact HTTPS web origins. Use `none` for native clients only |
| frontend/.env.production | EXPO_PUBLIC_API_URL | `https://api.example.com` without the /v1 suffix |
| frontend/.env.production | EXPO_PUBLIC_SHARE_URL | Optional game URL such as `https://play.example.com/` for native links |

1. Install both projects from the repository root as above, including development dependencies for compilation. The backend build imports shared game rules from the frontend.
2. Run `npm --prefix backend run build` and `npm --prefix backend start`. Startup seeds the catalog. The host can provide PORT. Serve behind HTTPS and verify the API's /health route.
3. Run `npm --prefix frontend run build` and publish `frontend/dist` on the allowed web origin. Use `npm --prefix frontend run build:mobile` to check mobile bundles. Provide the same public environment variables when building signed apps.
4. Restart the backend after changing its environment. Rebuild the frontend after changing public URLs. Keep development overrides in .env.development because Expo can load .env.local in production too. Never publish a local preview build.
