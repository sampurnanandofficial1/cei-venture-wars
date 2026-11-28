# Phase 1 — Classic engine

## Implemented
- Canonical venture, corporate, event, burn, VC, ownership and scoring constants.
- Serializable Classic state and action types.
- Seeded PRNG and seeded event-deck shuffle.
- Validation for deal eligibility, founder ownership floor, VC desk limits, board-holder choice, exclusivity, copy eligibility and die values.
- Reducer for equity, VC and Distribution Agreement deals; objective reveals; copy slips and resolutions; event effects; burn; rounds and game end.
- Round-specific disclosure history and permanent Selective lock after a SHARK attempt.
- Integer percentage arithmetic; one-decimal rounding only when scores are returned for display.
- Action-log replay, undo, JSON import/export and localStorage persistence.
- Classic fixtures F1–F7 and invariant/determinism tests.

## Rulebook alignment notes
- Distribution Agreements meet Marketing at +1 and do not transfer tokens or equity.
- Board-seat blocking is represented as an explicit allow/block decision, matching the rulebook worked example in which Aryavarta allows Nexus to sign.
- A copy attempt preserves the disclosure used for that round's learning score; the tie is Selective from the next round and for final multiplier calculation.
- End-of-round event effects resolve after the shark phase and before burn, as specified in the rulebook.

## Verification status
The TypeScript source and test files have been authored. A strict local TypeScript check passed for `src/engine` and `src/state`. The worked-example fixtures were also executed against the compiled engine: F1 returned PulseNode 23.0, Aryavarta 19.0 and Nexus 11.0; F2 returned PulseNode 10.9, Aryavarta 19.6 and Nexus 7.7; F3 returned PulseNode 17.5, Aryavarta 14.0 and Nexus 9.5. F4 returned FasalEye Tech 6, multiplier 2, value 12 and founder score 12.0. Full Vitest/fast-check execution and the 95% coverage gate still require dependency installation in CI; do not mark Phase 1 complete until that gate passes.
