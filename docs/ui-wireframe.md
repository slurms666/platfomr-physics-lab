# ui-wireframe.md

## Purpose

This document defines the UI structure, visual direction, layout hierarchy, and interaction priorities for the Platformer Physics Lab web app.

It is intended to keep implementation consistent during staged development.

This is not a visual design file for pixel-perfect handoff. It is an implementation-grade UI blueprint for Codex.

If UI decisions conflict with this document, this file should be treated as the source of truth unless intentionally updated.

---

## Design reference direction

The attached SaaS reference image should be treated as the **primary aesthetic inspiration** for the product.

Important: the product should **take inspiration from the style**, not copy branding, layout proportions, or content literally.

### Key qualities to borrow from the reference

- very soft, premium, near-white card surfaces
- pale blue-grey page background
- oversized rounded containers
- minimal top navigation
- clean modern typography with a large headline
- lots of empty space
- soft shadows and subtle depth
- floating information cards around a central focal area
- low-noise, calm SaaS presentation
- light, polished, slightly futuristic feel

### Qualities to avoid

- dark, gamer-heavy UI
- dense dashboard clutter
- sharp corners
- loud gradients everywhere
- heavy outlines
- neon cyberpunk styling
- excessive iconography
- tiny controls packed tightly together

The result should feel like a modern premium SaaS interface that happens to contain a playable platformer lab.

---

## Product UI goals

The UI must do four jobs well:

1. make the product look trustworthy and premium
2. let users understand the product quickly from the landing page
3. make the live tuning lab easy to use without overwhelming the user
4. keep the playable sandbox visually central

The product should feel like a **design lab**, not like a raw game debug tool.

---

## Page inventory

v1 should include these pages or route-level views:

1. **Landing page** (`/`)
2. **Lab page** (`/lab`)
3. **Optional lightweight pricing/info page** (`/pricing`) — placeholder acceptable in v1
4. **Optional lightweight about/help page** (`/about`) — placeholder acceptable in v1

For the no-login version, most user value lives on `/lab`.

---

## Visual system

### 1. Overall tone

The UI should feel:

- clean
- spacious
- calm
- premium
- slightly playful but not childish
- modern SaaS first, retro game second

### 2. Color direction

Use a restrained palette.

#### Base page colors
- page background: pale blue-grey or misty blue
- primary surface: near-white
- secondary surface: soft cool grey-white
- border color: extremely subtle grey-blue
- text primary: deep desaturated navy/charcoal
- text secondary: muted blue-grey

#### Accent colors
Accent color should be used sparingly.

Suggested role:
- interactive highlights
- active slider fill
- preset chips
- key buttons
- graph highlights
- selected tab states

Recommended accent direction:
- muted steel blue, slate blue, or cool teal-blue

Avoid overly saturated gaming colors.

### 3. Shadow and depth

Use soft, layered shadows.

Surfaces should feel elevated without looking heavy.

Typical qualities:
- large blur radius
- low opacity
- subtle inner glow or highlight acceptable
- avoid dark drop shadows

### 4. Radius

Everything should be rounded.

Suggested scale:
- page shell cards: 32px+
- major panels: 24px–32px
- buttons: pill or 18px–999px
- inputs/sliders/cards: 16px–24px

### 5. Typography

Typography should be simple and strong.

Suggested behavior:
- large bold hero headline on landing page
- restrained nav text
- readable but compact panel headings
- numeric metrics should be prominent
- avoid decorative retro fonts

Tone should communicate a tool for creators, not a retro fan site.

---

## Responsive strategy

The design should be desktop-first.

v1 priority breakpoints:

- **desktop / laptop**: primary target
- **tablet**: acceptable adaptation
- **mobile**: not fully optimized in v1, but should not break completely

The lab page should prioritize comfortable use on a desktop display.

---

## Layout system

### Global page shell

Most pages should use a centered max-width shell.

Suggested structure:

- full-page pale background
- centered main content region
- large rounded main surface card or layered card system
- ample outer margins

Suggested max width:
- `1200px` to `1400px`

