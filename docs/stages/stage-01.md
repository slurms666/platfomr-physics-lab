# Stage 01 — Minimal playable controller

## Goal

Create the first working movement loop.

This stage must result in a live, playable side-scrolling test scene with a controllable character and basic camera follow.

The point is not polish. The point is to prove that the game runtime is stable enough to become a tuning tool.

---

## Scope

### In scope
- one simple player entity
- flat ground and a few blocks/platforms
- left/right movement
- jump
- camera follow
- respawn or reset behavior
- stable collision handling

### Out of scope
- sliders
- presets
- exports
- derived metrics
- test course
- advanced movement feel systems unless needed to make the controller function

---

## Required output

A user should be able to:

- open `/lab`
- move left and right
- jump
- fall and land
- move around a very basic scene
- reset if they get stuck or fall out of bounds

---

## Functional requirements

1. Movement must be stable and responsive enough to continue building on.
2. Player can move left and right on the ground.
3. Player can jump from the ground.
4. Camera follows the player in a simple, readable way.
5. Falling out of bounds resets the player cleanly.
6. No obvious collision jitter or broken floor contact.

---

## Implementation notes

- Use placeholder art only.
- A rectangle or simple dev sprite is fine.
- Keep constants hardcoded for now if that is the simplest route.
- Do not add UI sliders in this stage.
- Keep the controller code isolated so it can later be driven by `PhysicsProfile`.
- Do not overbuild animation systems.

---

## Deliverables

- a playable dev scene
- a player controller module or equivalent runtime logic
- clean camera follow behavior
- reset logic

---

## Acceptance criteria

This stage is complete only if:

- the app still runs cleanly
- the scene is playable
- the controller feels stable enough for tuning work
- no slider system has been introduced yet
- the code is ready to be parameterized in Stage 02

---

## Handoff expectation for next stage

After this stage, the movement values should be easy to extract into a shared config object and expose through sliders.
