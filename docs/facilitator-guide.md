# Facilitator guide

## Before class
1. Open the live site and create a session for the table. Classic is the default; use Advanced only after briefing participants on Modules A–C.
2. Keep physical cards and a six-sided die available as a fallback.
3. Open the Projector tab in a separate window on the classroom display. Keep the facilitator console on the laptop.
4. Confirm the table name and round. Objectives remain hidden until revealed or a Board shake-up event.
5. Use the fixed-seed Guided demo when introducing the mechanics.

## Running the class
The game has three rounds: Seed, Growth and Scale. Each round follows Event, Negotiate and sign, SHARK phase, and Burn.
- Draw or enter the event for the round.
- Register corporate equity, VC and Distribution Agreement deals during negotiation. Review the deal preview before signing.
- Open SHARK after negotiation closes. Record eligible copy slips and resolve each with the facilitator's die result.
- Resolve burn after copy slips are resolved. Review shortfalls and Tech loss.
- Advance the round, or move to final scoring after Round 3.

Use the ledger to audit decisions and the debrief to discuss venture deal regret, FasalEye versus PulseNode, corporate objectives and returns per token, copy autopsy, and luck decomposition.

## Projector and recovery
The projector opens in a separate window using the session identifier and synchronizes same-session updates through BroadcastChannel. Keep both windows on the same browser profile and origin. If a display is disconnected, reopen the projector from the facilitator console.

Sessions are stored in browser local storage and can be exported/imported as JSON. Export a checkpoint before moving devices or clearing browser storage. The Classic v1 fallback remains at /classic-v1/.

## Timer and undo
The console timer supports pause/resume and a +30-second adjustment. Undo replays the seeded action log and reverses one latest action; it is not a multi-level history browser. CSV ledger export is available from the console header.

## Offline use
The service worker caches the application shell and successfully fetched same-origin assets. Load the application once while online before relying on offline access. Browser storage remains local to that device; JSON export is the portable recovery mechanism.

## Important boundary
The software supports facilitation and record keeping; it does not replace the physical rulebook, cards or facilitator judgment. Verify that the browser acceptance workflow is green before using a new release in class.
