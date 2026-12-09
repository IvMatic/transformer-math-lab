# Learning architecture

Status: structural reset and lesson entry implemented. Explore contains only the
approved first Movement activity; Math and Transformer remain empty.
The owner's approved handwritten design guides the architecture. Permanent workflow:
**Think → Design → Build → Verify.** Do not independently invent layouts, features or content.

## Navigation

Transformer Math Lab → Subject → Topic → Lesson → Explore / Math / Transformer.

- `/`: Transformer Math Lab, linking to Linear Algebra.
- `/learn/linear-algebra/`: subject, linking to Vectors.
- `/learn/linear-algebra/topics/vectors/`: topic, linking to What Is a Vector?
- `/learn/linear-algebra/vectors/`: lesson with three simple entry buttons.
- `/learn/` remains a redirect to `/`.

Minimal lesson frontmatter remains in the existing Astro content collection so the
lesson route and navigation stay valid. The dynamic route uses that metadata, not MDX
lesson bodies. There is no new curriculum framework or alternate routing system.

## Workspaces

`LearningWorkspace.tsx` provides three dedicated native modal frames on the existing
lesson page. A close control at the top left returns to that page and restores focus
to the appropriate entry button. Escape also closes the active frame. Other page
content is inert while a native modal is open. Only one frame is open at a time;
frames remain mounted behind hidden attributes. No persistent progress is implemented.

- **Explore:** centered heading, thin horizontal progress bar and Activity 01 — Movement.
  Drag the blue point to the orange point, use Check for feedback, or Start over.
  Physical arrow keys provide an alternative to dragging. There is no Previous
  control because no previous activity exists. The Stage 2 lesson-local coordinator
  measures progress against five approved activities: zero initially, one after a
  successful Movement check, and zero again if that submission is invalidated.
  No subsequent activity interface or final completion screen is currently connected.
- **Math:** heading, vertically scrollable area for future mathematical visualizations,
  explanations, formulas, derivations and animations, plus a Back control.
- **Transformer:** heading, vertically scrollable area for future computational examples,
  mathematical explanations, visualizations and animations, plus a Back control.

The frames use the existing typography, colors and flat controls, with natural content
height and scrollable viewport overflow. Without JavaScript/native dialog support,
entry and return links provide in-page access to the same frames. Movement renders its
initial two-point field and instruction; manipulation and Check require JavaScript.
Math and Transformer contain neutral empty-state messages only.

## Explore activity composition

**One screen, one activity.** An activity should normally fit the available viewport
without unnecessary vertical scrolling. Keep Close, the heading and progress,
instruction, visualization, relevant controls, feedback and bottom navigation visible.
Use flexible, viewport-aware visualization sizing, not a fixed-height content box.
Small screens, landscape orientation, enlarged text and activity-specific controls
may require scrolling; never clip content or disable that necessary access.

`ExploreActivityLayout.tsx` provides presentation for an instruction, visualization,
optional controls, shared feedback and bottom navigation. The primary action is
horizontally centered; Previous is bottom left only when a previous activity exists.
The activity owner supplies a **Check** callback for a challenge or **Continue** for
a short visual/animated explanation. Navigation remains independent of mathematical
validation. No answer or correctness requirement is imposed by the layout.

Short visual explanations may appear between interactions; detailed mathematical
explanations belong in Math. All activity types participate in the same lesson
sequence and progress system, rather than maintaining separate explanation/challenge
progress. Only Movement's interface currently exists. The lesson-local sequence
foundation below supplies progress without exposing unfinished activities.

`ActivityFeedback.tsx` presents unanswered, correct and incorrect states. Activities
own the contextual messages and validation; the component owns status wording, colors
and a polite, atomic status region. It reserves a two-line feedback slot to reduce
layout shifts, growing naturally for longer text. It never announces changing position
values or moves focus. Both correctness states include visible words, not just color.

## Movement activity implementation

`VectorLessonWorkspaces.tsx` registers only `MovementActivity` with the lesson-local
`VectorExploreSequence`; it introduces no universal activity framework or cross-island messaging. Local state
holds one point and a submitted feedback flag. Dragging, arrow keys and reset use
the pure reducer in `src/lib/activities/movement.ts`. Any edit clears feedback; only
Check evaluates, with unlimited attempts. Close/re-entry keeps the same mounted activity.
Hidden ancestors cancel capture, and late hidden pointer updates are ignored.

