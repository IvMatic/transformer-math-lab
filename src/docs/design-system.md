# Design system

## Production-consistent Transformer — Task 06.3

The approved production Explore and Math workspaces govern Transformer presentation.
Task 06.3 supersedes the earlier independent 720px/28px/17px scientific styling below.
Reuse **the actual** `vector-math-textbook`, `math-book-introduction`, `math-equation`,
`math-interactive-figure`, `math-figure-actions` and `math-depth` classes from
`VectorMathWorkspace.css`. The reading column is `--reading-width` (640px), body type
inherits the production 16px/1.625, and headings use Math's 24px/32px semibold style.
Section spacing, captions, native disclosures and action styling are the same rules,
not approximations. The Transformer container mirrors Math's existing gutters/header.
Native choice buttons are `ExploreChoiceTile`, preserving its surfaces, radius, 44px
minimum targets, blue inset selection and focus states. Local CSS covers only scientific
tables, bars, heatmap/legend and indexed input. Explore/Math styles are not modified.

Use blue for principal notation, component bars and selected component values. The former
pink appearance was the violet-positive token applied broadly to mathematical text and
figures, not a new magenta interface token. Violet/slate now distinguish positive/negative
**heatmap cells and legend swatches only**; zero remains neutral and outlined. The full
six-color palette is preserved. Numeric signs, baseline direction, underlining, indices
and exact readouts supplement color. No mathematical color decorates unrelated controls.

One token selector and one selected-token heatmap replace duplicate row selectors.
Six-dimensional component buttons also inspect six-dimensional heatmap cells; an indexed
field is shown for larger vectors where it is necessary. Three concise linked subsections
share one synthetic-data notice and one disclosure each for Maths, Science and Data.
Visual/browser, contrast, forced-colors and assistive-technology review remain pending.

## Transformer scientific presentation — Task 06.2

Historical first implementation: Task 06.3 above supersedes its presentation choices.

The scientific interior follows Lovable `f1d1664e83295679819721be1f615f971993bd4d`,
especially `TransformerLab.tsx` and `Study.tsx`; the interface outside it and the
owner-approved Explore/Math screens are unchanged. Implementation awaits owner visual
and physical-browser acceptance. Older empty-workspace statements below are history.

Use the existing light theme: a maximum 720px reading column plus responsive gutters,
28px semibold scientific questions, 17px/1.7 desktop prose (16px on small screens),
360px mathematical figures and restrained hairline section separation. Native disclosure
rows provide The Maths, The Science and About the Data. Token and dimension tiles use
44px minimum targets, mono labels, existing card surfaces and blue inset selection.
Native focus indicators remain visible. There is no global harmonization or dark mode.

The approved six-color mathematical palette is reused without new tokens: signed data
uses `--math-violet` positive, `--math-slate` negative and neutral outlined zero. Signed
numbers, index labels, underlining and explicit sign text prevent color-only inspection.
Every heatmap cell uses opacity `0.15 + 0.85 × |value|` for nonzero values in [−1,1];
zero is unfilled. The seven numerical legend samples use the identical scale. Low-opacity
cells are visual summaries; exact numerical inspection remains available for every cell.
Forced-colors rules preserve selected/zero outlines and numerical alternatives, without
claiming verified contrast or intensity differentiation in that environment.

At 768 dimensions, each token wraps into 24 rows of 32 cells rather than compressing
768 cells into one strip. Native indexed controls supplement small pointer targets.
The six-dimensional table and equations allow local horizontal scrolling where needed;
the scientific page allows natural vertical scrolling. Actual responsive/zoom rendering,
graphical/text contrast, forced colors, VoiceOver and physical-device input remain pending.

## Math presentation — Task 05

Math now uses Lovable Study's continuous 640px reading column, 24px/32px semibold
section headings, 16px body at 1.625 line-height, restrained separating rules and native
expandable depth. Figure captions/control explanations use 14px text. All prose shares
the main column; equations and the two 360px maximum figures are centered. Equations may
scroll horizontally without widening the page; the textbook scrolls naturally vertically.
Visible Replay/Reset controls use the existing flat button style and 44px minimum heights.

No interface or mathematical tokens change. Blue arrows, orange endpoints, teal horizontal
and violet vertical components preserve Explore continuity; magenta identifies reversal
notation, with explicit signs/text as well. Focused mathematical handles have a local dashed
neutral stroke and forced-colors equivalent; only their hit areas suppress touch scrolling.
Keyboard handles supplement dragging. Per owner direction, coordinate-entry panels and extra
example presets are removed; each figure exposes Reset beside Replay. Half-unit manipulation does not limit
the definition of a real vector. Math awaits native responsive/zoom/focus, graphical/text
contrast, forced-colors and assistive-technology review. Transformer is implemented for review above.
Earlier pending-Math statements below describe prior checkpoints.

## Current direction — Lovable interface and v2.2 mathematics

The [December 15 consolidated handover v2.2](lesson-01-handover-v2.2.md) is the
current curriculum reference. The original Lovable revision
`56279b4885ca392578db5875b97988efc2115a1e` remains authoritative for interface typography,
backgrounds, navigation, controls and feedback. The extended mathematical palette came
from a later Lovable design-system preview; the owner-approved written OKLCH values,
now preserved in v2.2 §7, are authoritative. The four added colors are intentionally
absent from that older local Lovable revision. Do not modify the reference repository.

| Mathematical color | Shared token | Exact OKLCH | v2.2 role |
| --- | --- | --- | --- |
| Blue | `--math-vector` → `--color-learner` | `oklch(0.55 0.21 262)` | Learner/principal vector |
| Orange | `--math-horizontal` → `--color-target` | `oklch(0.55 0.19 55)` | Target/second vector; historical alias name |
| Teal | `--math-teal` | `oklch(0.52 0.10 190)` | Horizontal components |
| Violet | `--math-violet` | `oklch(0.52 0.19 300)` | Vertical components, results, positive data |
| Magenta | `--math-magenta` | `oklch(0.55 0.21 340)` | Explicitly reversed vectors |
| Slate | `--math-slate` | `oklch(0.50 0.03 257)` | Supporting/translated objects, negative data |

