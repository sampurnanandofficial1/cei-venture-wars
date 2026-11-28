# Phase 4 — Advanced mode

## Goal
Add the opt-in Advanced rules without changing Classic mode defaults or regressions. Each module has an independent switch, all enabled by default in Advanced setup. Advanced mode adds the three specified event cards to the six-card deck; three events are drawn during a game.

## Module A — relational rents (Dyer & Singh, 1998)
- A tie is Trusted in a round only when its disclosure in force is Full in that round and the previous round, and no copy attempt has been made on the tie.
- Resolve trust after the shark phase and before end-of-round events.
- Each Trusted tie adds 1 Tech to the venture and 1 relational point to the corporate, irrespective of objective.
- Any copy attempt on a tie forfeits all relational points that tie has earned, whether the copy succeeds or fails. Venture Tech is retained.
- Projector displays a TRUSTED mark; corporate score adds a relational line.

## Module B — complementary assets (Teece, 1986)
- Specialized needs: VoltMind Manufacturing and PulseNode Manufacturing.
- Generic needs: LeafPak Manufacturing and Marketing, FasalEye Marketing, PulseNode Marketing.
- Open Market sells one supply contract per Generic need, once per need: 2 tokens paid to the bank; +1 need fulfilment for the rest of the game; no equity, disclosure or copy risk.
- Specialized needs can only be met by an equity tie with the corporate owning that asset.
- A supply contract counts as a manufacturing partner for Supply-chain shock and as Marketing fulfilment for Demand boom. Contract tokens leave the game and must be included in conservation checks.

## Module C — governance rights
- Replace the boolean board seat with Seat: none, observer or board. Observer earns the same +1 learning point per round as board but has no blocking right. Follow-on can upgrade, never downgrade.
- Add Business-unit liaison yes/no. A liaison costs the corporate 1 additional token paid to the venture at signing, with no additional stake. Strategic corporate earns +1 learning point per round on that tie from signing round; Financial corporate earns none.
- Strategic learning per tie per round ranges from 1 (Selective, no seat, no liaison) to 4 (Full, seat and liaison).

## Advanced event cards
- Patent office backlog: patent gives 0 rather than −1 to copy threshold for this round.
- Internal politics at HQ: each corporate may sign at most one equity term sheet this round, including follow-ons; Distribution Agreements unaffected.
- Design standard emerges: at end of round, ventures with all needs met gain 2 Tech; ventures with any need unmet lose 1 Tech.

## Acceptance fixtures
- A1: F1 + Module A => PulseNode Tech 11, value 44, founder score 25.2; Aryavarta 20.8; Nexus 11.6; VC desk 4.4.
- A2: F2 + Module A remains 10.9 / 19.6 / 7.7; copy attempt prevents trust.
- A3: Relational rent forfeiture after a Round 3 copy attempt; VoltMind 12.6, Aryavarta 12.6; without attempt VoltMind 21.0, Aryavarta 19.0.
- B1: LeafPak takes VC every round, buys Manufacturing supply contract in Round 1 and signs Distribution Agreement; founders 16.8, Nexus 10.4, VC desk 7.2; no shortfall.
- B2: VoltMind Manufacturing supply contract is refused with the exact reason that the need is specialized and only Aryavarta equity can meet it.
- C1: F1 + Module C with observer seat and liaison instead of board; Aryavarta pays 4 tokens; PulseNode 24.0, Aryavarta 20.0, Nexus 11.0; no Round 3 block question.

## Release gates
Classic F1–F7 and B1–B8 must remain unchanged. Add deterministic tests for each Advanced fixture, token conservation including bank-paid contracts, module-switch isolation, replay/persistence compatibility, and event ordering. UI must expose mode and independent module switches, preview contract/deal effects before signing, show Trusted and need-type marks on projector, and surface relational, supply-contract and governance effects in debrief. No Advanced mode ships until all fixtures and existing tests pass.