The field has two PointMarkers, no grid/axes/arrows/notation, and a ring distinguishing
the stationary destination beyond color. Internal Euclidean coordinates are bounded to
[-4,4] × [-2,2], quantized to tenths for pointer/keyboard synchronization and rendered
with equal scale. Check accepts center distance ≤ 0.3 units (16.5 SVG units), plus an
eight-ulp input-scale allowance for decimal boundary arithmetic. No coordinates or
formula are shown to learners. Feedback is announced only on Check, not continuous
movement. The shared hook now binds movement directly on the SVG; React retains the
other pointer lifecycle handlers and Movement retains its hit-area filter. See the
[native movement binding contract](visualization-animation-architecture.md#native-svg-movement-binding-task-01532).
The owner's iPhone experiments reproduced a dependency on native listener registration;
the internal Safari/WebKit cause remains unknown. Subsequent owner-reported acceptance
confirms that the native binding resolves the touchscreen dragging defect on the tested
iPhone and iPad. See the [Task 015.3 verification record](#task-0153-verification-record)
for the completed desktop, keyboard and visual checks and the approved limitations.

Movement uses the shared activity layout. Its unchanged 600 × 360 SVG viewBox and
coordinate transformation retain equal scaling. Presentation width is now limited
by available width and a height budget of `clamp(11rem, 36dvh, 20rem)` (with a `vh`
fallback), giving a desktop maximum width of about 533px at a 16px root size, instead
of 600px. Start over sits directly below the field; D016-10 removes the permanent
directional panel and its spacing. Short viewports may scroll naturally. The bounds,
tolerance, pointer capture and hidden-workspace cancellation are retained.

## Approved interaction methods

Use four complementary methods across future mathematical activities:

1. Direct manipulation with mouse, touch or pen.
2. Physical keyboard controls scoped to the active activity.
3. Touchable directional controls using native accessible buttons.
4. Numerical coordinate entry, deferred to **Task 017 — Cartesian plane activities**.

Movement now uses direct manipulation and physical arrows only, as selected by the
owner for D016-10; no disclosure or alternate button panel is added. Reusable
DirectionalControls and its tests remain available for other environments. No
CoordinateInput or new activity is introduced. All input methods update one authoritative mathematical state; rendering
and feedback derive from it. Numerical entry must eventually use the same validated
updates rather than a second coordinate state.

`DirectionalControls` is stateless: `onMove(displacement)`, configurable positive finite
`step` (default 1 mathematical unit), optional group label and description ID. The pure
`src/lib/interaction/directional.ts` maps directions/keys to signed Cartesian displacements.
The parent applies its bounds and quantization. Choose a step compatible with that policy:
Movement configures keyboard movement at 0.1 units, retaining its existing tenths.
Its reducer's `translate` action adds the displacement to the latest state, then uses the
same validated constraint function. Batched/repeated actions do not use a stale position.

`useDirectionalKeyboard` attaches one listener to the containing dialog, or to the
standalone activity when no dialog exists. It never listens on document/window. Existing
initial dialog/heading focus therefore enables arrows as soon as Explore opens. Arrows
also work while a directional button is focused. Text/editable controls, other native or
ARIA interactive controls, modified/composing/already-handled keys, nested dialogs,
closed/hidden/inert activities and background documents are excluded. Check, Start over
and Close keep their normal keyboard behavior. Tab, Shift–Tab, Enter, Space and Escape
are not intercepted. The optional `keyboardTargetRef` allows arrows on the activity's
explicitly configured focusable mathematical object without intercepting other controls.
Movement uses its existing blue-point SVG group (`tabIndex=0`), with a local visible
focus indicator and relative destination description. The field uses group semantics
so that its focusable point is represented as an interactive descendant. The broad
activity wrapper has no tabindex. The hook changes no focus and cleans up its listener on unmount;
only handled movement arrows prevent scrolling. Reopening retains position.

The parent cancels active dragging before directional updates. Buttons use one native
click activation per move (including touch and Enter/Space), without custom hold timers.
Physical key repeat supplies repeated displacements. The destination's relative position
remains available as non-live descriptive text for assistive technology.

## Task 016 Stage 2: lesson-local sequence foundation

`src/lib/activities/vectorExploreSequence.ts` defines the approved order: Movement,
Discover displacement, Describe displacement, Different paths, same displacement,
Back to the beginning. It reuses the four displacement activities' IDs/titles without
copying challenge data. The pure reducer owns only an active index, current submission
readiness and a restart identity. Earlier activities form a completed prefix. Current
readiness adds one to that count; editing/reset can remove that current contribution.
Progress always uses the five-activity denominator, regardless of registered interfaces.

Activities retain their mathematical state and validation. The explicit local contract
is `onCompletionChange(completed)` and optional `onContinue()`. Movement derives its
report from checked feedback; reaching the destination alone is not completion. An edit
or Start over reports false. Completion never automatically advances. A separate Continue
requires current success and an implemented next interface (or the final completed activity).
Movement without a usable Continue retains its existing Check behavior, including standalone use.

`VectorExploreSequence.tsx` renders through the existing `LearningWorkspace`. The shell's
optional `exploreProgress` prop is presentation only; no lesson logic lives in the shared
shell. Only the active activity interface is mounted. Close/re-entry preserves its key
and local state; forward advancement replaces it, allowing interaction cleanup. Activity
identity guards reject stale completion/advance callbacks, and a run identity also rejects
callbacks retained before a final lesson restart. There is no backward control, selection
menu, storage or global progression store. Reset belongs to the current activity.

The coordinator guards advancement in hidden/closed workspaces and background documents.
After a usable transition/restart it focuses the existing Explore workspace heading
without scrolling; the broad activity group has no tabindex or focus outline. Initial
entry/exit focus remains owned by the workspace. Existing hidden-parent drag cancellation and native
pointer infrastructure are unchanged. Final completion requires successful completion and
explicit advancement through all five activities; restart then remounts Movement with a
fresh identity and zero progress.

Only Movement is registered in the published lesson at this intermediate stage. A correct
check may show one of five activities completed, but exposes no nonfunctional Continue,
unfinished screen, or lesson completion. The other interfaces start in later stages.
Lightweight test-only interfaces exercise the full sequence and restart. These controlled
hook/lifecycle tests do not establish native browser focus, touch or React DOM scheduling.

## Task 016 Stage 2 verification record

The project owner reports the following manual verification history. These scopes overlap;
do not sum them into a cumulative acceptance result or treat the targeted checks as
completion of the earlier broader checklists.

| Manual verification stage | Passed | Pending |
| --- | --- | --- |
| Stage 2 | 25/32 | 7 |
| Stage 2.1 | 23/24 | 1 |
| Stage 2.2 final targeted verification | 10/10 | 0 |

The final targeted verification had zero failed checks. It confirmed no unwanted focus
rectangles across navigation pages/workspaces, clean mouse/touch interaction, preserved
Tab navigation with distinguishable keyboard cues, physical arrows, mouse/touchscreen
dragging, reset/validation/progress, Escape/closing/reopening/focus restoration, and
desktop/mobile/zoom usability. These are owner-reported browser results, distinct from
automated tests and not a claim of complete Task 016 acceptance.

Outstanding limitations:

- A touch-only non-dragging alternative remains outstanding for T016-07.
- Forced-colors rendering, VoiceOver and formal accessibility compliance remain unverified.
- Complete five-activity progression/restart is verified using test fixtures, not completed
  learner-facing activities.
- All four displacement activity interfaces remain unimplemented; only Movement is connected.
- AI tutor functionality remains outside Task 016.

## Engineering boundaries

Preserve pure mathematics, coordinate transformations, rendering primitives, playback,
pointer interactions and generic exercise infrastructure. Retained laboratories and
animations are library components, not automatically published curriculum. The vector
construction renderer accepts mathematical parameters rather than a fixed lesson example.
General displacement/reveal/translation-bound calculations live in `src/lib/math/displacement.ts`;
obsolete variation banks and former lesson-specific reducers were removed during the reset.

Mathematical state stays separate from SVG/client coordinates, timing and presentation.
Future approved activity composition must preserve mounted state, pause hidden animation,
cancel hidden pointer interaction and provide keyboard/nonvisual alternatives. The
existing hooks retain their visibility and reduced-motion policies. Do not build an
activity specification language, event bus or new interaction framework for empty frames.

## Reset and verification boundaries

Obsolete lesson bodies, authored exercises, phase/tab navigation, previews and content
archives were removed under the approved cleanup plan. Their previous implementation
is preserved by Git checkpoint `3e37765`; no archive copies remain in the active app.
The old phase/activity/tab fragments are retired. The four page routes remain unchanged.

Generic tests were decoupled from removed lesson banks. Pure mathematical and engineering
coverage remains; obsolete educational and architecture-specific tests were removed or
replaced. Mocked lifecycle tests cover contracts, not actual native dialog focus/inertness,
hydration, event ordering, physical touch, VoiceOver or Strict Mode scheduling. The scoped
manual results below complement those tests; they are not comprehensive browser or
accessibility certification. New curriculum requires a separate approved
Think → Design → Build → Verify cycle.

## Task 015.3 verification record

The project owner reports **62/62 manual checks passed for the Task 015.3 baseline**:

| Manual verification | Result |
| --- | --- |
| Physical iPhone | 14/14 passed |
| Physical iPad | 14/14 passed |
| MacBook Safari desktop regression | 14/14 passed |
| Keyboard accessibility | 11/11 passed |
| Visual accessibility and browser zoom | 9/9 passed |
| **Total** | **62/62 passed** |

Physical touchscreen acceptance was performed without diagnostic scripts or Web
Inspector. The native SVG `pointermove` binding resolves the reported defect on the
tested devices. The exact internal Safari/WebKit mechanism remains unknown. The shared
coordinate drag controller, coordinate conversion and authoritative mathematical state
are preserved; no empty diagnostic listener or alternate touch implementation is used.
These historical results are separate from the Task 016 record above and must not be
combined with it. Outstanding accessibility verification remains explicitly listed there.

Approved verification boundaries:

- VoiceOver testing is explicitly deferred by the project owner. Keyboard and visual
  checks do not establish assistive-technology behavior.
- DraggableVector and VectorLaboratory are retained library components, not mounted in
  the active lesson or exposed by current preview routes. Their physical browser tests
  are deferred until educational integration; Movement acceptance does not certify them.
- Formal rendered-interface contrast measurements and comprehensive WCAG 2.2 AA
  verification remain outstanding. Existing source-level palette calculations and the
  visual/zoom checks do not establish full compliance.
- Mocked lifecycle tests remain distinct from real React DOM/Strict Mode integration.
  Browser-based integration automation and broader browser/device coverage remain
  technical debt, not completed by these scoped manual checks.

The previously reported Safari Console SyntaxError remains unattributed and is a
separate unresolved investigation; it is not claimed to be fixed by these controls.