Suggested horizontal padding:
- `24px` mobile
- `32px` tablet
- `40px` or `48px` desktop

---

## Landing page wireframe

The landing page should borrow most heavily from the reference image.

### Landing page goals

1. immediately communicate what the tool is
2. show that the product is polished and interactive
3. direct the user to the lab quickly
4. preview the value of the sandbox, metrics, and presets

### Landing page structure

```text
┌─────────────────────────────────────────────────────────────┐
│ Top navigation                                              │
│ Logo | About | Features | Docs | Pricing | Open Lab button │
├─────────────────────────────────────────────────────────────┤
│ Hero section                                                │
│ Large headline                                              │
│ Supporting paragraph                                        │
│ Primary CTA | Secondary CTA                                 │
│ Soft decorative indicators / tiny stat pills                │
├─────────────────────────────────────────────────────────────┤
│ Floating feature cards around central visual                │
│ [Preset card]   [Live sandbox preview]   [Metrics card]     │
├─────────────────────────────────────────────────────────────┤
│ Feature grid                                                │
│ Tune live | Test in level | Save presets | Export settings  │
├─────────────────────────────────────────────────────────────┤
│ Optional section: example metrics / movement profile        │
├─────────────────────────────────────────────────────────────┤
│ Footer                                                      │
└─────────────────────────────────────────────────────────────┘
```

### 1. Top navigation

Keep it minimal.

#### Left
- product logo / wordmark

#### Center or right
- About
- Features
- Docs
- Pricing (can be placeholder)

#### Primary CTA
- `Open Lab`

The nav should sit inside a subtle rounded content shell, not directly on the raw page background.

### 2. Hero section

This section should visually echo the reference image.

#### Headline direction
Large, direct, low-hype.

Examples of structure, not final copy:
- Tune. Test. Export.
- Shape your platformer feel.
- Design movement by feel.

#### Supporting text
Short paragraph explaining:
- tune platformer physics in real time
- test movement instantly in-browser
- save and export clean settings

#### CTAs
Primary:
- `Open the Lab`

Secondary:
- `See Example Presets`

### 3. Hero visual arrangement

Use a **three-card composition**, inspired by the reference image.

#### Left floating card
Preset / profile card:
- preset name
- 2–3 key metrics
- small sparkline or mini graph

#### Center main card
Main product preview:
- a stylized frame representing the sandbox
- simple mock platform layout
- player marker or jump arc preview
- CTA button or label like `Start Tuning`

#### Right floating card
Metrics / export card:
- jump height
- airtime
- run speed
- a simplified export chip or summary card

These cards should appear to float over the hero area with soft shadows.

### 4. Feature grid

Below the hero, add 4 short feature cards.

Suggested cards:
- Live tuning
- Test course
- Derived metrics
- Exportable presets

Each card should be short, airy, and consistent with the overall rounded system.

---

## Lab page wireframe

This is the core product UI.

### Lab page goals

1. keep the playable sandbox central
2. make tuning controls easy to scan
3. make metrics visible without overwhelming the screen
4. keep the whole experience feeling polished, not debug-like

### High-level layout

Use a three-column layout on desktop.

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Top bar: Logo | Page title | Preset picker | Reset | Export                 │
├──────────────────────────────────────────────────────────────────────────────┤
│ Left controls         │ Center sandbox                     │ Right insights │
│                       │                                    │                │
│ Movement sliders      │ Large playable game card           │ Metrics card   │
│ Jump sliders          │                                    │                │
│ Forgiveness sliders   │ Camera follows player              │ Preset card    │
│ Body/collision        │ Example course                     │ Export summary │
│                       │                                    │                │
├──────────────────────────────────────────────────────────────────────────────┤
│ Bottom optional strip: presets / comparison / tips                          │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Recommended desktop proportions

- left panel: `300px` to `360px`
- center panel: flexible, largest column
- right panel: `280px` to `340px`

Suggested center priority:
- the sandbox should visually dominate the page

### Lab page shell behavior

The page should not feel like a plain dashboard.

