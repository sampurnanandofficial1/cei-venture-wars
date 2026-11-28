# Phase 3 — teaching layer

## Goal
Make the simulation teach from the actual game record: provide a guided replay for visitors, a debrief grounded in session data, and a rules/readings reference using only approved learning claims.

## Specification and release gates
- Guided demo uses a fixed seed and the exact F2 action sequence: PulseNode takes VC funding in Round 1; Aryavarta signs 3 tokens for 20%, Full disclosure and a board seat in Round 2; Aryavarta attempts a copy and rolls 2; PulseNode signs with Nexus for 3 tokens, 15%, Selective disclosure in Round 3.
- Demo result must match F2: PulseNode founder score 10.9; Aryavarta 19.6; Nexus 7.7. The demo must support play, pause, step and speed controls, captions no longer than two lines, and transition to a debrief with the same session data.
- Debrief screens follow the five rulebook questions: venture deal regret/story; FasalEye vs PulseNode; corporate objectives and return per token; copy autopsy; luck decomposition.
- D1 must match the F2 fixture: PulseNode actual 10.9, expected 14.2, dice effect -3.3, event effect 0.0; Aryavarta 19.6 actual / 16.8 expected / +2.8 dice; Nexus 7.7 actual / 8.6 expected / -0.9 dice. The analysis must replay all copy outcomes weighted by threshold/6 and compare with a neutral-event baseline.
- D2 must match the F1 scenario with Demand boom in Round 3: PulseNode 27.4 with +4.4 event effect; Aryavarta 20.6 with +1.6; Nexus 12.2 with +1.2.
- Rules and readings page uses approved claim IDs K1–K10, T1–T7, DS1–DS4, DL1–DL4 and PB1. Do not publish course source files or add unsourced learning claims.
- Include the copy-threshold calculator and a standalone deal preview ("What this deal does") before signing.

## Implementation order
1. Pure engine analysis helpers and deterministic D1/D2 tests.
2. Guided demo script and F2 end-state regression.
3. Debrief views for observed deal, venture, corporate and copy data; then expected-value and luck waterfall.
4. Rules/reading claim index, threshold calculator and deal preview.
5. Lint, tests, production build, manual live smoke test, then merge and deploy.

## Current boundary
A first data-led debrief checkpoint is merged and deployed with Phase 3's initial release. It reports observed session outcomes from the action log. The guided F2 demo and playback controls, full D1/D2 expected-value and luck decomposition, approved rules/readings claim index, copy-threshold calculator and standalone deal preview remain outstanding. Do not mark Phase 3 complete until every numerical fixture and demo regression passes.
