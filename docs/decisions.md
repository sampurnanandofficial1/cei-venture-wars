# Decisions

## 2026-11-28 — preserve the current release before rebuilding
**Decision:** Keep the existing root `index.html` as the live fallback and plan to copy it unchanged to `public/classic-v1/index.html` in Phase 2.
**Reason:** The brief requires the current class-day site to remain reachable while v2 is developed.

## 2026-11-28 — isolate v2 work on a branch
**Decision:** Make repository hygiene changes on `main`, then develop on `v2`.
**Reason:** The brief explicitly requires a phased branch workflow and a never-broken `main`.

## 2026-11-28 — exclude private course sources from version control
**Decision:** Add `_source/` to `.gitignore`.
**Reason:** The brief identifies these files as course materials that must never be committed or published.

## 2026-11-28 — original source materials are currently absent
**Decision:** Treat the supplied v2 brief as the available specification, but do not claim rulebook reconciliation or quote readings until `_source/Game_Rulebook.docx`, `Game_Cards.docx`, `Readings.pdf` and `CEI_2026_project_briefs.pdf` are supplied.
**Reason:** The current repository tree contains no `_source/` directory or those source files. The brief says the rulebook wins in any Classic-rule conflict.

## 2026-11-28 — phone companion deferred
**Decision:** Do not implement Phase 6, create a Firebase project, enable services or request secrets/configuration.
**Reason:** The brief requires explicit team approval and Firebase web configuration first.

## 2026-11-28 — no unsupported factual claims
**Decision:** Learning copy will use only claim IDs K1–K10, T1–T7, DS1–DS4, DL1–DL4 and PB1 from the brief, with a claim map. Real-world parallels will show only the listed company, startup, tie-up type and year.
**Reason:** The brief prohibits invented facts and real-company outcome claims.
