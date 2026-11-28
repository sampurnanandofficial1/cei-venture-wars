# Swimming with Sharks v2 — implementation plan and release status

## Objective
Deliver a deterministic classroom simulation while preserving the original site at /classic-v1/. Classic remains the default; Advanced is opt-in.

## Current release
- Live site: https://sampurnanandofficial1.github.io/cei-venture-wars/
- Classic fallback: https://sampurnanandofficial1.github.io/cei-venture-wars/classic-v1/index.html
- Latest deployed main SHA: 0748aae466237c8224363e945d999fa8ef02a0a4 (GitHub Pages run #46142438706 succeeded).
- Releases are considered live only after the GitHub Pages workflow succeeds. A green workflow is not represented as a manual browser smoke test.

## Phase status

### Phase 0 — repository and decisions
Repository hygiene, source exclusion, implementation plan and decision log are present.

### Phase 1 — deterministic Classic engine
Classic worked-example fixtures F1–F7 and engine invariants pass in CI. The original site is preserved under /classic-v1/.

### Phase 2 — classroom product
A deployed React/Vite console, session setup, round/deal/SHARK/scoring/projector/debrief tabs, JSON persistence and export/import are available. A separate projector window restores the same session and syncs through a per-session BroadcastChannel. A 30-minute elapsed timer with pause/resume and +30 seconds, replay-based single-action undo and CSV ledger export are implemented. Manual two-window sync, timer, undo and objective-leak checks remain outstanding; undo is one action at a time, not a multi-level history browser.

### Phase 3 — teaching layer
**Acceptance checkpoint implemented and deployed:**
- Fixed-seed three-round guided demo with play/pause, step and speed controls; the F2 PulseNode founder score regression is 10.9.
- Demo includes the additional FasalEye Distribution Agreement, LeafPak burn shortfall, VoltMind VC followed by a Selective Aryavarta tie, and the specified event sequence.
- D1/D2 expected-value analysis enumerates copy success/failure outcomes weighted by threshold/6 and computes a neutral-event baseline while preserving signed VC token amounts.
- Debrief displays actual, expected, design baseline, event effect and dice effect for Classic sessions.
- Copy-threshold calculator, standalone deal preview, approved learning-claim summaries and claim index are present.

### Phase 4 — Advanced mode
**Implemented and deployed:** A1–A3, B1–B2 and C1 fixtures; module-isolation tests; persistence compatibility; token conservation; independent A/B/C switches; Advanced events; projector need/trust labels; Advanced debrief fields; event-effect and supply-contract previews; and relational-rent-before-event ordering. PR #18 passed CI and deployed successfully.

### Phase 5 — print, offline, accessibility, performance and documentation
**Foundation only:**
- A cache-first service worker and local offline asset caching are present.
- Basic browser print styling and a reference-card print view are present.
- Keyboard focus, 44px control targets and reduced-motion CSS are present.
- README, facilitator guide, rules delta, learning-claims index, how-it-works and changelog are present.

**Still required for full acceptance:** complete A4 card pack with all specified card quantities and Advanced cards; service-worker update lifecycle and offline Playwright test; keyboard-only and projector checks at 1024×768, 1280×720, 1920×1080 and 390×844; axe-core WCAG scan; Lighthouse desktop/mobile targets; gzipped bundle budget; screenshots reviewed and committed; complete console/projector sync, privacy/leak and persistence e2e tests. No Lighthouse or axe result is claimed.

### Phase 6 — phone companion
Not started. The brief requires explicit approval plus Firebase Realtime Database configuration and security rules. Do not create a Firebase project or connect accounts without the required configuration.

### Phase 7 — optional solo practice
Not started. It depends on Phases 1–5 being verified and is optional.

## Release discipline
Each release candidate must pass typecheck, the full Vitest suite, lint and production build. Merge to main only after green CI; report deployment only after GitHub Pages succeeds. Manual browser smoke tests, Playwright, Lighthouse and axe results must be reported separately and only when actually run.

## Source hierarchy
Game_Rulebook.docx is authoritative for Classic mechanics. Game_Cards.docx is authoritative for printed card wording and quantities. Readings.docx.pdf supports learning explanations. CEI 2026 project briefs.docx.pdf supplies project deliverables and the real tie-up appendix. The v2 prompt adds implementation requirements and clarifies rules where the rulebook is silent. Source files remain outside version control.
