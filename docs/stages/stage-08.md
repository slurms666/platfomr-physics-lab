# Stage 08 - Export v2 reference behavior

## Goal

Extend export so developers can verify behavior in their own game, not just copy raw tuning values.

This stage is about exporting a behavior contract alongside the existing profile and derived metrics.

---

## Scope

### In scope
- extend JSON export with a `referenceBehavior` block
- keep the current `PhysicsProfile` export
- keep the current derived metrics export
- add standard reference scenarios for core movement checks
- include trajectory samples generated from the existing fixed-step simulation
- add a short matching checklist to the human-readable summary
- keep export generic and engine-agnostic
- keep the implementation local-only

### Out of scope
- engine-specific exporters
- import systems
- telemetry upload or compare tooling
- AI conversion
- backend export services
- auth
- billing or paywall features

---

## Priority improvements

1. **Trust**
   - export expected behavior, not just raw settings
   - keep estimates and assumptions explicit
   - avoid numbers that look authoritative without context

2. **Verification**
   - make it practical for another developer to compare their controller against the lab
   - provide standard scenarios with fixed assumptions
   - provide trajectory samples, not just final summary values

3. **Stability**
   - reuse the existing simulation approach where sensible
   - do not change gameplay behavior in this stage
   - do not rewrite the controller to support export v2

4. **Portability**
   - stay engine-agnostic
   - keep the JSON schema serializable and easy to consume
   - keep the human-readable summary useful as a handoff note

---

## Functional requirements

1. JSON export must still include the active `PhysicsProfile`.
2. JSON export must still include the current derived metrics set.
3. JSON export must now include a `referenceBehavior` block.
4. `referenceBehavior` must include these required scenarios:
   - `standingFullHoldJump`
   - `tapJump`
   - `runningFullHoldJump`
   - `brakeFromFullRunSpeed`
5. Each scenario must include:
   - `id`
   - `description`
   - `assumptions`
   - `outcome`
   - `samples`
6. Each sample must include:
   - `timeSec`
   - `xPx`
   - `heightPx`
   - `velocityXPxPerSec`
   - `velocityYPxPerSec`
7. The human-readable summary must include a short matching checklist.
8. Export actions must remain easy to copy and download.

---

## Reference scenario definitions

### 1. `standingFullHoldJump`
- Start grounded at rest
- Press jump and hold it for the full jump-hold window
- No horizontal input
- Measure peak, airtime, and trajectory

### 2. `tapJump`
- Start grounded at rest
- Press jump
- Release jump on the next simulation step
- Measure reduced peak, airtime, and trajectory

### 3. `runningFullHoldJump`
- Start grounded at steady `maxRunSpeed`
- Hold horizontal input toward the jump direction
- Press jump and hold it for the full jump-hold window
- Measure peak, airtime, landing distance, and trajectory

### 4. `brakeFromFullRunSpeed`
- Start grounded at steady `maxRunSpeed`
- Release horizontal input
- Measure stop distance, stop time, and velocity curve

All scenarios should use the same fixed-step simulation rules already used by the repo for derived metrics unless a small, justified refactor is needed to expose that data cleanly.

---

## Export schema direction

It is acceptable to move the export payload from `exportVersion: 1` to `exportVersion: 2`.

Suggested shape:

```ts
type ReferenceBehaviorSample = {
  timeSec: number
  xPx: number
  heightPx: number
  velocityXPxPerSec: number
  velocityYPxPerSec: number
}

type ReferenceBehaviorScenario = {
  id: string
  description: string
  assumptions: string[]
  outcome: {
    durationSec?: number
    timeToApexSec?: number
    totalAirtimeSec?: number
    maxHeightPx?: number
    maxHeightTiles?: number
    landingDistancePx?: number
    landingDistanceTiles?: number
    brakingDistancePx?: number
    brakingDistanceTiles?: number
  }
  samples: ReferenceBehaviorSample[]
}

type ReferenceBehaviorBlock = {
  fixedStepSec: number
  scenarios: ReferenceBehaviorScenario[]
  matchingChecklist: string[]
}
```

The final schema does not need to match this exactly, but it should remain:
- stable
- serializable
- explicit about assumptions
- easy to consume outside the lab

---

## Matching checklist

The human-readable summary should include a concise implementation checklist derived from `docs/physics-model.md`.

Recommended checklist items:
- no hidden air drag
- same jump cut rule
- same coyote time and jump buffer windows
- same update order
- same rise and fall gravity split
- same grounded braking assumptions
- same jump hold and apex behavior where used

This checklist should help a developer understand why identical raw values may still behave differently in another controller.

---

## Implementation notes

- Prefer reusing the current fixed-step simulation layer instead of building a separate export-only simulator.
- If a small refactor is needed to avoid duplicated simulation logic, keep it tightly scoped and directly tied to export correctness.
- Do not change runtime movement behavior in this stage.
- Do not add compare tooling yet.
- Do not add engine-specific exporters yet.
- If a value is estimated rather than live-observed, label it honestly in code and summary output.

---

## Deliverables

- JSON export with `referenceBehavior`
- required standard scenarios
- per-scenario trajectory samples
- human-readable summary with matching checklist
- documentation pass for the new export contract

---

## Acceptance criteria

This stage is complete only if:

- the app still runs cleanly
- `/lab` still includes a usable export panel
- JSON export includes the active `PhysicsProfile`
- JSON export includes the current derived metrics
- JSON export includes `referenceBehavior`
- `referenceBehavior` includes all required scenarios
- each required scenario includes the required sample fields
- the human-readable summary includes a concise matching checklist
- export remains easy to copy and download
- existing Stage 07 functionality still works
- no gameplay behavior was changed just to make export look nicer
- no engine-specific export or import systems were introduced

---

## Final result expected after Stage 08

At the end of this stage, the export should help another developer answer:

> "Do the settings in my own controller produce the same behavior as the lab?"

The lab should still remain engine-agnostic, local-first, and focused on movement tuning rather than import or compare tooling.
