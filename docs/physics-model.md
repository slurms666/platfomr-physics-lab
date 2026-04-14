# physics-model.md

## Purpose

This document defines the canonical movement and tuning model for the Platformer Physics Tweaker web app.

Its job is to remove ambiguity for implementation. Codex should treat this file as the single source of truth for:

- movement parameter names
- units and ranges
- runtime behavior rules
- derived metrics
- export shape
- test expectations

If implementation details conflict with this file, this file wins unless it is intentionally updated.

---

## Product context

The app is a browser-based platformer movement lab. A creator adjusts movement and controller-feel settings in a side-scrolling test course, immediately plays the result, and exports the resulting configuration.

This is **not** a realistic rigid-body physics simulator.

It is an **authored character-controller tuning tool** for side-scrolling platformers.

The movement model should favor clarity, responsiveness, and reproducibility over physical realism.

---

## Core design principles

1. **One canonical config object**
   - All movement behavior must be driven by a single `PhysicsProfile` object.
   - UI sliders, runtime control, presets, metrics, and exports must all read from and write to this same object.

2. **Internal units are technical; UI units are designer-friendly**
   - Runtime uses pixels, seconds, and milliseconds.
   - The UI should also surface designer-facing metrics such as tiles, airtime, and jump reach.

3. **Hot updates must be deterministic**
   - Updating a slider should immediately affect the live controller.
   - The same config should reproduce the same behavior consistently.

4. **Derived metrics must be trustworthy**
   - Where exact closed-form formulas are sufficient, use them.
   - Where runtime behavior includes controller-feel logic such as jump cut, apex hang, or air control, prefer fixed-step simulation using the same movement rules as the live game.

5. **Favor platformer feel over realism**
   - Coyote time, jump buffering, jump cut, apex hang, and similar feel systems are first-class parts of the model.

---

## Scope of this model

This document defines the **v1 core movement model**.

Included in v1:

- ground movement
- air movement
- jump launch
- variable jump via hold + jump cut
- different rise and fall gravity
- max fall speed
- coyote time
- jump buffer
- apex hang
- basic collision body dimensions
- derived movement metrics
- export-ready JSON

Not included in v1 runtime model:

- slopes
- wall jump
- wall slide
- dash
- ladders
- swimming
- moving platforms
- one-way platform edge cases
- enemy knockback
- friction materials
- sub-pixel collision edge-case authoring

These may be added later under an expanded model version.

---

## Runtime assumptions

### Engine target

The browser sandbox should use **Phaser 3 Arcade Physics** with a custom-authored character controller layered on top.

The movement logic should not rely on raw default platformer behavior from the engine. The tool's feel must be explicitly controlled by the `PhysicsProfile`.

### Time model

- Runtime update loop should use delta time from the engine.
- Derived simulation metrics should use a **fixed simulation step** of `1 / 120` seconds to reduce drift and improve reproducibility.

### Coordinate conventions

- Positive X = right
- Negative X = left
- Positive Y = down
- Negative Y = up

### Tile-size convention

- The app should define a `tileSizePx` constant.
- Default recommended `tileSizePx = 16`.
- All designer-facing metrics shown in tiles should be derived by dividing pixel distances by `tileSizePx`.

Example:

- `maxJumpHeightTiles = maxJumpHeightPx / tileSizePx`

### Sign conventions

To reduce confusion:

- Store jump launch as a **positive magnitude** in config: `jumpSpeed`
- At runtime, apply it as negative vertical velocity: `velocityY = -jumpSpeed`

Gravity values remain positive magnitudes and are applied downward.

---

## Canonical config object

```ts
export type PhysicsProfile = {
  version: 1
  name: string
  tileSizePx: number

  body: {
    widthPx: number
    heightPx: number
    offsetXPx: number
    offsetYPx: number
  }

  horizontal: {
    maxRunSpeed: number
    groundAccel: number
    groundDecel: number
    turnAccel: number
    airAccel: number
    airControlPercent: number
  }

  vertical: {
    jumpSpeed: number
    riseGravity: number
    fallGravity: number
    maxFallSpeed: number
    jumpHoldTimeMs: number
    jumpHoldGravityMultiplier: number
    jumpCutMultiplier: number
    apexHangTimeMs: number
    apexHangVelocityThreshold: number
  }

  forgiveness: {
    coyoteTimeMs: number
    jumpBufferMs: number
  }
}
```

This object is the only runtime source of truth for movement tuning.

---

## Parameter definitions

## 1. Body / collision parameters

These affect feel indirectly by changing how the avatar fits through spaces and contacts terrain.

