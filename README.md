# BLOOM

- [frontend](frontend/README.md) contains the Expo React Native game, [original design](frontend/BLOOM.md), assets, level generator and browser checks.
- [backend](backend/README.md) contains the Fastify API, MongoDB storage, gameplay validation, seed process and integration tests.

- [frontend/theme/index.ts](frontend/theme/index.ts) combines the shared color, typography and spacing modules.

The [frontend architecture](frontend/README.md#design-and-extension-points) covers the native projects, web adapters, state and feature modules. The [backend architecture](backend/README.md#application-structure) covers the API layers and data models. Keep the two projects together when compiling the API because the server consumes the same pure puzzle engine as the game.

## Play and compete

Open **Home → Level map** to climb the [garden trail](frontend/docs/level-map.png). Levels 1–120 are Classic, and Level 121 begins Endless. Tap any numbered platform to play. Use the grid in the upper right to jump to a number or a meadow. **My level** takes you back to your current puzzle.

From Home, press the large play card to start. On Level 1, tap the ring and then the center. Explore opens Classic, Daily Seed, Butterfly trails, Masterpiece, Endless and the Secret Garden entry. Garden contains your flowers, their playback and the discovery list. Select a bloom and open Details to see alternative solutions, download a 1080 × 1350 postcard or copy a challenge link.

Open **Profile → Sign up** to register with an email address and an 8–128 character password. A new account starts with a copy of your guest game. Sign-in loads the selected account. Signing out returns to the separate guest game. Save synchronization starts automatically for signed-in players. If another device has newer progress, review the backup before choosing whether to restore. Sign out after pending uploads finish.

**Top 50** lists accounts on the configured server by their total Classic score. Public garden names are generated automatically. Emails are private. **Profile → Score history** shows each completed puzzle, route, score and timestamp. Guests have local history. Only new signed-in finishes count toward rankings. Imported saves do not award points. A verified finish earns 100 + 25 × shortest moves − 10 × extra moves. Hints cost nothing. The Classic total counts each Classic level’s best score once. The personal high score is the highest single finish in any mode.

**Profile → Game backup → Save files** downloads or restores game JSON with confirmation. Authentication, personal score history and public rankings stay separate. The legacy reader supports the documented Classic numbering and numeric or coordinate routes. Legacy saves without routes use reconstructed shortest paths. Keep the original export, since arbitrary browser formats, cosmetics and historic best scores cannot all be recovered.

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

For a guest game, play offline or open **? → Game backup → Enable backup** to upload your current progress and subsequent changes. Select **Show backup key** and keep a private copy. On another device, enter the key in Game backup, choose **Review backup**, then confirm **Replace local save**. Restore replaces local progress. The server rejects stale writes, and there is no automatic merge between devices.

The default API host is 127.0.0.1 on web and iOS, and 10.0.2.2 on the Android emulator. For a physical phone, configure a reachable HTTPS API using `EXPO_PUBLIC_API_URL` in `frontend/.env.development` and restart Expo. Set the API host and allowed web origins in `backend/.env.development` as appropriate. The local database and development API listen on loopback by default. With `NODE_ENV=production`, the API listens on all IPv4 interfaces unless you override `HOST`.

To serve the exported preview, run `cd frontend && npm run build:preview && python3 -m http.server 4173 --bind 127.0.0.1 --directory dist`. The backup smoke test uses this preview and the local API. Run `node frontend/scripts/backup-smoke.cjs` to test two browser sessions. It creates and removes its own test player.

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