Use:
- one large rounded main shell
- nested rounded cards for each panel
- consistent spacing between columns
- enough padding that controls are easy to use

---

## Lab page regions in detail

### 1. Top bar

A slim but polished top bar inside the page shell.

#### Left side
- product logo or compact wordmark
- small page label: `Physics Lab`

#### Center
- preset selector dropdown or chip list

#### Right side
- reset run button
- save preset button
- export button

Optional small status text:
- `Local-only v1`
- `Preset autosaved locally`

The top bar should feel quiet and premium, not busy.

---

### 2. Left controls panel

This panel contains all tuning controls.

It should be scrollable if needed, but visually calm.

#### Internal structure

Use grouped accordion sections or grouped cards.

Recommended groups:

1. **Movement**
   - max run speed
   - ground acceleration
   - ground deceleration
   - turn acceleration
   - air acceleration
   - air control percent

2. **Jump**
   - jump speed
   - rise gravity
   - fall gravity
   - max fall speed
   - jump hold time
   - jump hold gravity multiplier
   - jump cut multiplier
   - apex hang time
   - apex hang threshold

3. **Forgiveness**
   - coyote time
   - jump buffer

4. **Body**
   - width
   - height
   - offset X
   - offset Y

#### Control style

Each control row should include:
- label
- short hint or unit
- slider
- numeric input
- optional reset icon per row

Sliders should be clean and modern, not HTML-default ugly.

#### Group card style

Each group should sit inside a softly tinted nested card with:
- group title
- tiny explanatory line
- controls beneath

#### UX rules

- keep labels plain English first
- show units clearly
- avoid exposing implementation jargon where unnecessary
- allow direct numeric input for precise adjustment

---

### 3. Center sandbox panel

This is the visual focal point of the product.

#### Main game card

The sandbox should sit inside the largest rounded card on the page.

This card should include:
- header strip
- playable canvas area
- small footer or overlay actions

#### Header strip content
- current preset name
- current test course name
- maybe a small mode chip like `Live preview`

#### Play area
The canvas should be wide enough to make movement feel readable.

Recommended aspect direction:
- landscape orientation
- around 16:9 or slightly taller

The canvas itself may be dark or muted inside the bright SaaS shell, but the surrounding chrome should remain soft and bright.

#### Canvas framing
Use a clean frame around the canvas:
- inner border or subtle inset
- rounded corners
- maybe a faint gradient or glass-like shell around the play area

#### Bottom control strip
Below the canvas or overlaid subtly:
- restart level
- respawn player
- pause/resume maybe later
- toggle overlays

Avoid cluttering the canvas with too many buttons.

---

### 4. Right insights panel

This panel makes the tool feel useful rather than toy-like.

Recommended sections:

#### A. Metrics card
Prominent numeric outputs:
- jump height
- time to apex
- total airtime
- standing jump distance
- running jump distance
- 0-to-max-speed time
- braking distance

These should be displayed as readable metric tiles, not a raw JSON dump.

#### B. Trajectory / graph card
Could show:
- jump arc mini-graph
- velocity curve later
- current speed indicator

#### C. Preset summary card
Small human-readable summary such as:
- `Heavy, fast, forgiving`
- `4.1 tile jump`
- `0.34s to apex`
- `Strong air control`

#### D. Export preview card
For v1 this can show:
- preset JSON preview chip
- copy button
- short export summary

These stacked cards should resemble the floating side cards from the landing page reference.

---

## Suggested visual hierarchy on the lab page

From strongest to weakest visual emphasis:

1. central sandbox card
2. major headline / page label / preset identity
3. metrics card
4. slider group headings
5. secondary buttons and helper text

The slider panel should not overpower the sandbox.

---

## Card inventory

The interface should be built from a small, repeatable set of card types.

### 1. Shell card
Used for major page containers.
- large radius
- generous padding
- soft shadow

### 2. Panel card
Used for left/center/right major columns.
- medium-large radius
- consistent internal spacing

### 3. Group card
Used inside control panels.
- slightly tinted background
- modest shadow or border
- compact but breathable

