# Phase 5 — product hardening

## Implemented
- A4 print pack with classroom card categories and Advanced add-ons.
- Cache-first service worker for the application shell and same-origin assets.
- Keyboard focus visibility, minimum 44px interactive targets and reduced-motion support.
- Facilitator, rules, learning-claims, mechanics and release documentation.
- Playwright browser suite covering app startup, session creation, separate projector launch, persisted session restoration, 390px mobile overflow, print pack presence and offline shell reload.
- GitHub Pages deployment now depends on successful verification and browser tests.

## Release acceptance
A Phase 5 release is not considered accepted merely because tests have been authored. The Playwright workflow must run successfully and its report must be reviewed. Manual review is still required for A4 page breaks, keyboard-only facilitation and projector visibility at classroom resolutions. Lighthouse performance budgets and axe-core WCAG audit are explicitly not claimed as complete in this release candidate.

## Out of scope
Phone companion and solo practice are deferred to later phases and are not required for this release.