Blue/orange definitions are reused, not duplicated. Legacy laboratory aliases remain
unchanged to protect retained components. V2.2 scientific signed data uses violet
positive / slate negative / neutral zero, superseding the blue-orange convention in
the historical references. Green/red remain evaluation colors; a negative component
is not an incorrect answer. Color is supplemented by signs, labels, line styles and
accessible descriptions. No dark mode or interface theme change is authorized.

Task 04.1 applies blue learner points/arrows, orange targets, teal horizontal guides,
violet vertical guides and slate initial-position/origin references in Steps 2–3.
Ordered-pair slots reuse numerical tile styling; fixed zeros are static labelled
values, not disabled answer buttons. The selector has seven native choices −3…3,
minimum 44px targets, responsive wrapping and existing keyboard focus. The plane keeps
the 456² viewBox and current CSS maximum; its fixed mathematical domain [−8,8]² uses
scale 25.5 equally on both axes. Labels remain adaptive, and natural scrolling remains
available. No interface spacing, typography or palette redesign is included.

Task 04.3 Step 4 uses blue displacement, orange destination and teal/violet component
guides. The owner’s simplified Step 8 uses the same blue for all three equivalent
arrows and moving points, with orange targets and neutral initial markers. It has
one simultaneous animation, one pair/column equation and two short paragraphs;
there are no separate reversal, zero or fractional sequences in Explore Step 8.
The richer mathematical scene/renderer and palette roles remain retained for future
Math use. Negative values do not imply incorrectness. Concept prose shares the main
reading column; figures/equations remain centered. Optional Replay uses the existing
muted 44px-minimum native button and shared focus styling. Automatic timelines are
approximately 4092.776ms / 901.388ms, with complete static alternatives. The shared speed
is 4.0 mathematical units/second; Step 4 retains its independent 1040ms reading hold. Both discoveries passed owner
visual review, including the final 4.0-unit/second pacing. Design/functionality are frozen.
Device/accessibility QA remains pending; Math and Transformer are not implemented. Source-level clipped-sRGB estimates give at least 4.57:1 for the six
colors on normal tile surfaces, and at least 3.87:1 against the grid. These are not
browser contrast certification; orange/teal include out-of-sRGB channels. Small
blue/orange/teal text on the existing hover surface estimates about 4.25–4.32:1, below
4.5:1, and remains an accessibility limitation requiring review. Forced colors, actual
gamut mapping, enlarged text, responsive rendering and assistive technology remain
unverified. Do not claim formal compliance from the palette tests.

### Task 04.2 shared challenge presentation

The current preview and Check duration scales with actual Euclidean distance at the
shared mathematical speed, with linear interpolation. Retargets measure distance
from the displayed vector. Steps 4 and 8 use the same speed. The earlier Task 04.2 preview
amendment used 1200ms without changing Check; Task 04.3’s final pacing refinement
first aligned both phases at 1300ms, then 1100ms; those fixed-duration policies are
superseded by constant speed. Step 4’s reading hold remains unchanged. This replaces
the earlier 350ms smoothstep preview; controls, colors and geometry are unchanged.
The owner reports all 19 Task 04.2 visual acceptance checks passed before this
timing refinement. The owner subsequently accepted its final duration/easing; these
scoped checks do not certify broad physical-device or accessibility acceptance. One blue vector animates all
Step 7 representatives simultaneously. Targets stay visible and initial points stay
stationary until Check. Two-component retargeting reserves the swept arrow region
for label placement without moving mathematical points or changing visual tokens.


Steps 5–7 use the reviewed Step 2–3 layout and numerical selector, with both entries
editable and stacked in column notation. One input previews every Step 7 arrow in
learner blue; its corresponding orange targets remain visible. Teal horizontal and
violet vertical guides retain their semantic roles. Reversal feedback explains the
sign change; it does not introduce another vector identity or formal operation.
Filled component slots and the selected numerical tile retain full opacity when
editing is disabled. Other disabled choices and primary Check retain their existing
presentation. Numerical signs, active-slot selection, labels and native controls
provide noncolor information. Submitted multi-point results have a numerical list.

