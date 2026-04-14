# Product Specification — Platformer Physics Lab

## 1. Product Overview

**Working title:** Platformer Physics Lab  
**Product type:** Web-based design and testing tool for 2D side-scrolling platformer character movement  
**Primary purpose:** Allow game creators to tune platformer movement and game-feel variables in a live browser sandbox, test them instantly in a movement-focused example level, and export the resulting configuration in a reusable format.

This product is not a full game engine, level editor, or game creation suite. It is a focused **movement-feel tuning tool**.

The central value proposition is:

> Tune a side-scrolling character by feel, test it instantly, and take away a clean, reusable configuration.

---

## 2. Problem Statement

Designing satisfying platformer movement is tedious and slow when creators must repeatedly:

1. change values in code,
2. rebuild or rerun the game,
3. test movement manually,
4. repeat until it feels right.

This makes it difficult to explore movement feel quickly. It also discourages experimentation, especially for:

- beginner or solo developers,
- retro game hobbyists,
- designers who are not comfortable editing controller code,
- creators working on early prototypes,
- people trying to recreate or approximate a specific retro platformer feel.

The product solves this by providing:

- a live playable test environment,
- immediate feedback from sliders and numeric inputs,
- derived metrics that describe movement in human-meaningful terms,
- reusable exported presets.

---

## 3. Product Vision

Create the easiest way for an indie or hobbyist game creator to answer this question:

> “What should my platformer character feel like, and what settings produce that feel?”

The tool should enable quick experimentation without requiring the user to wire up a full game first.

The product should feel like a **movement lab**, not a generic website with sliders.

---

## 4. Target Users

### Primary users
- Indie game developers building 2D platformers
- Hobbyist developers and game-jam participants
- Retro-inspired platformer creators
- Developers prototyping movement before committing to an engine-specific controller
- Designers who want to tune feel without repeatedly editing code

### Secondary users
- ROM-hack / retro homebrew enthusiasts
- Students learning platformer design
- Technical artists or designers collaborating with programmers
- Tool-curious developers exploring physics and game-feel concepts

### Excluded users for v1
- Users seeking a full no-code game maker
- Users expecting complete engine integration out of the box
- Users requiring multiplayer, combat systems, enemy AI, or content pipelines

---

## 5. Product Goals

### Primary goals
1. Let users tune character movement live in the browser.
2. Let users test movement immediately in a purpose-built example level.
3. Present movement information in both raw values and human-readable metrics.
4. Allow users to save and reload presets locally.
5. Allow users to export a usable v1 configuration.

### Secondary goals
1. Help users compare movement styles quickly.
2. Make controller tuning approachable for non-programmers.
3. Create a foundation for later paid exports or engine-specific integration.

### Non-goals for v1
- Full commercial SaaS infrastructure
- Login, auth, subscriptions, or paywalls
- Multiplayer or collaborative editing
- Full level editing suite
- Complex combat systems
- Physics realism
- SNES/ROM export support
- AI-based code conversion as a core dependency

---

## 6. Core Product Principles

1. **Feel first**  
   The tool exists to support game-feel decisions, not to expose raw physics for its own sake.

2. **Instant feedback**  
   Users should see and feel the effect of changes immediately.

3. **Small, focused scope**  
   The v1 tool should do one job well: tune a playable 2D platformer controller.

4. **Useful outputs**  
   The output must be something the user can realistically take away and use.

5. **No unnecessary complexity**  
   Avoid bloated systems, premature abstraction, and engine-specific rabbit holes in v1.

---

## 7. Core User Stories

### Movement tuning
- As a user, I want to adjust movement settings live so I can feel the difference immediately.
- As a user, I want slider changes to affect the current character without a page reload.
- As a user, I want sensible ranges and defaults so I can explore safely.

### Testing
- As a user, I want a sample level that exposes movement strengths and weaknesses.
- As a user, I want to reset quickly if I miss a jump or get stuck.
- As a user, I want to test both standing and running jumps.

### Understanding
- As a user, I want derived metrics like jump height and airtime so I can reason about what I have built.
- As a user, I want values grouped logically so the UI makes sense.

### Presets
- As a user, I want starter presets so I am not beginning from a blank slate.
- As a user, I want to save my tuned presets locally.
- As a user, I want to reload or duplicate earlier presets.

### Export
- As a user, I want to export my configuration so I can implement it in my own game.
- As a user, I want a clean summary of the profile I created.

---

## 8. v1 Scope

The v1 product will include:

- One web app
- One live playable 2D platformer sandbox
- One movement test course / example level
- One controllable player character
- A physics/game-feel tuning sidebar
- A metrics panel
- Built-in presets
- Local preset saving/loading
- JSON export
- Human-readable summary export

The v1 product will **not** include:

- Accounts
- Cloud saves
- Billing or payment
- Team sharing
- Full engine-specific code generation
- Advanced movement mechanics beyond the agreed v1 set
- Custom asset import pipeline
- Custom level creation tools

---

## 9. Functional Requirements

### 9.1 Live playable sandbox
The tool must include a playable 2D side-scrolling scene embedded in the browser.

Required behaviour:
- User can move left and right
- User can jump
- Camera follows the player
- Player collides with the world reliably
- User can reset the player position instantly
- Scene should update immediately when settings change

### 9.2 Physics / feel controls
The user must be able to edit core movement values via sliders and numeric inputs.

#### Core movement controls
- Max run speed
- Ground acceleration
- Ground deceleration
- Turn acceleration
- Air acceleration
- Air control percentage

#### Core jump / fall controls
- Jump velocity / jump strength
- Rising gravity
- Falling gravity
- Max fall speed
- Jump cut multiplier / variable jump cutoff
- Jump hold effect / sustain effect

#### Core forgiveness / game-feel controls
- Coyote time
- Jump buffer
- Apex hang time

#### Collision / body controls
- Player collider width
- Player collider height
- Collider vertical offset

### 9.3 Presets
The system must support:
- built-in presets,
- local custom preset save,
- load preset,
- duplicate preset,
- rename preset,
- delete preset,
- reset current profile to defaults.

Built-in presets should include at minimum:
- Tight
- Floaty
- Heavy
- Forgiving
- Fast Runner

### 9.4 Derived metrics
The tool must display readable movement statistics derived from the current settings.

At minimum, display:
- Max jump height
- Time to apex
- Total airtime
- Standing jump horizontal distance
- Running jump horizontal distance
- Max run speed
- Time to full speed
- Braking distance

### 9.5 Example movement test course
The example level must be designed as a test environment, not a polished game level.

It should contain:
- Flat runway
- Small, medium, and long jump gaps
- Stair / step section
- High ledge requiring a full jump
- Tight ceiling / low-clearance section
- Fall/drop area
- Braking test space
- Area where air control is noticeable

### 9.6 Export
The user must be able to export their current profile.

Required export types for v1:
- JSON profile export
- Copy-to-clipboard JSON
- Human-readable summary export

The exported configuration must reflect the current live state accurately.

---

## 10. Proposed v1 Parameter Model

The product should use a single canonical shared data structure for the live character profile.

Example model:

```ts
export type PhysicsProfile = {
  profileName: string

  runSpeed: number
  groundAcceleration: number
  groundDeceleration: number
  turnAcceleration: number
  airAcceleration: number
  airControlPercent: number

  jumpVelocity: number
  riseGravity: number
  fallGravity: number
  maxFallSpeed: number
  jumpCutMultiplier: number
  jumpHoldTimeMs: number

  coyoteTimeMs: number
  jumpBufferMs: number
  apexHangTimeMs: number

  colliderWidth: number
  colliderHeight: number
  colliderOffsetY: number
}
```

This object should be the single source of truth for:
- the live controller,
- UI sliders/inputs,
- local save/load,
- derived metrics,
- export.

---

## 11. UX / UI Requirements

### 11.1 Layout
The v1 UI should use a three-panel desktop layout:

- **Left panel:** tuning controls
- **Centre panel:** live playable game scene
- **Right panel:** derived metrics, preset actions, export actions

On smaller screens, the layout may stack, but desktop is the priority for v1.

### 11.2 Slider design
Each tunable property should support:
- a slider,
- direct numeric input,
- visible current value,
- reset-to-default control.

Sliders should be grouped clearly by category:
- Movement
- Jump / Fall
- Feel / Forgiveness
- Collision

### 11.3 Playability and feedback
The user must always be able to:
- focus on the game canvas,
- move the character reliably,
- reset quickly,
- see obvious differences when values change.

### 11.4 Clarity
The interface should feel like a design tool, not a toy.

Requirements:
- Minimal clutter
- Clear grouping
- Sensible default ranges
- No unexplained raw terms where avoidable
- Human-readable labels and short helper text where needed

---

## 12. Technical Stack

### Front end / app shell
- Next.js
- TypeScript

### Live gameplay sandbox
- Phaser 3
- Arcade Physics

