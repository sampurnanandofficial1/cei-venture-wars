# Swimming with Sharks v2 — release plan

## Release scope
Phases 0–5 are the in-scope product release. Phase 6 (phone companion) and Phase 7 (optional solo practice) are explicitly deferred and are not blockers for this release.

## Production entry points
- Latest release commit: `f24bb8bc0dca093d7553cd8e5b890fabf0022e47` (Pages deployment run #46163892786 succeeded).
- Live site: https://sampurnanandofficial1.github.io/cei-venture-wars/
- Classic v1 fallback: https://sampurnanandofficial1.github.io/cei-venture-wars/classic-v1/index.html
- Release policy: describe a change as live only after the GitHub Pages workflow's verify and deploy jobs both succeed.

## Phase status

### Phase 0 — repository and decisions
Repository hygiene, source hierarchy, implementation plan, changelog and release discipline are documented.

### Phase 1 — deterministic Classic engine
Classic fixtures F1–F7 and engine invariants are covered by Vitest. The original site remains preserved under /classic-v1/.

### Phase 2 — classroom product
The deployed React/Vite console includes setup, round/deal/SHARK/scoring/projector/debrief tabs, JSON import/export, local session persistence, separate projector window, per-session BroadcastChannel sync, timer controls, replay-based single-action undo and CSV ledger export. Multi-level undo is not implemented.

### Phase 3 — teaching layer
The fixed-seed guided three-round demo, playback controls, F2 score regression, D1/D2 expected-value analysis, Classic luck waterfall, copy-threshold calculator, deal preview and approved learning-claim summaries are implemented. Numerical fixtures remain part of the unit-test gate.

### Phase 4 — Advanced mode
Independent A/B/C modules, Advanced event cards, relational rents, supply contracts, governance rights, projector labels, facilitator previews and debrief effects are implemented. A1–A3, B1–B2 and C1 fixtures, module isolation, replay compatibility and token conservation are covered by engine tests.

### Phase 5 — product hardening
Implemented foundations:
- A4 classroom print pack, including venture/corporate/objective/event cards, VC desk, SHARK badges, quick references, term sheets, Distribution Agreements, copy slips, score/ledger sheets and Advanced add-ons.
- Cache-first service worker and offline asset caching.
- Keyboard focus indicators, 44px control targets and reduced-motion behavior.
- Documentation for facilitators, rules, learning claims, mechanics and release status.
- Browser acceptance suite added for session creation, projector launch, session restoration, mobile overflow, print pack presence and offline reload.
- GitHub Pages deployment is changed to wait for unit/type/lint/build and browser acceptance checks.

Remaining acceptance evidence:
- The new Playwright workflow must pass on GitHub before this branch is merged and deployed.
- Review its browser report for actual outcomes; do not infer success from test files existing.
- Lighthouse performance budgets and axe-core WCAG audit have not been run and are not claimed as passed.
- Manual visual inspection of A4 pagination and keyboard-only facilitation remains a release review item.

### Phase 6 — phone companion
Deferred by user; excluded from this release.

### Phase 7 — solo practice
Deferred by user; excluded from this release.

## Release gates
Typecheck, Vitest, ESLint, production build and Playwright browser tests must pass. GitHub Pages deploy runs only after verification succeeds. Record the deployed commit and workflow run in the changelog after successful deployment.

## Source hierarchy
Game_Rulebook.docx is authoritative for Classic mechanics. Game_Cards.docx is authoritative for printed card wording and quantities. Readings.docx.pdf supports learning explanations. CEI 2026 project briefs.docx.pdf supplies project deliverables and the tie-up appendix. Course source files remain outside version control.
