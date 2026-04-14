# Stage 02 — Shared physics model and core slider controls

## Goal

Convert the hardcoded controller into a tunable controller driven by a canonical `PhysicsProfile` object and expose the core movement settings through live UI controls.

This is the stage where the project becomes a real physics tweaking tool rather than a simple browser game.

---

## Scope

### In scope
- create and use the canonical `PhysicsProfile` structure
- replace hardcoded controller values with config-driven values
- add grouped slider controls in the UI
- support live updates while the game is running
- keep the scene playable while values change

### Out of scope
- full test course
- derived metrics
- preset save/load
- exports
- auth
- billing

---

## Required slider groups

### Horizontal movement
- max run speed
- ground acceleration
- ground deceleration
- turn acceleration
- air acceleration
- air control percent

### Vertical movement
- jump speed
- rise gravity
- fall gravity
- max fall speed
- jump hold time
- jump hold gravity multiplier
- jump cut multiplier
- apex hang time

### Forgiveness
- coyote time
- jump buffer

### Advanced or hidden for now if needed
- apex hang velocity threshold
- body width/height/offset values

---

## Functional requirements

1. There must be one canonical `PhysicsProfile` object.
2. The runtime controller must read movement values from that object.
3. Changing a slider must affect the live sandbox without needing a page refresh.
4. The app must preserve playability while tuning.
5. The UI must show current values clearly.
6. The implementation must stay aligned with `physics-model.md`.

---

## Implementation notes

- Group sliders by concept, not alphabetically.
- Sliders should have sensible min, max, and step values from `physics-model.md`.
- Add numeric readouts beside sliders.
- Use a default profile that feels sensible, not random.
- Avoid adding too many controls beyond the model.
- If a setting is too technical for now, keep it internal rather than exposing junk UI.

---

## Deliverables

- `PhysicsProfile` data model in code
- live slider panel
- runtime hot update flow between UI and Phaser
- default profile values wired into the player controller

---

## Acceptance criteria

This stage is complete only if:

- every core movement value comes from the shared profile
- sliders visibly and immediately affect gameplay
- the app remains stable during live edits
- the UI is organized enough to continue adding features
- no preset/export system has been added yet beyond any temporary internal helper code

---

## Handoff expectation for next stage

After this stage, the app should already be interesting to use. The next stage adds a purpose-built movement test course so creators can evaluate feel in meaningful scenarios.