### 4. Metric tile
Used for stat display.
- small radius
- bold primary number
- muted label

### 5. Action chip / pill button
Used for presets, mode tags, small toggles.
- pill shape
- restrained contrast

---

## Component-level wireframe notes

### Preset picker
Should support:
- dropdown or pill-style selector
- built-in presets visible first
- current preset name clearly visible

### Slider row
Each row should have this structure:

```text
Label                          Value input
Hint / unit
[------slider track------●-----]
```

Optional per-row reset action on the far right.

### Metric tile
Each tile should have:

```text
Jump height
4.2 tiles
```

or

```text
Airtime
0.66s
```

### Export card
For v1:
- short explanatory text
- `Copy JSON`
- `Download preset`
- summary of what export contains

---

## Interaction patterns

### Immediate update
Changes to sliders should feel immediate.

UI rule:
- slider movement updates visible values instantly
- runtime effect should feel real-time or near-real-time

### Safety / clarity
For large changes:
- values should clamp to valid ranges
- numeric inputs should not silently break the controller
- group reset and global reset should be available

### Preset handling
- changing a preset should feel lightweight
- unsaved changes can be indicated later, but not required for first pass

---

## Suggested page copy tone

The copy should be:
- direct
- short
- tool-like
- low-hype
- creator-focused

Avoid:
- exaggerated startup language
- gaming slang
- overlong explanations inside the UI

Examples of acceptable tone:
- Tune movement live
- Test jump feel instantly
- Save preset locally
- Export clean settings

---

## Motion and animation guidance

Animation should be minimal and soft.

Allowed:
- subtle card hover rise
- gentle fade/slide on panel appearance
- smooth number transitions
- soft button hover states

Avoid:
- flashy motion
- bouncy excessive transitions
- noisy dashboard animations

The product should feel calm and precise.

---

## Accessibility and usability notes

Even though v1 is design-first, basic usability rules should be respected.

### Required
- sufficient text contrast
- visible focus states
- buttons large enough to click comfortably
- labels readable at a glance
- not relying on color alone for state

### Recommended
- keyboard access for basic controls
- reduced-motion friendliness later

---

## Wireframe summary by page

### Landing page summary

```text
Outer page background: pale blue-grey
Centered large rounded shell
  ├─ minimal nav
  ├─ hero with large headline and CTA
  ├─ 3-card floating product preview composition
  ├─ short features row
  └─ footer
```

### Lab page summary

```text
Outer page background: pale blue-grey
Centered large rounded shell
  ├─ slim top bar with preset + actions
  ├─ left controls panel
  ├─ center playable sandbox panel
  ├─ right metrics / preset / export panel
  └─ optional bottom strip for presets or comparison later
```

---

## Implementation priorities

### Highest priority
1. strong overall shell and spacing
2. clear left / center / right lab layout
3. polished slider groups
4. central sandbox card that feels premium
5. readable metrics cards

### Medium priority
1. floating hero cards on landing page
2. tiny graphs / sparklines
3. more advanced panel micro-interactions

### Lower priority
1. decorative background shapes
2. elaborate icon systems
3. fine animation polish

---

## Explicit v1 constraints

For v1, the UI should **not** include:

- dark gamer HUD styling
- large side navigation
- deeply nested menus
- account/profile/billing surfaces
- feature bloat in the main lab page
- too many visible advanced options at once

The experience should remain focused on:

- tuning
- testing
- understanding
- exporting

---

## Practical build suggestion

For implementation, build the UI in this order:

1. base page shell
2. lab page three-column layout
3. center sandbox card
4. left slider groups
5. right metrics cards
6. top bar actions
7. landing page hero and floating cards
8. polish pass

This order matches product value and reduces wasted UI work early.

---

## Final design intent

The final UI should feel like:

- a calm premium SaaS dashboard
- wrapped around a focused game-feel laboratory
- modern and polished
- minimal but not sterile
- playful enough to suit platformer design work
- simple enough that creators can get straight into experimentation

The user should feel:

> “This looks clean, serious, and easy to use. I want to start moving sliders and testing jumps immediately.”
