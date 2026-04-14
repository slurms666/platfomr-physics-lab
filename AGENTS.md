# AGENTS.md

## Product
This repo is a web-based platformer physics tuning lab.
Users adjust controller and movement-feel settings live in a browser sandbox.

## Stack
- Next.js
- TypeScript
- Phaser 3
- Simple CSS or Tailwind if already chosen
- No auth or billing in v1

## Working rules
- Build in stages only
- Keep each stage fully working before moving on
- Do not add features outside the current stage
- Prefer simple code over abstraction
- Use one shared PhysicsProfile model for all movement settings
- Keep UI, runtime logic, and derived metrics separated

## Commands
- npm install
- npm run dev
- npm run build
- npm run lint

## Definition of done
A stage is complete only if:
- the requested behavior works
- the app still runs
- lint/build pass
- no unrelated refactors were introduced
- docs for the stage are updated if behavior changed