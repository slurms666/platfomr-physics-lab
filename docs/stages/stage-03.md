# Stage 03 — Example movement test course

## Goal

Replace the minimal dev scene with a purpose-built movement evaluation course.

This stage gives creators a useful environment for judging controller feel across common platforming situations.

---

## Scope

### In scope
- create a structured test course level
- camera behavior suitable for a side-scrolling test lab
- spawn/reset points
- readable blockout or tile-based layout
- optional use of Tiled if this is now the cleanest time to introduce it

### Out of scope
- metrics and charts
- preset persistence
- export system
- auth or billing
- level editor features

---

## Required test sections

The course should include at least:

1. **Flat runway**
   - for checking acceleration and top speed

2. **Braking zone**
   - enough space to feel deceleration clearly

3. **Gap sequence**
   - a few jumps of increasing distance

4. **High ledge**
   - requires a full jump to reach

5. **Stair / stepped terrain**
   - tests movement readability and collision feel

6. **Low ceiling section**
   - helps reveal jump headroom and body issues

7. **Drop section**
   - shows fall speed and landing feel

8. **Air-control section**
   - makes midair steering differences obvious

9. **Reset area or quick restart option**
   - for fast iteration

---

## Functional requirements

1. The user can run through multiple movement scenarios in a single level.
2. The level must make movement feel differences obvious.
3. The layout should remain simple and readable.
4. Respawn/reset must be easy.
5. The build should still be fast and lightweight.

---

## Implementation notes

- This is a lab, not a game level.
- Function is more important than art.
- Start with simple blocks if needed.
- If using Tiled, keep map import simple and use only what is needed.
- Avoid decorative clutter.
- Labeling sections visually is useful if it can be done simply.
- Reset may return the player to the current section start rather than only to the global spawn.

---

## Deliverables

- a real movement evaluation course
- updated scene loading or map loading logic
- spawn/reset flow that supports rapid testing

---

## Acceptance criteria

This stage is complete only if:

- a creator can meaningfully compare physics settings by playing the course
- the level includes multiple distinct movement checks
- the level is stable and quick to retry
- the project is now clearly a tuning lab rather than just a toy platformer demo

---

## Handoff expectation for next stage

After this stage, the app is playable enough to tune by feel. The next stage adds quantifiable feedback through derived metrics and overlays.
