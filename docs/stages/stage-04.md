# Stage 04 — Derived metrics and movement overlays

## Goal

Add trustworthy, designer-friendly feedback on top of the live sandbox.

This stage converts raw slider changes into useful measurements such as jump height, airtime, and jump distance so users are not forced to rely only on intuition.

---

## Scope

### In scope
- derived movement metrics
- display panels for key measurements
- optional overlays such as jump arc or reach guides
- helper calculations or simulation utilities aligned with `physics-model.md`

### Out of scope
- preset persistence
- export system
- cloud save
- billing
- social/sharing features

---

## Required metrics

At minimum, surface these metrics:

- max jump height
- time to apex
- total airtime
- standing jump distance
- running jump distance
- braking distance
- current horizontal speed

Show values in friendly units where appropriate:

- px and tiles
- ms and seconds

---

## Optional overlays

If implementation remains clean, add one or more of:

- jump arc preview
- landing marker
- velocity readout
- ruler markers using tile units

These should help interpretation, not create clutter.

---

## Functional requirements

1. Metrics must update when the profile changes.
2. Metrics must reflect the actual controller model closely enough to be trusted.
3. The UI must remain readable.
4. The sandbox must still be fully playable.

---

## Implementation notes

- Prefer simulation-driven metrics where closed-form formulas are not reliable enough.
- Live speed readout may come from the running Phaser scene when that is more honest than a profile-only estimate.
- Keep metric code separate from the runtime controller where practical.
- Align calculations with `physics-model.md` exactly.
- Do not add graph-heavy complexity unless the result is genuinely useful.

---

## Deliverables

- derived metric calculation layer
- metric display UI
- optional visual overlays

---

## Acceptance criteria

This stage is complete only if:

- changing sliders updates visible metrics
- metrics are plausible and consistent with gameplay
- the UI remains usable
- the app now supports both feel-based and measurement-based tuning

---

## Handoff expectation for next stage

After this stage, the tool is already valuable. The next stage makes it sticky by allowing users to save and reload profiles locally.
