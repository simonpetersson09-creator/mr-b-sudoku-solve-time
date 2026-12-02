<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

# Mr.B. Sudoku architecture

- Standalone app: never share code, storage, backend, ad or native identities with Mr. B Ludo or Mr. B Yatzy; shared ideas are copied, never linked.
- Sudoku rules live in `src/lib/sudoku/engine.ts` as pure functions (no React/DOM/network); generation is seeded, always verifies exactly one solution, and every level is gated by a solver that must fail on it: `solvableBySingles` for Easy/Medium (must be solvable by singles) and Hard/Expert (must not be), `solvableWithPairs` for Ultra, `solvableAdvanced` for Impossible, `solvableMaster` for Master (singles, pointing/claiming, subsets to four, X-Wing/Swordfish, simple coloring).
- All play is local against the computer; there is no online play, matchmaking or push.
- Friends: mutual by code via `friends_*` RPCs on locked tables; only per-level played/best time is shared. The only shared list is "Månadens flitigaste", computed by `get_monthly_most_active` from app-only `local_game` finish reports (distinct game id, Stockholm month, test devices excluded).
- Saved games (max 10) and per-level statistics live in browser/device storage under the `mrb-sudoku:v1:` namespace; "played" counts finished games only and each game id is counted once.
- Board styling uses `--sudoku-*` tokens in `src/styles.css`; components never hardcode colors.
- Board cells are memoized with primitive visual props and a stable selection callback so clock ticks do not re-render all 81 cells.
- Normalize legacy gameplay-help settings on both reads and writes; hidden choices must not preserve different game behavior across devices.
- Validate saved puzzle/solution, note masks, undo entries and counters before exposing a game to play; reject corrupt entries individually while retaining the legacy missing-undo-allowance migration.
- Keep finished-game IDs without eviction in the existing local ledger so yearly/all-time statistics and unlock progress cannot recount older results.
- Read all statistics/progression migration baselines before writing a finish result so the first result cannot seed itself twice; never rebuild saved lifetime progress.
- Rewarded hint commits use a non-recording digit write and clear prior undo history, matching the engine hint boundary so older peer snapshots cannot overwrite the reward.
- Play time uses a game-bound monotonic clock consumed before moves and every stop/unmount; pause/ad waiting is excluded and final partial ticks are included without a foreground-time cap.
- Native background and document hiding share synchronous pause-and-save handling; foreground never resumes play without an explicit player action, and duplicate lifecycle signals cannot charge the clock twice.
- `noUncheckedIndexedAccess` is off: the engine indexes fixed-size 81-cell arrays heavily.
- i18n lives in `src/lib/i18n/`: sv.ts is the key source of truth; every one of the 40 dictionaries must have identical keys and placeholders and no unused keys (enforced by `i18n.test.ts`). Server functions throw stable `err:<code>` strings translated by `errorMessage()`.
- Automatic language re-detects on languagechange/resume; manual choices win; document lang follows UI.
- Tablet play uses bounded portrait width and separate board/control columns in wide landscape; board sizing remains measured from available space so phone and split-screen layouts stay contained.
- App-owned auth goes through `src/lib/auth/client.ts` (anonymous identity; namespaced Keychain/Keystore storage on native); startup never discards a saved identity on storage/network failure, and server middleware verifies every private request.
- Admin access is granted only by the server-secret PIN (rate-limited, constant-time) to the caller's own anonymous identity; admin UI never signs out.
- Admin activity: durable device number, per-visit heartbeats, `local_game` reports, Stockholm days in pure `activity-stats.ts`; app errors/ad events reach admin only via `src/lib/backend/report.ts` → `app_events`.
- The published website is download-only (`src/server.ts` + pure `src/lib/web-access.ts`); preview hosts and native origins are never gated.
- Capacitor bundles `dist-native` offline; iOS verification is platform-specific and Xcode handoff vendors Swift plugin sources. No signing credentials or publishing.
- Native packaging redirects every backend-function import spelling to `src/lib/native/online-client.ts`; it sends the app-owned session bearer to Sudoku's authenticated native endpoint, mirrors all web operations, and imports server types only to keep privileged code out of both platform bundles.
- Native identity must agree across Capacitor, both platform projects and verification tests; the Apple team stays empty until supplied, so unsigned preparation cannot silently become a release build.
- Ads: AdMob/UMP/ATT in `src/lib/ads/`; hints only on tagged SDK Rewarded events with a one-shot game-bound claim (dismissal is not a reward). Fullscreen ownership lasts until SDK closure; result exits dedupe by game ID. Production uses approved Sudoku units, development Google samples.
- AndroidBackButton is the only owner of native back events; leaving a game via back returns home because games save continuously.
- App icon/splash source is `resources/icon.png`; `scripts/make-icons.mjs` regenerates committed `resources/` and `scripts/set-native-icons.mjs` copies them into the native projects.
- Native AdMob sync scripts share a conservative App ID selector: preserve production IDs and reject conflicts or unreadable configuration, preventing sample IDs from replacing production configuration.
- DB integration tests (`*.db.test.ts`, `bun run test:db`) run only against a throwaway local PostgreSQL+PostgREST, never the live backend.
- All new-game entry points use the browser worker generation helper; prepared puzzles are consumed once and start timestamps are reset on delivery, keeping solver work off the UI thread without changing the pure engine.
- Generation workers have a bounded lifetime and terminate on every outcome; failures never fall back to synchronous solving, and generation rejects rather than returning a puzzle that fails its level gate.
- Delayed play callbacks are game-ID-bound and cleaned on game replacement/unmount; keyboard and cell input share dialog/background/fullscreen blocking.
- Reports use atomic rate limits and server-only advisory-locked game/phase inserts; legacy duplicates remain stored.
- Admin refresh polls only visible online pages without overlap; pagination has no silent cutoff; duplicate game phases count once.
- Home preloads only public local content routes; protected pages and authentication are not part of background navigation warming.
- Native permission copy: `scripts/ios-permission-copy.js`; iOS sync regenerates all 40 `InfoPlist.strings` so prompts follow iOS language.
- Profile images use the existing HTML file picker and canvas conversion, no camera plugin; iOS needs camera+photo usage text (picker offers Take Photo, else crash).
- Cache bounded puzzle uniqueness checks so autosave never repeats solving.
- Queue games before sending; remove acknowledged IDs only, preserve original dates and avoid diagnostic eviction.
- Retention uses full app cohorts and exact Stockholm return days, including nonreturners.
- Profile deletion triggers transactional app cleanup so failure retains identity and history.
- Native calls: 20s abort, byte-bounded bodies, approved origins.
- Multi-key saves/results use a durable intent journal to prevent partial-write recounts.
- Admin events use ID keysets/ceiling; unavailable installation/version metrics stay unknown.
- Native activity uses pause/resume; background network recovery cannot resume it.
- Native version checks read current Gradle/Xcode values (`scripts/native-version.mjs`): valid semver/build numbers, Debug=Release on iOS; Android and iOS versions are independent (separate releases); never hardcode release numbers.
- Android installs not from Google Play (`com.android.vending`) report the same test marker as TestFlight via `AppEnvironmentPlugin.java`; admin excludes them, unknown installer counts as real.