### `body.widthPx`
- Meaning: collision body width in pixels
- Unit: px
- Recommended default: `12`
- Recommended UI range: `8..32`
- Step: `1`

### `body.heightPx`
- Meaning: collision body height in pixels
- Unit: px
- Recommended default: `28`
- Recommended UI range: `8..64`
- Step: `1`

### `body.offsetXPx`
- Meaning: collision body X offset from sprite origin / container
- Unit: px
- Recommended default: `0`
- Range: `-16..16`
- Step: `1`

### `body.offsetYPx`
- Meaning: collision body Y offset from sprite origin / container
- Unit: px
- Recommended default: `0`
- Range: `-16..16`
- Step: `1`

For v1, body settings may exist in the data model but can be surfaced in the UI later if needed.

---

## 2. Horizontal movement parameters

### `horizontal.maxRunSpeed`
- Meaning: maximum horizontal speed when fully moving on the ground or in air
- Unit: px/s
- Default: `160`
- Range: `40..900`
- Step: `1`

### `horizontal.groundAccel`
- Meaning: rate of speed increase on ground when pressing toward target direction
- Unit: px/s²
- Default: `2200`
- Range: `200..24000`
- Step: `10`

### `horizontal.groundDecel`
- Meaning: rate of slowing down on ground when no horizontal input is held
- Unit: px/s²
- Default: `2600`
- Range: `200..28000`
- Step: `10`

### `horizontal.turnAccel`
- Meaning: rate applied on ground when reversing direction against current velocity
- Unit: px/s²
- Default: `3400`
- Range: `200..32000`
- Step: `10`

### `horizontal.airAccel`
- Meaning: base horizontal acceleration while airborne and pressing left/right
- Unit: px/s²
- Default: `1200`
- Range: `0..20000`
- Step: `10`

### `horizontal.airControlPercent`
- Meaning: multiplier controlling how much horizontal steering authority the player has in air
- Unit: 0..1 scalar
- Default: `0.65`
- UI display: percent
- Range: `0..1`
- Step: `0.01`

Effective airborne steering should use:

`effectiveAirAccel = airAccel * airControlPercent`

---

## 3. Vertical movement parameters

### `vertical.jumpSpeed`
- Meaning: initial upward launch speed magnitude applied on jump start
- Unit: px/s
- Default: `420`
- Range: `60..1600`
- Step: `1`

At runtime:

`velocityY = -jumpSpeed`

### `vertical.riseGravity`
- Meaning: downward acceleration while the avatar is moving upward and no hold override is active
- Unit: px/s²
- Default: `1600`
- Range: `100..12000`
- Step: `10`

### `vertical.fallGravity`
- Meaning: downward acceleration while the avatar is falling
- Unit: px/s²
- Default: `2400`
- Range: `100..16000`
- Step: `10`

### `vertical.maxFallSpeed`
- Meaning: clamp for downward velocity
- Unit: px/s
- Default: `700`
- Range: `40..3200`
- Step: `1`

### `vertical.jumpHoldTimeMs`
- Meaning: maximum duration after jump launch during which holding jump applies the hold effect
- Unit: ms
- Default: `120`
- Range: `0..300`
- Step: `1`

### `vertical.jumpHoldGravityMultiplier`
- Meaning: multiplier applied to `riseGravity` while jump is still held and `jumpHoldTimeMs` has not elapsed
- Unit: scalar
- Default: `0.55`
- Range: `0..1`
- Step: `0.01`

Interpretation:

- Lower values = floatier upward hold
- `1.0` means no hold benefit
- `0.0` is allowed but should be used cautiously

### `vertical.jumpCutMultiplier`
- Meaning: one-time multiplier applied to upward velocity when jump is released early while still rising
- Unit: scalar
- Default: `0.45`
- Range: `0..1`
- Step: `0.01`

Interpretation:

- Lower values = stronger short-hop effect
- `1.0` means releasing jump early has no effect
- `0.0` means vertical rise is cut extremely sharply

### `vertical.apexHangTimeMs`
- Meaning: time to briefly suspend descent near the top of the jump
- Unit: ms
- Default: `0`
- Range: `0..200`
- Step: `1`

### `vertical.apexHangVelocityThreshold`
- Meaning: absolute upward/downward velocity threshold under which apex hang may trigger
- Unit: px/s
- Default: `20`
- Range: `1..80`
- Step: `1`

For v1 this can be hidden from the UI and kept as an advanced value if preferred, but it must exist in the model if apex hang exists.

---

## 4. Forgiveness parameters

