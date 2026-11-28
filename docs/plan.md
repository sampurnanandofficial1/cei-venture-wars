# Swimming with Sharks v2 — implementation plan

## Objective
Replace the current single-file facilitator page with a tested, offline-capable classroom simulation while preserving the current site at `/classic-v1/`. Classic mode remains the default; Advanced mode is opt-in and uses the fixed mechanics and fixtures in the approved v2 brief.

## Delivery sequence
1. **Phase 0 — repository and decisions.** Complete.
2. **Phase 1 — deterministic Classic engine.** Complete and merged to `main`.
3. **Phase 2 — classroom product.** Deployed to GitHub Pages; original release preserved at `/classic-v1/`.
4. **Phase 3 — teaching layer.** A first data-led debrief checkpoint is merged and deployed. Remaining acceptance work: guided F2 demo and playback controls, full D1/D2 expected-value/luck decomposition, approved rules/readings claim index, threshold calculator and deal preview. Do not mark Phase 3 complete until all gates pass.
5. **Phase 4 — Advanced mode.** Rule foundation merged in PR #5 and deployed as a non-user-facing engine checkpoint. Advanced engine foundation, Open Market contracts, relational rents, governance seats/liaison and initial Advanced setup controls are merged and deployed (PRs #5, #7 and #9). Advanced event deck/resolution is under verification in PR #10. Remaining: independent module toggles, full A1–A3/B1–B2/C1 fixtures, token-conservation audit, replay/persistence edge cases, projector/debrief integration and facilitator UX.
6. **Phase 5 — print, offline, accessibility, performance and documentation.** Only after Phases 3–4 acceptance.
7. **Phase 6 — phone companion.** Only after explicit approval and Firebase configuration.
8. **Phase 7 — optional solo practice.** Only after Phases 1–5 are verified.

## Release discipline
Every phase requires lint, typecheck, tests, production build, merge to `main`, successful GitHub Pages deployment and a live smoke test. No phase is declared complete based on a branch build alone.

## Source hierarchy
`Game_Rulebook.docx` is authoritative for Classic mechanics. `Game_Cards.docx` is authoritative for printed card wording and quantities. `Readings.docx.pdf` supports learning explanations. `CEI 2026 project briefs.docx.pdf` supplies project deliverables and the real tie-up appendix. The v2 prompt adds implementation requirements and clarifies rules where the rulebook is silent. These files remain outside version control.
