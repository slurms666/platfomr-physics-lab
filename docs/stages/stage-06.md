# Stage 06 — Export v1

## Goal

Create practical takeaways from the tuning session.

This stage lets a creator leave the app with a useful representation of the controller settings they settled on.

---

## Scope

### In scope
- JSON export of the full profile
- copy-to-clipboard export
- human-readable summary of the chosen feel
- straightforward browser download actions

### Out of scope
- paid export packs
- auth
- billing
- cloud storage
- engine-specific premium snippets

---

## Required export formats

### 1. Canonical JSON export
Must include:
- full `PhysicsProfile`
- export version
- generated timestamp
- source metadata
- relevant derived metrics

### 2. Human-readable summary
Should include:
- preset name
- key movement values
- key designer-facing metrics

Example categories:
- horizontal feel
- jump feel
- forgiveness
- body settings

### 3. Copy-to-clipboard
The user should be able to copy the JSON easily.

---

## Functional requirements

1. Exported data must match the active profile.
2. Export must be easy to understand and retrieve.
3. Export must not break if optional derived metrics are unavailable.
4. Import/export round-tripping should be safe where supported.

---

## Implementation notes

- Keep this stage simple and useful.
- The main purpose is portability.
- Do not introduce AI conversion in v1.
- Do not introduce backend export services.
- If adding a downloadable file, use a straightforward browser download flow.

---

## Deliverables

- JSON export UI
- copy buttons
- summary output
- local file download helper

---

## Acceptance criteria

This stage is complete only if:

- a user can tune a controller and leave with a reusable profile
- export output is stable and readable
- exported values reflect the active runtime settings accurately
- the app still works entirely without login or payment systems

---

## Handoff expectation for next stage

After this stage, the project is a complete local-first v1 tool. The final stage is cleanup, polish, and presentation quality.
