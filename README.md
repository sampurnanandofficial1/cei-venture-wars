# Swimming with Sharks

A classroom simulation for Corporate Entrepreneurship & Innovation. Four venture teams and two corporate investors negotiate across three rounds, while a facilitator runs the VC desk and records SHARK copy attempts.

## Live site

https://sampurnanandofficial1.github.io/cei-venture-wars/

The previous release remains available at https://sampurnanandofficial1.github.io/cei-venture-wars/classic-v1/index.html.

## Run a class

1. Open the live site and create a Classic or Advanced session.
2. Use the Round tab to draw each round's event.
3. Register equity, VC and Distribution Agreement deals in Deals.
4. Open SHARK after negotiation, record eligible slips and resolve them.
5. Resolve burn, advance rounds and review Scores and Debrief.
6. Export the session JSON for an auditable record.

The Guided demo is a fixed-seed teaching walkthrough. Rules contains the copy-threshold calculator and a deal preview. Print contains a basic reference pack.

## Local development

Requirements: Node.js 22+ and npm.

```sh
npm install
npm run dev
npm run typecheck
npm test
npm run lint
npm run build
npm run preview
npm run test:e2e
```

## Deployment

GitHub Actions deploys the production build to GitHub Pages on pushes to main. The workflow is .github/workflows/deploy-pages.yml. A green deployment run is required before a release is described as live.

## Project documents

- docs/facilitator-guide.md — class-day workflow and current limitations.
- docs/rules-delta.md — Classic clarifications C1–C11 and Advanced rules.
- docs/learning-claims.md — approved learning claim IDs and application map.
- docs/how-it-works.md — state, replay, scoring and token accounting.
- docs/phase-3-teaching-layer.md and docs/phase-4-advanced-mode.md — phase acceptance requirements.
- docs/plan.md — delivery status and release discipline.

Course source files are not stored in this repository. The approved learning claim index paraphrases the project brief's approved claim list; it is not a substitute for the original readings.
