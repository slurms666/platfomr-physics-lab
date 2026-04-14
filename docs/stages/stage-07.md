# Stage 07 - UX polish, cleanup, and demo readiness

## Goal

Turn the working local-first v1 into a clean, coherent, demo-ready tool.

This stage is about clarity and consistency, not new systems.

---

## Scope

### In scope
- UI cleanup across the `/lab` experience
- slider usability improvements
- labels, helper text, and sensible defaults
- reset-per-group actions where they improve clarity
- visual consistency across controls, metrics, presets, export, and preview
- small quality-of-life improvements
- documentation cleanup

### Out of scope
- login
- paywall
- cloud save
- large new mechanics systems
- advanced export packs

---

## Priority improvements

1. **Usability**
   - better slider labeling
   - grouped sections
   - readable spacing
   - clear reset actions

2. **Clarity**
   - explain technical settings briefly where needed
   - make metrics easier to scan
   - surface the active preset clearly
   - keep the movement preview readable without blocking the play area

3. **Consistency**
   - stable layout
   - coherent visual styling
   - predictable control behavior
   - consistent action wording and status feedback

4. **Documentation**
   - ensure docs match final v1 implementation
   - clean up stale comments or misleading naming

---

## Functional requirements

1. The app must still feel fast and lightweight.
2. The UI should now feel intentional rather than purely developer-facing.
3. No major refactor should destabilize the runtime.
4. Final docs should be accurate enough to support future paid/auth stages later.
5. The movement preview should live in its own panel below the course, not on top of the playable canvas.

---

## Implementation notes

- Do not chase perfection.
- Avoid aesthetic rabbit holes.
- Keep the focus on making the tool easy to understand and pleasant to use.
- Resist adding major new systems disguised as polish.

---

## Deliverables

- cleaner UI pass
- improved labels and controls
- minor quality-of-life improvements
- standalone movement preview panel below the course
- compact top bar with navigation above the right column and reset below the course
- subtle course backdrop polish such as a lighter top fade and a faint design-grid background
- more consistent preset and export feedback
- documentation pass

---

## Acceptance criteria

This stage is complete only if:

- the v1 tool feels coherent and demoable
- the feature set remains focused
- the playable course is no longer visually blocked by the movement preview
- the default first-load state is understandable
- preset, export, and reset interactions read consistently
- docs reflect the actual build
- the app is ready for real user testing without login/paywall features

---

## Final result expected after Stage 07

At the end of this stage, the project should be a functional local-first web tool that allows a creator to:

- adjust core platformer movement feel live
- test it in a purpose-built course
- read useful metrics
- save and reload presets locally
- export the chosen configuration

That is the correct stopping point for v1 before adding any account, paywall, or SaaS features.