### `forgiveness.coyoteTimeMs`
- Meaning: grace window after leaving ground where jump is still allowed
- Unit: ms
- Default: `90`
- Range: `0..250`
- Step: `1`

### `forgiveness.jumpBufferMs`
- Meaning: grace window before landing where a queued jump should trigger automatically on ground contact
- Unit: ms
- Default: `110`
- Range: `0..250`
- Step: `1`

---

## Runtime movement rules

These rules define how the live controller must behave.

## Horizontal behavior

### Grounded movement

When grounded:

1. Read horizontal input `inputX` in `{-1, 0, 1}`.
2. Compute `targetSpeed = inputX * maxRunSpeed`.
3. If `inputX === 0`, move current `velocityX` toward `0` using `groundDecel`.
4. If `inputX` has the same sign as `velocityX` or `velocityX === 0`, move current `velocityX` toward `targetSpeed` using `groundAccel`.
5. If `inputX` has the opposite sign from `velocityX`, move current `velocityX` toward `targetSpeed` using `turnAccel`.

### Airborne movement

When airborne:

1. Compute `targetSpeed = inputX * maxRunSpeed`.
2. Compute `effectiveAirAccel = airAccel * airControlPercent`.
3. If `inputX !== 0`, move current `velocityX` toward `targetSpeed` using `effectiveAirAccel`.
4. If `inputX === 0`, preserve current `velocityX` except for any engine-level drag that is explicitly disabled. For v1, prefer no hidden air drag.

### Velocity clamping

At the end of each update:

- Clamp `velocityX` to `[-maxRunSpeed, maxRunSpeed]`.

---

## Jump behavior

### Jump start conditions

A jump may begin when either of these is true:

- the avatar is grounded
- the avatar is airborne but still inside the active coyote window

On jump start:

1. Set `velocityY = -jumpSpeed`
2. Mark jump as active
3. Mark jump-start timestamp
4. Clear jump buffer
5. End coyote allowance for that jump
6. Reset apex-hang state for the new jump

### Jump hold behavior

While all of the following are true:

- jump button is currently held
- avatar is still rising (`velocityY < 0`)
- elapsed time since jump start is less than or equal to `jumpHoldTimeMs`

Use:

`effectiveRiseGravity = riseGravity * jumpHoldGravityMultiplier`

Otherwise use:

`effectiveRiseGravity = riseGravity`

### Early release / jump cut

When jump is released while the avatar is still rising:

1. Apply jump cut once per jump:
   - `velocityY = velocityY * jumpCutMultiplier`
2. Mark jump cut as consumed
3. Continue upward motion using normal rise gravity unless other rules override it

This produces a short-hop behavior.

### Apex hang behavior

Apex hang may trigger once per jump if:

- `apexHangTimeMs > 0`
- `abs(velocityY) <= apexHangVelocityThreshold`
- jump is no longer in the hold phase
- apex hang has not already been consumed for this jump

When triggered:

1. Freeze `velocityY = 0`
2. Hold that state for `apexHangTimeMs`
3. After the timer ends, begin falling under `fallGravity`
4. Mark apex hang as consumed

### Falling

When `velocityY >= 0` and not in apex hang:

- apply `fallGravity`
- clamp downward speed to `maxFallSpeed`

---

## Coyote time behavior

When the avatar leaves ground:

1. start coyote timer
2. permit jump during the next `coyoteTimeMs`
3. if jump occurs, consume it immediately
4. if grounded again without jumping, reset the coyote system normally

If `coyoteTimeMs = 0`, coyote time is effectively disabled.

---

## Jump buffer behavior

When jump is pressed but a jump cannot start immediately:

1. store buffered jump request with timestamp
2. keep it active for `jumpBufferMs`
3. if grounding occurs while the buffer is still active, trigger jump automatically on the first valid grounded frame
4. clear the buffer after successful use or expiry

If `jumpBufferMs = 0`, jump buffering is effectively disabled.

---

## Order of operations per frame

Recommended update order:

1. read input
2. update grounded state and contact transitions
3. update coyote timer
4. update / expire jump buffer
5. resolve jump start if valid
6. resolve horizontal movement
7. resolve vertical movement (hold, rise, cut, apex, fall)
8. clamp final velocities
9. write velocities to body
10. update derived live stats

This order should stay stable to reduce behavior drift.

---

## Derived metrics

The UI must show designer-facing movement metrics.

These should come from one of two sources:

- **Analytical metrics** when formulas are exact enough
- **Simulated metrics** when controller feel rules make formulas less trustworthy

## Analytical metrics

### 1. Theoretical time to apex

If hold, cut, and apex hang are ignored:

`timeToApexSec = jumpSpeed / riseGravity`

If the current implementation wants to reflect full-hold jump more accurately, it may instead use simulation. In the UI, prefer simulated values when available.

### 2. Theoretical max jump height

Ignoring hold, cut, apex hang, and collisions:

`maxJumpHeightPx = (jumpSpeed * jumpSpeed) / (2 * riseGravity)`

### 3. Theoretical fall time from apex

If descent starts from rest at apex height `h` with `fallGravity`:

`fallTimeSec = sqrt((2 * h) / fallGravity)`

### 4. Theoretical total airtime

`totalAirtimeSec = timeToApexSec + fallTimeSec`

These are useful as references but should not replace simulated results when the controller includes hold, cut, or apex hang.

---

## Simulated metrics

For all exported and user-facing v1 metrics, simulation is preferred.

Simulation environment:

- fixed step: `1 / 120` seconds
- flat ground
- no obstacles
- no slopes
- no moving platforms
- one floor plane only
- same controller rules as live runtime

### 1. `maxJumpHeightPx`
Definition:
- highest vertical displacement achieved from jump start under a **full-hold jump**

Procedure:
- start grounded at `x = 0, y = 0`
- press jump
- hold jump for full `jumpHoldTimeMs`
- do not provide horizontal input
- record minimum Y reached relative to start
- convert to positive height magnitude

### 2. `minJumpHeightPx`
Definition:
- highest vertical displacement achieved when jump is released immediately

Procedure:
- start grounded
- press jump
- release jump on the next simulation step
- record peak displacement

### 3. `timeToApexSec`
Definition:
- elapsed time from jump start to highest point during a full-hold jump

### 4. `totalAirtimeSec`
Definition:
- elapsed time from jump start until landing back on the same floor plane during a full-hold jump

### 5. `standingJumpDistancePx`
Definition:
- horizontal distance traveled from jump start to landing when starting from rest and immediately holding full move input toward the jump direction

Procedure:
- start grounded with `velocityX = 0`
- on frame 0, press jump and hold horizontal input = 1
- hold jump for full `jumpHoldTimeMs`
- keep horizontal input held until landing
- measure landing X displacement

### 6. `runningJumpDistancePx`
Definition:
- horizontal distance traveled from jump start to landing when entering the jump at steady max speed

Procedure:
- start grounded with `velocityX = maxRunSpeed`
- press jump while continuing to hold move input = 1
- full-hold jump
- measure landing X displacement

### 7. `timeToMaxSpeedSec`
Definition:
- time taken to reach `maxRunSpeed` from rest while grounded and holding full input

### 8. `brakingDistancePx`
Definition:
- distance needed to stop from `maxRunSpeed` on flat ground after releasing input

Procedure:
- start grounded with `velocityX = maxRunSpeed`
- release horizontal input
- simulate until `abs(velocityX) <= stopThreshold`
- recommended `stopThreshold = 1 px/s`

---

## UI display model

The UI should present both technical and designer-friendly values.

Recommended display groups:

### Horizontal feel
- max run speed
- time to max speed
- braking distance
- air control percentage

### Jump feel
- max jump height in tiles
- min jump height in tiles
- time to apex
- total airtime
- running jump distance in tiles
- standing jump distance in tiles

### Forgiveness
- coyote time
- jump buffer

### Body
- width / height in pixels

Where possible, show both:
- px and tiles
- ms and seconds

Example:
- `Jump height: 67 px (4.19 tiles)`

---

## Preset expectations

Presets must serialize the full `PhysicsProfile` object.

A preset is valid only if:

- it passes schema validation
- all numeric fields are finite
- all range-limited values are clamped or rejected consistently

Recommended built-in presets:

- Tight Retro
- Floaty Retro
- Heavy Action
- Forgiving Casual
- Fast Runner

Presets should differ meaningfully, not cosmetically.

---

## Export contract

At minimum, v1 export should include:

```json
{
  "version": 1,
  "name": "Tight Retro",
  "tileSizePx": 16,
  "body": {
    "widthPx": 12,
    "heightPx": 28,
    "offsetXPx": 0,
    "offsetYPx": 0
  },
  "horizontal": {
    "maxRunSpeed": 160,
    "groundAccel": 2200,
    "groundDecel": 2600,
    "turnAccel": 3400,
    "airAccel": 1200,
    "airControlPercent": 0.65
  },
  "vertical": {
    "jumpSpeed": 420,
    "riseGravity": 1600,
    "fallGravity": 2400,
    "maxFallSpeed": 700,
    "jumpHoldTimeMs": 120,
    "jumpHoldGravityMultiplier": 0.55,
    "jumpCutMultiplier": 0.45,
    "apexHangTimeMs": 0,
    "apexHangVelocityThreshold": 20
  },
  "forgiveness": {
    "coyoteTimeMs": 90,
    "jumpBufferMs": 110
  },
  "derivedMetrics": {
    "maxJumpHeightPx": 67.1,
    "maxJumpHeightTiles": 4.19,
    "minJumpHeightPx": 36.5,
    "timeToApexSec": 0.31,
    "totalAirtimeSec": 0.69,
    "standingJumpDistancePx": 81.2,
    "runningJumpDistancePx": 110.4,
    "brakingDistancePx": 39.6,
    "timeToMaxSpeedSec": 0.08
  }
}
```

For v1, `derivedMetrics` may be recomputed after import rather than treated as authoritative.

For the later reference-behavior export, the JSON may also include:

- a fixed-step `referenceBehavior` block
- standard scenarios such as standing jump, tap jump, running jump, and braking
- per-scenario trajectory samples
- a short matching checklist describing the assumptions required to reproduce the same behavior in another controller

Those reference scenarios should remain engine-agnostic and should be treated as verification guidance rather than live telemetry.

---

## Validation rules

At minimum, validate:

- `tileSizePx > 0`
- widths and heights > 0
- acceleration and gravity values >= 0
- `airControlPercent` in `[0, 1]`
- `jumpHoldGravityMultiplier` in `[0, 1]`
- `jumpCutMultiplier` in `[0, 1]`
- time values >= 0
- `maxFallSpeed >= 0`
- `jumpSpeed >= 0`

If a value is invalid:

- UI should clamp it where sensible
- imports should either clamp or reject consistently
- behavior should never silently become NaN or unstable

---

## Testing expectations

Tests should verify at least the following:

### Invariants
- increasing `jumpSpeed` increases max jump height
- increasing `riseGravity` reduces max jump height and time to apex
- increasing `fallGravity` reduces total airtime
- increasing `groundAccel` reduces time to max speed
- increasing `groundDecel` reduces braking distance
- increasing `airControlPercent` increases airborne steering authority
- increasing `coyoteTimeMs` extends valid late-jump window
- increasing `jumpBufferMs` extends valid pre-landing jump queue window
- decreasing `jumpCutMultiplier` lowers minimum jump height

### Stability
- no NaN velocities
- no infinite loops in simulation
- metrics remain finite
- import/export round-trips preserve the same config values

### Behavioral checks
- grounded jump starts immediately
- coyote jump works inside the valid window and fails outside it
- jump buffer triggers correctly on landing
- full-hold jump produces a higher peak than immediate-release jump
- apex hang, when enabled, measurably increases time near the top of the jump

---

## Defaults for first implementation

Use these defaults for initial build unless deliberately changed:

```json
{
  "version": 1,
  "name": "Default",
  "tileSizePx": 16,
  "body": {
    "widthPx": 12,
    "heightPx": 28,
    "offsetXPx": 0,
    "offsetYPx": 0
  },
  "horizontal": {
    "maxRunSpeed": 160,
    "groundAccel": 2200,
    "groundDecel": 2600,
    "turnAccel": 3400,
    "airAccel": 1200,
    "airControlPercent": 0.65
  },
  "vertical": {
    "jumpSpeed": 420,
    "riseGravity": 1600,
    "fallGravity": 2400,
    "maxFallSpeed": 700,
    "jumpHoldTimeMs": 120,
    "jumpHoldGravityMultiplier": 0.55,
    "jumpCutMultiplier": 0.45,
    "apexHangTimeMs": 0,
    "apexHangVelocityThreshold": 20
  },
  "forgiveness": {
    "coyoteTimeMs": 90,
    "jumpBufferMs": 110
  }
}
```

---

## Non-goals for v1

The following should not be invented by Codex unless a later stage explicitly requests them:

- realistic momentum simulation beyond the authored controller rules
- procedural terrain generation
- full level editor
- animation state machine complexity unrelated to movement testing
- enemy AI
- combat
- camera shake systems
- particle-heavy polish
- login, billing, entitlement, or cloud save features

---

## Implementation rule

Whenever Codex is unsure whether a value should be a slider, a hidden constant, or a derived metric:

- prefer derived metrics over extra sliders
- prefer a small, understandable slider set in v1
- prefer explicit data model fields over magic constants when they materially affect feel

The goal is a tool that is **clear, deterministic, and exportable**, not a bloated sandbox with dozens of overlapping controls.