### Level authoring
- Tiled JSON map support is acceptable for the example level
- Hardcoded blockout is also acceptable initially if faster

### State / persistence
- React state or lightweight store for live settings
- LocalStorage for v1 user presets

### Styling
- Clean, minimal web UI
- Avoid overdesigned visual systems in v1
- Tailwind is acceptable if the implementation remains simple and readable

### Out of scope for v1 stack
- Auth systems
- Database
- Billing system
- Server-side entitlement logic

---

## 13. Architecture Requirements

The app should separate these concerns clearly:

### 13.1 UI layer
Responsible for:
- sliders,
- preset controls,
- export controls,
- metrics display.

### 13.2 Runtime layer
Responsible for:
- player movement,
- physics values,
- world collision,
- camera,
- respawn/reset.

### 13.3 Metrics layer
Responsible for:
- deriving human-readable statistics from the active profile,
- exposing those metrics to the UI,
- staying consistent with runtime behaviour.

### 13.4 Persistence layer
Responsible for:
- saving/loading local presets,
- import/export of profiles.

### 13.5 Source of truth
There must be a single shared `PhysicsProfile` model. Avoid duplicated state or hardcoded values drifting out of sync.

---

## 14. Controller Design Expectations

The character controller should feel intentionally authored, not purely driven by generic physics.

The controller is expected to support common platformer game-feel techniques, including:
- coyote time,
- jump buffering,
- variable jump height,
- faster falling than rising,
- optional apex hang.

These are important because platformer feel is not produced by raw gravity alone.

The runtime must prioritise stability and clarity over realism.

---

## 15. Example v1 Flow

1. User opens the lab.
2. A default preset is loaded.
3. User plays the example level.
4. User adjusts movement values.
5. Character feel updates live.
6. Metrics update to reflect changes.
7. User saves a preset locally.
8. User exports the profile.

This is the core loop. Everything in v1 should support this loop.

---

## 16. Out of Scope for v1

Do not implement any of the following in v1 unless explicitly approved later:

- User accounts
- Cloud storage
- Paywall / billing
- Stripe
- Supabase
- Multiplayer
- Full level editor
- Tile painting tools
- Asset upload system
- Animation editor
- Enemy systems
- Combat systems
- AI-assisted code conversion
- ROM hack / SNES export
- Engine-specific exporter packs beyond a generic summary or JSON
- Mobile-first optimisation
- Community features
- Preset marketplace

---

## 17. Success Criteria for v1

The v1 build is successful if:

1. A user can open the tool and immediately play the sample level.
2. Slider changes affect the controller live and reliably.
3. Differences in movement feel are obvious and meaningful.
4. The test course makes strengths and weaknesses of a profile easy to notice.
5. Users can save and reload presets locally.
6. Users can export a usable configuration.
7. The app feels coherent, stable, and focused.

---

## 18. Quality Bar

### Code quality
- Simple, readable structure
- Strong TypeScript types
- Minimal duplication
- No unnecessary abstraction
- Avoid large speculative systems

### Product quality
- Fast feedback loop
- Clear UI
- Stable controller
- No major collision bugs in the example level
- Export matches live config accurately

### Scope discipline
- Prioritise finishing a clean v1 over adding more mechanics
- Every added feature must support the core tuning workflow directly

---

## 19. Future Roadmap (Post-v1, not part of build target)

Potential future additions:
- Cloud save / accounts
- Compare mode between presets
- Advanced movement pack
  - wall jump
  - dash
  - slopes
  - ladders
- Visual jump trajectory overlay
- Ghost replay / profile comparison
- Engine-specific exports
  - Godot
  - Unity
  - GameMaker
- Shareable preset links
- Premium export packs
- Retro controller profile library
- Community preset gallery

These are future options, not current scope.

---

## 20. Build Priorities

The implementation order should prioritise:

1. Working playable skeleton
2. Shared movement profile model
3. Live tuning controls
4. Example movement test course
5. Derived metrics
6. Presets and local save/load
7. Export
8. Polish

This product must be built in small working stages. Each stage should end with a functioning app.

---

## 21. Final Summary

Platformer Physics Lab is a focused web tool for tuning the feel of a 2D side-scrolling platformer character.

It is not a full engine or game maker.

Its value is the combination of:
- live tuning,
- immediate playtesting,
- meaningful derived movement stats,
- reusable takeaways.

The v1 must stay tightly scoped and prioritise one strong loop:

> Adjust values → play instantly → understand the result → save/export the profile.
