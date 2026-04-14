# Stage 00 — Repository setup and working app shell

## Goal

Create the real project foundation for the web-based platformer physics tuning lab.

This stage must result in a clean, runnable app shell with the correct tech stack and a mounted Phaser canvas inside the app, but without real gameplay yet.

---

## Why this stage exists

This project should not start with isolated prototypes that later need merging.

The correct approach is to create the real app structure first, then add one vertical slice at a time.

This stage reduces risk by locking in:

- framework choice
- folder structure
- build tooling
- Phaser integration approach
- documentation files that Codex will follow later

---

## Scope

### In scope
- Next.js + TypeScript scaffold
- Phaser 3 dependency and integration shell
- `/lab` route/page for the tool
- page layout with placeholder panels
- mounted Phaser canvas in the browser
- base folder structure for app, game logic, and docs
- `AGENTS.md` support
- build/lint/dev commands working

### Out of scope
- movement controller
- sliders
- metrics
- presets
- exports
- auth
- billing
- cloud saves
- level art polish

---

## Required output

The repository should contain:

- a Next.js app that runs locally
- a `/lab` page
- a Phaser canvas mounted on that page
- a stable integration pattern where React owns UI and Phaser owns the simulation canvas
- a clean initial folder structure that later stages can extend without refactoring the app from scratch

---

## Recommended structure

```text
/app
  page.tsx
  /lab/page.tsx
/components
/game
  createGame.ts
  scenes/
/lib
/public
/docs
  product-spec.md
  physics-model.md
  /stages
```

This can vary slightly, but the split between app shell and game runtime should remain clear.

---

## Functional requirements

1. The app must boot locally with `npm install` and `npm run dev`.
2. The `/lab` page must render successfully.
3. A Phaser game instance must mount into a dedicated container.
4. The canvas must not remount unnecessarily on normal React updates.
5. The page must show a three-panel structure or equivalent placeholder layout:
   - left: controls placeholder
   - center: game canvas
   - right: metrics/export placeholder
6. Build and lint must pass.

---

## Implementation notes

- Keep Phaser creation code out of React page components as much as possible.
- Use a dedicated component such as `PlatformerLab.tsx` or similar.
- Keep Phaser scene setup minimal for this stage.
- Avoid over-engineering state management.
- Do not add a database.
- Do not add Tailwind if the scaffold already uses a simpler styling approach and it is adequate.

---

## Deliverables

- working project scaffold
- mounted Phaser canvas
- clean repo structure
- updated docs if needed

---

## Acceptance criteria

This stage is complete only if all of the following are true:

- the app starts locally without manual repair
- `/lab` loads without crashing
- Phaser canvas is visible
- no real gameplay systems have been added yet beyond the bare minimum to prove integration
- lint/build pass
- code is clean enough to support Stage 01 without a structural rewrite

---

## Handoff expectation for next stage

After this stage, the repo should be ready for adding a minimal playable character controller without changing the app foundation.
