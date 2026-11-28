# Decisions

## 2026-11-28 — preserve the current release before rebuilding
**Decision:** Keep the existing root `index.html` as the live fallback and copy it unchanged to `public/classic-v1/index.html` in Phase 2.
**Reason:** The brief requires the current class-day site to remain reachable while v2 is developed.

## 2026-11-28 — isolate v2 work on a branch
**Decision:** Make repository hygiene changes on `main`, then develop on `v2`.
**Reason:** The brief explicitly requires a phased branch workflow and a never-broken `main`.

## 2026-11-28 — exclude private course sources from version control
**Decision:** Add `_source/` to `.gitignore`.
**Reason:** The brief identifies these files as course materials that must never be committed or published.

## 2026-11-28 — source documents located in the conversation
**Decision:** Use the uploaded `Game_Rulebook.docx`, `Game_Cards.docx`, `Readings.docx.pdf` and `CEI 2026 project briefs.docx.pdf` as the source set. Do not copy them into the repository.
**Reason:** The documents were already attached to the conversation and have now been retrieved directly. The initial repository-only inspection did not expose conversation attachments.

## 2026-11-28 — resolve rulebook and v2 brief together
**Decision:** The original rulebook controls Classic rules. The v2 brief's C1–C11 are explicit clarifications where the rulebook is silent; they do not override a contradictory rulebook statement. In particular, a board-seat holder has a choice to block or allow a deal, and learning points use the disclosure in force during each round.
**Reason:** The rulebook says a board-seat corporate can block a deal, while its worked example records Aryavarta allowing Nexus to sign. The brief makes that choice explicit. The rulebook's facilitator notes independently confirm that learning uses the round-specific disclosure and that SHARK downgrade starts next round.

## 2026-11-28 — deterministic event-sourced engine
**Decision:** Implement Classic state as a serializable action log; all scoring inputs are integer Tech, tokens and percentages, with rounding only at display time. A seeded PRNG state is replayed with the action log.
**Reason:** This makes undo, replay, reproducible dice outcomes and auditable facilitator ledgers possible without accumulating floating-point errors.

## 2026-11-28 — defer user-account-dependent phone mode
**Decision:** Do not implement Firebase/phone companion functionality in this phase.
**Reason:** The brief explicitly requires user approval and Firebase configuration before Phase 6.
