# Swimming with Sharks v2 — implementation plan

## Objective
Replace the current single-file facilitator page with a tested, offline-capable classroom simulation while preserving the current site at `/classic-v1/`. Classic mode is the default and follows the supplied rulebook, with C1–C11 from the v2 brief applied only as clarifications where the rulebook is silent.

## Delivery sequence
1. **Phase 0 — repository and decisions.** Keep course source material private, establish the `v2` branch, record constraints and architecture decisions. Complete.
2. **Phase 1 — deterministic engine.** Implement constants, typed state/actions, seeded RNG, validation, reducer, scoring, replay/undo, persistence and Classic fixtures/regressions. Complete and merged to `main`; CI and GitHub Pages deployment succeeded on 2026-11-28.
3. **Phase 2 — classroom product.** In progress on `phase2-classroom-product`. Preserve the original site at `/classic-v1/`; add Vite/React shell, accessible visual system, home/setup/console/projector, public-state sync, timer and Pages CI.
4. **Phase 3 — teaching layer.** Add debrief analysis, guided demo, rules and reading claims, using only approved claims from the brief and source reading summary.
5. **Phase 4 — Advanced mode.** Add relational rents, complementary assets, governance rights and Advanced events, with the specified fixtures.
6. **Phase 5 — print, offline, accessibility, performance and documentation.** Meet the quality bar and verify the deployed build.
7. **Phase 6 — phone companion.** Only after explicit approval and receipt of Firebase configuration.
8. **Phase 7 — optional solo practice.** Only after Phases 1–5 are verified.

## Source hierarchy
`Game_Rulebook.docx` is authoritative for Classic mechanics. `Game_Cards.docx` is authoritative for printed card wording and quantities. `Readings.docx.pdf` supports learning explanations. `CEI 2026 project briefs.docx.pdf` supplies the project deliverables and real tie-up appendix. The v2 prompt adds implementation requirements and clarifies rules the rulebook leaves open. These files remain outside version control.
