# Swimming with Sharks v2 — implementation plan

## Objective
Replace the current single-file facilitator page with a tested, offline-capable classroom simulation while preserving the current site at `/classic-v1/`. Classic mode is the default and follows the supplied v2 brief's section 4 exactly, subject to final verification against the original course rulebook.

## Delivery sequence
1. **Phase 0 — repository and decisions.** Keep course source material private, establish the `v2` branch, record constraints and architecture decisions. No app code changes.
2. **Phase 1 — deterministic engine.** Implement constants, typed state/actions, seeded RNG, validation, reducer, scoring, replay/undo, persistence and Classic fixtures/regressions.
3. **Phase 2 — classroom product.** Add Vite/React shell, accessible visual system, home/setup/console/projector, public-state sync, timer, classic-v1 fallback and Pages CI.
4. **Phase 3 — teaching layer.** Add debrief analysis, guided demo, rules and reading claims, using only approved claims from the brief.
5. **Phase 4 — Advanced mode.** Add relational rents, complementary assets, governance rights and Advanced events, with the specified fixtures.
6. **Phase 5 — release quality.** Add print pack, offline/PWA, accessibility, performance checks, facilitator documentation and screenshots.
7. **Phase 6 — phone companion.** Explicitly deferred until the team approves and supplies Firebase configuration.
8. **Phase 7 — solo practice.** Optional, only after Phases 1–5 are verified.

## Release gates
Each phase must pass formatting/lint, relevant tests and production build before it is merged to `main`. After each merge, wait for a successful Pages workflow and run a live smoke test. Keep the previous version reachable throughout.

## Known constraints and dependencies
- The repository audit found only `index.html`, `README.md` and the Pages workflow. The brief's `_source/` rulebook, card pack, readings and project brief are not present. Therefore source-file reconciliation, verbatim supporting excerpts and final rulebook sign-off remain blocked pending those materials.
- GitHub Pages administration is not available through the connected GitHub integration. The repository currently reports Pages enabled, but the Pages build source and live deployment must be verified.
- No real company outcomes may be stated. Learning copy must map to the approved claim IDs in the brief.
- No Firebase project or configuration is available; Phase 6 must not be started.
