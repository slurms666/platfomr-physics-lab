# Stage 05 — Presets and local persistence

## Goal

Allow users to save, reload, compare, and manage tuning profiles locally without needing accounts or backend features.

This stage turns the tool from a one-session sandbox into something a creator can return to repeatedly.

---

## Scope

### In scope
- save preset locally
- load preset locally
- rename preset
- delete preset
- built-in starter presets
- duplicate preset locally

### Out of scope
- login
- cloud save
- billing
- premium gating
- team collaboration

---

## Required behavior

Users should be able to:

1. save the current `PhysicsProfile`
2. see a list of saved presets
3. load a preset back into the live lab
4. rename or delete a preset
5. start from built-in presets

---

## Functional requirements

1. Presets must serialize the full canonical config object.
2. Local persistence should survive a page refresh.
3. Loading a preset must immediately update the runtime and UI.
4. Built-in presets should represent genuinely different feels.

---

## Implementation notes

- Use localStorage for this stage.
- Keep the preset model simple.
- Keep built-in presets in code and user presets in localStorage.
- Sanitize stored profiles before applying them.
- Do not build backend persistence yet.
- Do not drift into export yet.

---

## Suggested built-in presets

- Tight Retro
- Floaty Retro
- Heavy Action
- Forgiving Casual
- Fast Runner

---

## Deliverables

- preset list UI
- save/load/delete/rename behavior
- duplicate behavior for saved presets
- built-in presets
- local persistence layer

---

## Acceptance criteria

This stage is complete only if:

- presets survive refresh
- loading a preset updates the active lab state correctly
- built-in presets are useful starting points
- users can now keep and revisit multiple controller feels without backend support

---

## Handoff expectation for next stage

After this stage, the tool is very usable for experimentation. The next stage adds takeaways that creators can carry into their own projects.