Point/target positions and the [−8,8]² plane are unchanged. Origin target B3 uses its
orange ring, without a second neutral origin dot. Dense labels use the existing
placement utility's opt-in extra gaps and axis-label priority; single-point defaults
are preserved. All fixed markers are painted before the arrows and moving points.
Tasks 04.1–04.3, both discoveries and the final speed passed owner visual review.
Native-browser, physical-device and accessibility QA remain separate; see the
[final checkpoint record](learning-architecture.md#explore-v22-final-checkpoint).

## Historical pre-v2.2 migration record

The sections below preserve earlier source values, design decisions and verification.
Conflicting palette roles, curriculum authority and implementation status are historical;
the current handover and Task 04.1 boundary above take precedence.

### Lovable migration record

Documentation aligned December 14, 2026. Shared, platform and Explore styles are saved
at checkpoint `3445d64704d7be3e41f61b3203e04301800b8c03`. The source-derived values below
describe implemented presentation, not completion of Lesson 01 Curriculum v2.1 or
certification of browser parity. Task 02 composes steps 1–4 using these same shared
styles: Check-based Movement without a directional panel, two arrow questions and the
approved displacement discovery. The Stage 1–3 records below describe their saved
checkpoints. See the learning architecture for current behavior; Math and Transformer
content/layout migration remains pending.

Task 03 adds steps 5–8 with the same shared action bar, numerical tiles, stacked
component slots, choice surfaces and feedback. Direct SVG selection has equivalent
native buttons. The wider Step 5 mathematical domain changes coordinate scale only,
not interface tokens or Group A geometry. Natural scrolling preserves readability.
The existing completion layout now reports Explore complete at 8/8 without awarding XP.
Group B rendering, responsive behavior and physical/assistive interaction await review.

### Explore mathematical presentation refinement

Steps 4 and 8 use the same reading column as their title and introduction. Prose and
restrained subheadings are left aligned at full available content width, without a
separate 460px paragraph maximum. Diagrams and standalone equations stay centered.
Body copy remains Inter 14px / 1.625; subheadings use 14px / 1.5, weight 500. Existing
16px content gaps and visualization sizing are retained, with natural scrolling.
Automatic animation timing and the two reusable mathematical scene families are unchanged.

Use existing Lovable tokens locally for mathematical meaning; do not repurpose global
legacy laboratory aliases. In discovery 2, horizontal guides/values use learner blue and
vertical guides/values use target orange, with explicit +3/−2 labels and matching pair/
column notation. Equivalent translated arrows use blue/solid and orange/dashed strokes.
The zero vector remains a point with no directional arrow. Colors never depend on a
component being negative. Green/red remain reserved for verified success/incorrect evaluation.

Step 6 candidate identities use blue, orange, muted gray and foreground ink, respectively,
shared by each numbered arrow and answer tile. Line patterns, thicker selected strokes,
underlined selected numbers, native pressed states and equivalent controls supplement
color. Collinear endpoints and lengths are unchanged. SVG label hit regions avoid
covering another visible shaft; native choice tiles retain full touch targets.

Step 7 uses an orange dashed reference and blue submitted arrow. Only evaluated correct
endpoints receive green indication. Label placement reserves axis text/arrowheads,
point markers and complete submitted arrows, preserving stable positions during reveal.
Geometry/markup regression tests do not establish native font, responsive, physical-touch,
forced-colors or assistive-technology verification; those QA requirements remain pending.

### Specification authority

Lovable revision `56279b4885ca392578db5875b97988efc2115a1e` remains the authoritative
visual design. The owner designates the [consolidated handover v1.0](ux-ui-engineering-handover-v1.0.md)
as the primary Lesson 01 specification, including when chapter-level examples differ.
Its approved Curriculum v2.1 structure contains eight Explore steps, one continuous
six-section Math page with two shared visualization families, and one continuous
three-section Transformer page. Use this visual language without importing Lovable's
sample curriculum or replacing the tested mathematical engine.

The [complete approved consolidated handover v1.0](ux-ui-engineering-handover-v1.0.md)
is now preserved. Its §§3–4 confirm the existing Lovable tokens and standard Cartesian
configuration; approved technical requirements are summarized below. The standalone
“Codex — Visual Design System Specification v1.0” and Department 03 prototype artifacts
remain unavailable. See the [source inventory](learning-architecture.md#approved-specifications).
Do not treat the handover summary as a fabricated copy of either missing reference.
The [chapter curriculum v1.0](chapter-01-vectors-curriculum-v1.0.md) is supporting
educational context; its preliminary Lessons 02–10 do not authorize new layouts,
interactions or a universal eight-step template. It does not change Lovable tokens,
the current Astro/React architecture or the approved navigation hierarchy.

The pre-Lovable palette, Geist-primary typography, 200px action widths and D016-11
outline prohibition below are decision history. Current Inter/JetBrains Mono, Lovable
color roles, control radii, visible keyboard focus and accessible lifecycle behavior
take precedence. Historical verification remains scoped to its original checkpoint.

### Approved technical visual requirements

Consolidated §§3–4 are the source for this table. These are approved design requirements;
the status column distinguishes saved presentation from content still awaiting implementation.
Reuse the exact OKLCH tokens in [Shared source values](#shared-source-values); do not
duplicate the palette or replace it with approximate hexadecimal colors.

| Requirement | Approved value | Saved application status |
| --- | --- | --- |
| Platform content maximum | 768px | Implemented shared token/platform layout |
| Explore content maximum | 640px | Implemented shared layout |
| Experiment column / standard plane maximum | 460px / 360px | Implemented responsive Explore presentation; accessibility scrolling exceptions retained |
| Math content maximum | 640px | Approved; continuous textbook layout/content pending |
| Transformer content maximum | 720px | Approved; continuous scientific layout/content pending |
| Body / numerical fonts | Inter / JetBrains Mono; accessible mathematical typesetting retained | Implemented font loading/fallbacks and KaTeX/MathML infrastructure |
| Body size | Nominal 16px | Implemented shared body style |
| Explore question / hint | 18px/28px, weight 500 / 14px/20px | Implemented shared Explore styles |
| Math and Transformer section headings | 24px/32px, weight 600 | Approved; section content pending |
| Primary action text / minimum height | 16px/24px, weight 500 / 48px | Implemented shared Explore action |
| Control radius / progress thickness / breakpoint | 4px / 4px / 640px | Implemented shared presentation |
| Standard Cartesian geometry | Domain [−6,6] on each axis; 456×456 viewBox; origin (228,228); scale 34 | Implemented local displacement configuration; Movement may remain grid-free |

For that standard plane, `svgX = 228 + 34x` and `svgY = 228 − 34y`. Reuse the shared
coordinate transformations; these equations document orientation, not a new computation
path. Preserve equal scaling, unit grid spacing, primarily even numerical labels,
stronger axes, exact arrow endpoints and stable adaptive labels. Zero vectors receive no
arbitrary direction. Component guides depict coordinate differences, not traveled paths.

Retain the compact player, left-aligned question and hint, central plane, relevant
controls, Start over and full-width bottom feedback/action surface. Correct/incorrect
surfaces use the existing soft green/red, explicit status, Why? disclosure and meaningful
Continue/retry actions. Animate submitted mathematical consequences after Check and show
evaluation once observable. Concept discoveries have one familiar central animation,
concise prose and Continue, without assessment or numerical answer controls.

Math uses one scrolling textbook with essential explanations visible and optional depth
disclosures; Transformer uses one continuous scientific page with a visible illustrative-data
label. These designs are approved, not built. No XP/reward/persistent-progress system is
authorized. Preserve larger accessible targets, keyboard/alternative controls, reduced
motion and responsive bottom clearance over exact prototype dimensions when necessary.
Every selectable Step 5 endpoint must remain visible or explicitly represented, including
wrong predictions outside the standard domain; do not clip, clamp or silently correct
mathematical answers. The input range and display policy need resolution before that increment.

Approved visual reference: `lovable-design` commit
`56279b4885ca392578db5875b97988efc2115a1e`. The implementation remains Astro,
React, TypeScript, MDX and KaTeX. The December 12 migration direction supersedes
the historical Geist/palette/square-corner/no-outline requirements below. Existing
curriculum, routing, workspace behavior and mathematical engineering are retained.

### Stage 3 — Explore presentation

Implemented for visual review on December 12, 2026 using the pinned reference's
`src/routes/learn/$lessonId.tsx` and `components/lab` sources. This supersedes the
older workspace sizing below, without changing curriculum or mathematical behavior.

- Compact header: 64px / flexible / 64px columns, 16px gaps, 24px gutters, 16px top
  padding; 20px Close glyph in a 44px target. The 4px progress bar is at most 640px.
- Main column: 640px including 24px gutters, 32px top padding, 18px/28px medium
  question and 14px/20px muted hint. The centered canvas begins 24px below the hint.
- Experiment/action column: 460px maximum. Canvas: 360px maximum and 40dvh, with
  a 288px readability floor where width permits; constrained heights scroll naturally.
  The displacement viewBox is 456 units, origin (228,228), equal scale 34. Complete
  axes, arrowheads, O and adaptive labels remain, rather than copying the reference's
  reduced labeling. Movement retains its original grid-free geometry.
- Reset uses the reference's 16px Lucide RotateCcw and muted text. Answer tiles use
  neutral surfaces, 4px corners and the blue inset selection indicator. Prepared
  controlled numerical tiles and column-vector slots preserve null versus zero;
  their 44px targets intentionally exceed the reference's 32px numerical tiles.
- Enhanced Explore uses the reference's fixed bottom action surface: 460px inner
  column, 20px vertical padding, 48px primary button, green/red feedback background,
  status icon and optional native Why? disclosure. A measured bottom clearance keeps
  expanded explanations reachable; the bar itself can scroll at restricted heights.
  Pre-hydration/no-JavaScript content retains an ordinary flow footer.

Existing contextual feedback is the Why? content, supplied by the activity only after
evaluation. No scoring is introduced. Explore shows `— XP` (unassigned); platform
header presentation from Stage 2 remains unchanged. Completion presentation is prepared
but not mounted: the current curriculum ends at 5/13 and returns to the lesson.
No numerical activity, unsupported XP award, Math or Transformer content was added.

#### Concept presentation correction

The owner's subsequent design correction replaces the old multi-example explanation
UI with the actual Lovable `ConceptStep`: “A vector is a move, not a place.” A brief
intro follows the left-aligned 18px heading; one 360px / 40vh Cartesian plane sits in
a 460px column with a 16px gap before a 14px, 1.625-line-height muted conclusion.
It uses the reference's three starting positions and common displacement (5,3).
There are no illustration tiles, selectors, reset or playback controls. The shared
fixed Continue remains the only activity action. Final curriculum writing is separate;
existing journey definitions and their pure scene function remain available.

The automatic drawing uses the existing playback adapter: 800ms ease-out draws,
staggered at 0/350/700ms, total 1500ms. Mathematical endpoints are calculated by the
shared vector/displacement utilities. Reduced motion, unsupported animation APIs and
visibility interruption present the complete static scene without automatic resumption.
This concept deliberately uses the reference's exact 40vh sizing, unlike the challenge
readability floor above. Check compact landscape and zoom readability during review.

Automated verification: 1,027 tests across 49 files pass. Regression coverage includes
controlled inputs, completion guards, feedback presentation and mocked action-bar
measurement/cleanup, alongside retained animation, pointer and curriculum tests.
Browser access is unavailable: source-value comparison is not rendered parity.
Desktop/iPad/mobile, zoom, native disclosure/focus, touch and reduced-motion review
remain required; prior manual acceptance does not verify this visual migration.

### Stage 2 — platform layouts

The platform now translates the actual reference route structures, not only its
colors: the 768px shell with 24px gutters; 28px logo with 10px wordmark gap; 16px
header padding; 48px homepage hero; 40px separation before Continue; 56px before
Subjects; two-column cards above 640px with 8px gaps and 20px internal padding.
Course pages use 40px top padding, 36px headings and 20px course rows. The lesson
overview uses 32px top padding, inline breadcrumbs, a 36/48px heading, 18px summary
and a bordered list of three icon/copy/arrow rows separated by 1px dividers.
Plain 01/02/03 labels match the reference; there are no circular lesson numbers.

`PlatformIcons.tsx` preserves the reference logo, Linear Algebra and workspace glyph
geometry. The two inline Lucide arrows retain their ISC/MIT license in
`public/licenses/lucide.txt`; no icon library or runtime dependency is introduced.
The logo's larger link hit area preserves the reference visible header height.
Workspace row descriptions retain the existing authored descriptions, with the
reference verbs Discover / Understand / Investigate. Unsupported duration estimates
are omitted. Native buttons and pre-hydration anchor links retain the same names,
IDs, focus restoration and dialog controls. Dialog content and lifecycle are unchanged.

Navigation differences are intentional: keep Home → Linear Algebra → Vectors →
What Is a Vector?, including all existing deep links and the `/learn/` redirect.
The reference skips the Topic level; our extra topic page uses its same course-map
layout. Current curriculum has one subject and one published lesson, so the homepage
does not invent the reference's other subjects, upcoming lessons, totals or dot-product
lesson. The thin subject bar denotes published availability, never learner mastery.
Continue mirrors the reference's first-lesson link; it does not restore personal
progress. The reference's static `0 XP` header is display-only, explicitly identified
as such in its accessible label; no XP scoring, storage or account system is added.

The homepage has the reference footer; course and lesson pages omit it as in the
reference. Workspace entry remains a native modal rather than navigating to separate
workspace URLs. Math/Transformer content remains empty. Complete workspace-interior
design migration, activity-specific styles, rendered-browser comparison, physical
touch and assistive-technology verification remain separate work.

Stage 2 verification: 993 tests across 46 files passed, production build and tracked/
untracked whitespace checks passed. Built HTML checks preserved the four page routes,
the `/learn/` redirect, all local links/fragment targets and unique IDs. Logo/glyph
paths and layout values were compared directly with the pinned reference source.
The workspace hook/lifecycle and complete dialog-rendering blocks remain byte-identical
to the checkpoint; mathematical/animation/interaction modules are unchanged. Browser
access is unavailable, so no rendered side-by-side or pixel-parity claim is made.

### Shared source values

`src/styles/global.css` owns the following light-theme values, copied from the
reference's `src/styles.css`. Existing token names are retained as aliases where
they already express the same role; mathematical blue is independent of UI primary ink.

| Site token | Reference role | Exact value |
| --- | --- | --- |
| `--color-background` | background | `oklch(0.985 0.002 247)` |
| `--color-text`, heading/primary/button aliases | foreground / primary | `oklch(0.18 0.02 260)` |
| `--color-surface`, control alias | card / secondary | `oklch(0.965 0.005 250)` |
| `--color-popover` | popover | `oklch(1 0 0)` |
| `--color-muted-surface` | muted | `oklch(0.955 0.006 250)` |
| `--color-muted` | muted foreground | `oklch(0.45 0.02 257)` |
| `--color-accent` | accent / neutral hover | `oklch(0.94 0.008 250)` |
| `--color-border`, input token alias | border / input | `oklch(0.91 0.008 255)` |
| `--color-learner`, vector/focus aliases | learner / ring | `oklch(0.55 0.21 262)` |
| `--color-target`, component aliases | target | `oklch(0.55 0.19 55)` |
| `--color-success` | success | `oklch(0.62 0.15 152)` |
| `--color-destructive` | destructive | `oklch(0.52 0.21 15)` |
| `--color-feedback-correct-background` | success soft | `oklch(0.95 0.05 152)` |
| `--color-feedback-incorrect-background` | danger soft | `oklch(0.95 0.04 15)` |

Primary actions use foreground ink and background-colored text. Explore follows the
reference learning footer's `h-12 w-full rounded-md bg-primary font-medium
text-primary-foreground transition-opacity disabled:opacity-40`: a 48px minimum
height, 16px/24px medium-weight text, 4px corners and the existing 460px action
column, with 24px side padding below 640px. Enabled hover/press retains the primary
color; disabled Check uses the same colors at 40% opacity. These rules live in
`ExploreActivityLayout.css`, shared through `ExploreActionBar`, rather than in each
activity. Other primary controls retain their existing 90% primary hover; secondary
controls use card and accent surfaces. Other disabled controls use 50% opacity.
ActivityFeedback retains its authored messages and polite status semantics,
with dark text on the reference green/red surfaces. Correctness is also stated in text.
No shadows, gradients, pill buttons or circular lesson-number badges are introduced.

Check is present from the beginning with a native `disabled` attribute until the
activity has sufficient input. Completeness is independent of correctness: any arrow
selection enables Check, and Movement becomes ready after a genuine snapped position
change. Returning to the initial position retains readiness; Start over clears it.
No-op pointer/keyboard updates do not count as input or clear an existing result.
Prediction animation disables Check and locks the submitted answer until evaluation.
Incorrect results retain the submitted answer with red feedback and retry; correct
results use green feedback and an available dark Continue. Unassessed discoveries use
Continue directly. `ExplorePrimaryAction` requires an explicit disabled state for every
Check action; presentation does not calculate mathematical correctness. These are
implemented source/test contracts with owner-approved visual refinements. Native-browser,
physical-device and accessibility QA remain pending; see the learning architecture's
Task 02 checkpoint verification record.

### Typography, proportions and controls

- Inter: 400 body, 500 controls, 600 subheadings, 700 major headings. JetBrains Mono:
  400/500 for numerical controls, coordinate-axis labels and code. KaTeX retains its
  mathematical fonts and MathML. Base body is 16px / 1.5; shared headings use 36/40px
  below 640px and 48/48px above it, then 24/32px and 20/28px. Heading tracking is
  −0.025em. Existing activity-specific heading rules are retained.
- BaseLayout loads the exact Google Fonts stylesheet used by the reference with
  `display=swap`. The local Geist file remains a fallback, not the primary identity.
  Inter and JetBrains Mono require network access; offline appearance may differ.
- Spacing retains the compatible 8/12/16/24/32/48px scale. Site width is 48rem (768px),
  reading width 40rem (640px), and workspace maximum 64rem (1024px), matching reference
  `max-w-3xl`, 640px text and `max-w-5xl` containers.
- Reference experiment/diagram widths are named as 28.75rem / 22.5rem (460 / 360px).
  Existing canvas sizes, aspect ratios, SVG viewBoxes and coordinate scaling are **not**
  migrated in Stage 1. Existing grids continue to wrap and natural scrolling remains.
- The reference base radius is 0.375rem (6px). Its derived `rounded-sm` / `rounded-md`
  / `rounded-lg` values are 2 / 4 / 6px. Shared buttons, fields, links presented as
  tiles and workspace entry tiles use 4px; full-viewport dialogs remain square.
- Primary shared actions have a 48px minimum height. Other touch controls retain
  their existing minimum 44px targets. Input boundaries remain darker than the
  reference input token where needed to identify existing native fields.
- Color transitions use the reference Tailwind defaults: 150ms and
  `cubic-bezier(0.4, 0, 0.2, 1)`. Reduced-motion CSS still overrides their duration;
  no geometry, mathematical timeline or playback controller is changed.
- The active reference uses Lucide Close, reset and arrow icons, generally 16–20px
  with 2px strokes. Existing workspace-interior inline SVG controls retain their
  accessible names and hidden decorative paths. Stage 2 ports the platform logo and
  glyphs as described above; no icon runtime dependency is introduced.
- Native ranges keep their existing rectangular tracks/thumbs and mathematical
  values. Their color is learner blue; no Radix slider or duplicated interaction state
  is imported. The reference's unused UI-kit shadows and rounded slider widgets are
  not part of this migration.

### Focus, motion and verification boundaries

Keyboard-focused native controls use the exact reference ring color, expressed as a
2px outline with a 3px offset for visibility, plus existing text cues. This deliberately
supersedes D016-11's old outline prohibition and is thicker than the UI kit's 1px ring.
Pointer-only focus does not add a ring. Programmatically focused headings stay plain;
mathematical objects retain their local keyboard focus cues. Forced colors use system
Highlight and automatic color adjustment. No tabindex, event handler, capture policy,
dialog lifecycle, reset or validation code changes accompany the styling.

Reduced-motion CSS and the tested playback/interaction infrastructure remain unchanged.
Preliminary source-level contrast calculations for in-gamut colors give approximately
18.02:1 for foreground on background, 6.72:1 for muted text on card and 4.57:1 for learner
blue on card. These do not certify rendered controls or WCAG compliance. Orange and
danger-soft contain out-of-sRGB values; actual browser gamut mapping and all graphical
contrast, forced-colors rendering, font loading, zoom, touch and VoiceOver need review.

Stage 1 migrated shared tokens, body/heading/code typography, control surfaces,
feedback colors, hover/disabled/focus presentation and shared container maxima.
At the end of Stage 1, header/brand composition, homepage
cards, lesson entry rows, breadcrumbs, workspace interior composition, activity-local
selected styles and retained laboratories' hardcoded colors/fonts await scoped design
migration; the platform items are now covered by Stage 2 above. Neither stage claims
rendered pixel parity. Math/Transformer content, XP functionality and new experiments remain unimplemented.
Browser automation is unavailable for this increment; inspect the four existing routes
and all three workspaces in a real browser before visual approval.

Stage 1 automated verification: 992 tests across 46 files passed, production build
and whitespace checks passed. Nineteen reference color/alias comparisons passed;
all four existing page routes returned HTTP 200 with font links present, and the
lesson retained its three workspace frames. These are source/HTML checks, not
rendered-browser, physical-device or assistive-technology verification.

## Historical pre-migration reference

The following is retained decision history. Palette, typography, radius, contrast and
focus rules describe the old design and are superseded by Stage 1 above. Historical
manual results do not verify the new theme. Behavioral requirements remain applicable
unless separately superseded by the current learning architecture.

Group 1 flat workspace direction (December 11, 2026): use the existing exact palette
and Geist typography. The supplied Brilliant reference informs layout/proportions only;
its dark theme, rounded containers, shadows and reward UI are not adopted. Use modest
16–18px question headings, a prominent 28.75rem canvas and centered 12.5rem primary
actions (460px/200px with a 16px root). Answer tiles and all interface controls remain
flat and rectangular. A subtle Start over text-and-arrow control sits near the answers;
the minimal Close icon retains a 44px target and an accessible name. No new numerical
activities are introduced. Natural scrolling and the existing keyboard focus cues are
preserved. Current physical-browser review remains outstanding; implementation and
automated tests do not establish accessibility compliance.

Current architecture: lesson entry buttons open dedicated Explore, Math and Transformer
workspaces. Explore contains Activity 01 — Movement; Math and Transformer are empty. The owner's approved handwritten
design governs layout; see [learning architecture](learning-architecture.md). Existing
fonts, color tokens and scientific control standards remain unchanged.

## Flat design philosophy

Transformer Math Lab uses modern, geometric, flat design. Preserve rectangular tiles, navigation elements and buttons. Establish hierarchy through the approved background colors, typography and spacing rather than decorative outlines, elevation or ornament.

- All buttons, workspace entry controls, header/navigation links presented as controls, clickable subject/topic/lesson tiles, multiple-choice tiles and lesson return tiles must be flat, square-cornered and borderless throughout the project: `border: none`, `border-radius: 0`, `box-shadow: none`, and no gradients or decorative outlines/underlines. Component-specific styles must not reintroduce these decorations.
- Establish hierarchy using flat background colors, typography and spacing. Do not use pill shapes or elevation. The existing radius tokens do not authorize rounding buttons, tabs or clickable tiles.
- Preserve functional input boundaries and accessible focus/selection indicators. Borderless decoration does not mean removing boundaries needed to identify a control, native affordances, or visible keyboard focus.
- Keep mathematical colors consistent with the semantics below, with text, labels, line styles or geometry providing alternatives to color-only meaning.
- The brand wordmark remains a dark homepage link on hover without a background or underline. Its keyboard focus indicator remains visible.
- Navigation follows Homepage → Subject → Topic → Lesson. The obsolete `/learn/` overview redirects to the homepage; nested routes remain in use.
- Workspace Close and Back controls return to the lesson; normal page navigation uses the approved hierarchy and breadcrumbs.

This is a mandatory project-wide button, tab and tile standard. Essential input boundaries, native input indicators, mathematical geometry and visible keyboard focus are functional exceptions, not decoration. Noninteractive mathematical containers and page layouts are not redesigned by this standard.

## Color system

Colors are owned by `src/styles/global.css`. Components should reference these tokens rather than introduce local palette literals. Preserve Geist, KaTeX, mathematical serif and monospace typography and the approved palette. Control geometry follows the mandatory flat standard below.

## Interface palette

| Token | Value | Role |
| --- | --- | --- |
| `--color-background` | `#F8F9FB` | Page background |
| `--color-surface` | `#FFFFFF` | Primary surface |
| `--color-control` | `#EEF1F5` | Secondary surface and secondary controls |
| `--color-text` | `#171A21` | Primary text |
| `--color-heading` | Alias of text | Headings |
| `--color-muted` | `#626B78` | Secondary text |
| `--color-border` | `#DFE3E8` | Neutral hover background; not an essential boundary |
| `--color-primary` | `#2563EB` | Links and accent |
| `--color-primary-hover` | `#1D4ED8` | Accent hover |
| `--color-button` | Alias of text | Primary action background |
| `--color-on-primary` | `#FFFFFF` | Text on primary actions and accent hover |
| `--color-primary-soft` | Alias of control | Text selection background |
| `--color-focus` | Alias of text | Neutral foreground for keyboard-focused controls |
| `--color-focus-background` | Alias of border | Keyboard-focus surface |

## Mathematical semantics

| Token | Value | Role |
| --- | --- | --- |
| `--math-vector` | Alias of primary | Primary mathematical object |
| `--math-horizontal` | `#EA580C` | Secondary object or component |
| `--math-vertical` | Alias of horizontal | Another component, distinguished by position and dashed strokes |
| `--math-result` | `#0D9488` | Result or output graphics |
| `--math-transform` | `#7C3AED` | Transformation or mapping |
| `--math-grid` | `#94A3B8` | Nonessential auxiliary geometry |
| `--math-axis` | Alias of muted | Essential axes and small axis labels |
| `--math-handle-outline` | Alias of surface | Handle separation |
| `--math-component-text` | `#C2410C` | Accessible small component labels |
| `--math-result-text` | `#0F766E` | Accessible result text |

The result and transformation graphic tokens define semantics for future uses; they do not imply a simulation is implemented. Existing success, error and warning palettes remain unchanged. Mathematical output teal is distinct from correctness feedback green.

## Reusable activity feedback

`ActivityFeedback` uses the following shared tokens for submitted answer feedback.
These do not replace mathematical result colors or restyle retained exercise components.

| State | Background token / value | Text token / value |
| --- | --- | --- |
| Correct | `--color-feedback-correct-background`: `#DCFCE7` | `--color-feedback-correct-text`: `#166534` |
| Incorrect | `--color-feedback-incorrect-background`: `#FEE2E2` | `--color-feedback-incorrect-text`: `#991B1B` |

Use flat rectangular surfaces, square corners and comfortable padding, without
decorative borders, shadows or gradients. Visible **Correct.** / **Incorrect.** text
conveys meaning alongside color. Activity-specific messages remain authored by the
activity. The unanswered state keeps an empty status region and reserved space;
feedback appears after Check in a polite atomic live region, without moving focus.
Reserve two lines at the current text size to avoid unnecessary shifts; longer or
enlarged messages must grow instead of clipping. Browser/assistive-technology announcement
behavior still requires verification.

## Contrast and accessibility decisions

Contrast was calculated using WCAG relative luminance, testing unrounded values against 4.5:1 for normal text and 3:1 for essential graphics and state indicators. Displayed ratios below are rounded only for reporting.

| Foreground | White | Page | Secondary surface |
| --- | ---: | ---: | ---: |
| Primary text / primary button | 17.41 | 16.53 | 15.37 |
| Secondary text | 5.39 | 5.12 | 4.76 |
| Accent blue | 5.17 | 4.91 | 4.56 |
| Accent hover | 6.70 | 6.36 | 5.92 |
| Component orange | 3.56 | 3.38 | 3.14 |
| Result teal | 3.74 | 3.55 | 3.30 |
| Transformation purple | 5.70 | 5.41 | 5.03 |
| Auxiliary gray | 2.56 | 2.43 | 2.26 |
| Subtle border | 1.29 | 1.22 | 1.14 |
| Component text variant | 5.18 | 4.92 | 4.57 |
| Result text variant | 5.47 | 5.20 | 4.83 |

Accessibility-driven deviations and restrictions:

- Use darker orange and teal variants for small text; the proposed graphic colors fail 4.5:1. Keep primary text for challenge coordinate labels, including solved states.
- Reserve auxiliary gray and subtle borders for nonessential decoration. Essential axes and labels use secondary text color.
- Text and number fields use a 1px boundary in secondary text color, rather than relying on low-contrast surface fills. The control standardization below replaces the earlier inset boundary shadow with a real border.
- D016-11 replaces focus outlines with the shared non-outline keyboard cues below. Primary actions use white text on dark ink; hovered actions use white on accent hover. Selection retains contrasting backgrounds, typography and native ARIA/checked states. Mathematical meaning retains labels, position and dashed geometry alongside color.
- Do not infer correctness from the new mathematical palette. Existing status messages, success/error/warning text and their background colors are retained.

These are source-level palette calculations, not formal rendered-interface contrast measurements or a WCAG compliance claim. The owner reports passing scoped visual/zoom checks in Task 015.3; formal contrast measurements and comprehensive WCAG 2.2 AA verification remain outstanding. Horizontal and vertical component geometry shares the secondary-object color and retains solid/dashed differentiation.

References: [WCAG contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html).

## Interactive control standards

Shared control appearance is owned by `src/styles/global.css`. Existing component styles retain functional widths, responsive behavior and larger control targets; they do not define a competing button palette or decorative boundary style. No new `!important` rules are used to enforce this standard.

- **Geometry:** buttons, tabs, navigation/return tiles, multiple-choice rows and letter indicators have zero border radius and no decorative borders, shadows, gradients or outlines. Text/number fields are also square while retaining their functional 1px boundary. Mathematical brackets, axes and SVG handle strokes are retained. Header/footer separator lines are removed.
- **Typography:** buttons and editable fields use `--font-body` (Geist with the approved fallbacks). Existing local font sizes and weights are retained, including bold selected tabs. KaTeX, mathematical serif and monospace typography are unchanged.
- **Size:** standard buttons, editable fields and ranges have a `--touch-target` minimum height of 44px. Existing 48px exercise controls and 56px multiple-choice rows remain larger. A 1px padding compensation replaces each removed 1px button/choice border, retaining the previous outer footprint, including tab dimensions. Numeric fields, inline blanks and full-width submission/reset buttons keep their different widths. Text can wrap within buttons rather than overflowing narrow layouts.
- **Primary actions:** exercise submission, Continue, animation playback and the animation's forward action use `--color-button` with `--color-on-primary` text. These role rules apply only to enabled controls.
- **Secondary actions:** Previous and Reset use `--color-control` and primary text, with no border. Text contrast identifies these controls; native labels and semantics are retained.
- **Hover and press:** enabled non-tab buttons use accent-hover blue with white text on hover and dark ink with white text when pressed, without underlining. Fields keep a functional blue hover boundary. Multiple-choice rows use neutral hover/pressed backgrounds; selected rows retain dark backgrounds with white text and a bold, blue-backed square letter indicator.
- **Focus:** follow revised D016-11 below: no focus outlines, rectangles, rings or focus shadows, including during keyboard navigation. Shared surfaces and functional text underlines identify focused controls through `:focus-visible`; headings and noninteractive containers receive no decoration.
- **Disabled:** native `disabled` remains the source of behavior. Disabled buttons use neutral colors, 0.55 opacity and a not-allowed cursor. They receive no enabled hover/press treatments. Disabled fields/ranges use the same opacity and cursor. Disabled controls are exempt from WCAG minimum contrast requirements; this is not a claim that they meet active-control ratios.
- **Fields:** native text and number inputs retain their input types, labels, Enter handling, decimal settings and validation. They use real 1px boundaries with no inset shadow. Correct/incorrect fill-in backgrounds and text remain intact. Placeholder text uses secondary text color at full opacity.
- **Sliders:** keep native range semantics, bounds, stepping, labels and keyboard behavior. Shared CSS supplies rectangular tracks/thumbs in Safari, Chromium and Firefox; see the range standard below. No JavaScript slider widget or duplicate mathematical state is introduced.

Source-level contrast checks use the existing palette: white on primary ink is 17.41:1; white on accent hover is 6.70:1. Secondary text and essential input boundaries provide at least 4.76:1 against the three standard surfaces; accent blue provides at least 4.56:1. White on the blue multiple-choice indicator is 5.17:1. These palette calculations do not validate the visibility of the new focus cues. Selection retains weight cues and native checked/ARIA state. Button/tile boundary contrast is not required where sufficiently contrasting text identifies the control; low-contrast neutral fills must not replace essential input boundaries.

The owner reports 62/62 scoped manual checks passed for the Task 015.3 baseline,
including physical iPhone/iPad touch, MacBook Safari, keyboard accessibility and visual
accessibility/browser zoom. See the [verification record](learning-architecture.md#task-0153-verification-record).
VoiceOver is explicitly deferred; full accessibility compliance is not established.
Results for Movement do not certify every retained control or unpublished component.

## D016-11 — revised shared focus presentation

The owner's revised requirement supersedes the earlier blue-outline standard and the
initial proposal for monochrome rectangles. Remove focus rectangles, outlines, rings
and focus-related shadows during keyboard, mouse and touch interaction. Do not change
native focus, tabindex, event handling, dialog containment, Escape or focus restoration.
`src/styles/global.css` owns this presentation; component styles must not restore outlines.

- Links, buttons and disclosures use a neutral focus surface/foreground and a functional
  text underline only with `:focus-visible`. Workspace entry titles also receive the
  underline so flex tile composition does not hide the text cue. Ordinary pointer focus
  adds no outline or keyboard treatment; existing hover/press behavior is retained.
- Text fields and selects use the same focus surface. Native radio/checkbox labels are
  underlined, preserving checked-state meaning. Focused native range thumbs use the neutral
  focus color, with their associated label text cue where present. Existing field borders
  remain functional boundaries, not newly drawn focus rectangles.
- Programmatically focused headings and noninteractive containers remain visually plain.
  Movement retains a local cue on its existing keyboard-focusable blue point: the visible
  radius grows from 14 to 17 SVG user units during keyboard focus. No ring, additional marker,
  color change, coordinate change or hit-area change is introduced.
- Under `forced-colors: active`, shared focus surfaces use system `Highlight`/`HighlightText`,
  with `Highlight` for range thumbs/native accents. Keep automatic forced-color adjustment;
  do not restore outlines or force the authored palette over the user's system colors.
  Text underlines and the point-size cue remain non-outline indicators.

The owner reports 10/10 final targeted Stage 2.2 checks passed, zero failed and zero pending,
including distinguishable keyboard focus cues and desktop/mobile/zoom usability. Earlier
Stage 2 and 2.1 results remain separate in the [verification history](learning-architecture.md#task-016-stage-2-verification-record);
do not combine overlapping scopes into a cumulative acceptance result. Forced-colors
rendering, VoiceOver and formal accessibility compliance remain unverified. Subtle focus
cues and unpublished retained controls still need appropriate accessibility review;
neither unit tests nor a successful build establish compliance. No focus-related
ring/shadow fallback is claimed or added against the revised design requirement.

## Breadcrumbs and workspace controls

Breadcrumbs use shared global styling, neutral rectangular links, visible focus and
wrapping. The current page is noninteractive with `aria-current="page"`. The lesson
has Explore, Math and Transformer entry buttons. Workspace Close is top left; Explore
has a horizontal progress bar and central activity area without Previous controls or
an activity-selection menu. Math and Transformer have scrollable content areas and Back controls. Explore shows only the controls of its current question: Start over,
Check or an available Continue, with dragging and physical arrow keys where relevant. The blue point is keyboard-focusable with a local focus indicator; the broad activity wrapper is not a focus target. D016-10 removes the permanent directional panel without adding a disclosure. Do not invent
subsequent activities or a score.

### Explore composition

**One screen, one activity:** normally show the heading, progress, concise instruction,
central visualization, relevant controls, feedback and bottom action without vertical
scrolling. Keep Check or Continue horizontally centered. Under D016-12, a valid Check
always shows explicit correct/incorrect feedback; success becomes Continue and includes
the relevant explanation. Preserve approved arrow-selection tiles. D016-13 separates
selection from Check; feedback is immediate on submission, with a mathematical arrow
reveal on success and a static alternative for reduced motion. Use one continuous lesson rather than separate activity introductions
or summaries. All steps use the same lesson progress. Detailed explanations belong in
Math. Internal activity boundaries do not add learner-facing screens.

Use a responsive visualization height budget and preserve its aspect ratio; never
stretch mathematical geometry. Reduce spacing before sacrificing readable controls.
Allow natural overflow scrolling in short/landscape viewports, with text enlargement
and activity-specific controls. Do not hide overflowing content or impose a fixed
content height. The Explore modal retains its scrollable viewport; background-page
scroll locking must not prevent scrolling inside it. Math and Transformer retain
their existing scrollable layouts. Cross-device fit, zoom, focus visibility and native
dialog behavior require manual browser review.

## Native range-input presentation

- `src/styles/global.css` owns visible range geometry: a straight 8px neutral track, a square-cornered 20 × 28px blue thumb, and a 44px input hit area. Track boundaries use the existing secondary-text token so the input extent remains identifiable. No gradients, decorative shadows or rounded ends are used. Visualization dimensions are unchanged.
- WebKit pseudo-elements cover Safari/Chromium; Mozilla pseudo-elements cover Firefox. All three engines use a neutral track and blue thumb; Firefox's native progress segment is transparent so it does not add a filled-track difference. No gradient/shadow fill workaround or JavaScript value copy is used. `--range-color` can carry an existing mathematical semantic token.
- Hover darkens the thumb, active dragging uses dark ink, disabled controls use the muted token and shared reduced opacity, and keyboard focus uses the shared neutral thumb/label treatment. Native values, min/max, step, event handlers and keyboard stepping are unchanged.
- Checkboxes retain native checked semantics and platform glyphs, with blue accent, a 20px visible box and a square-corner preference. Platform checkbox rendering can vary. Selects and number inputs retain square corners, essential 1px boundaries, native arrows/spinners and the shared focus treatment; they were already consistent and need no replacement controls.
- These are source-level standards for retained controls. Range-input rendering, actual focus/touch behavior and responsive wrapping require browser review; Movement no longer uses ranges. Physical browser tests of retained laboratories are deferred until their educational integration. Unit tests and builds do not establish cross-browser visual verification.

## Directional controls

Use native buttons in the arrangement Up above Left / Down / Right, with DOM/Tab order
Up, Left, Down, Right. Each target is at least 44 × 44 CSS pixels, using existing flat
control surfaces, square corners and the global visible focus indicator. Accessible
names describe movement; arrow glyphs are hidden from assistive technology. Do not use
roving tabindex, global arrow handling or automatic refocusing. Movement's sliders and
keyboard disclosure have been replaced; retained laboratories keep their native ranges.
