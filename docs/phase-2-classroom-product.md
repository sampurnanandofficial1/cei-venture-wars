# Phase 2 — classroom product

## Goal
Replace the single-file facilitator interface with a responsive classroom product while keeping the released Classic v1 site available at `/classic-v1/`.

## Branch and compatibility
- Development branch: `phase2-classroom-product`.
- The original root `index.html` from the Phase 1 release is copied byte-for-byte to `public/classic-v1/index.html` on this branch.
- The production root remains unchanged until the Phase 2 acceptance gate is met.
- GitHub Pages project base path: `/cei-venture-wars/`.

## Product surfaces
1. **Home / setup:** create a named table, deterministic seed and Classic session.
2. **Facilitator console:** round, event, negotiation, SHARK and burn controls backed by the Phase 1 reducer.
3. **Deal desk:** equity, VC and Distribution Agreement actions with inline validation and an auditable ledger.
4. **Projector:** high-contrast public board, round/event status, venture metrics and facilitator timer.
5. **Scores / export:** final venture and corporate rankings, session JSON export/import and local recovery.
6. **Classic v1 fallback:** a persistent link to the original classroom tool.

## Synchronisation boundary
- Local session persistence uses the Phase 1 action-log format.
- Same-browser tabs may synchronise through BroadcastChannel.
- Cross-device / cross-network live state requires a hosted realtime service. It must not be represented as available until an approved backend is configured and verified. Firebase/phone companion remains Phase 6 and requires explicit approval/configuration.

## Acceptance gates
- [ ] Vite production build succeeds with the repository project base path.
- [ ] Existing F1–F7 fixtures and engine invariant tests remain green.
- [ ] Facilitator can create, save, reload, export and import a Classic session.
- [ ] All game actions go through the Phase 1 reducer and validation layer.
- [ ] Projector layout works at 16:9 and mobile widths; controls are keyboard accessible.
- [ ] Original site remains available at `/classic-v1/`.
- [ ] GitHub Pages deployment succeeds from the production branch.
- [ ] Manual smoke test completed on the live URL before merging Phase 2.

## Explicitly deferred
Cross-device live collaboration, authenticated phone companion, Firebase and solo-practice mode remain outside Phase 2.
