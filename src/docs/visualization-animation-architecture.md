# Visualization and animation architecture

## Math reuse — Task 05

Math extends the two existing scene/rendering families, with no change to Explore defaults
or its approved timing. `equivalentDisplacementScene` optionally accepts a shared finite
vector and three starting positions; it derives every endpoint with existing mathematical
operations and returns independent scene geometry. Optional SVG bindings/children let Math
attach the existing drag hook and local keyboard hit areas without duplicating a renderer.

The textbook starts at complete, readable figures; Replay is optional. Its local composition
reuses `useExploreReveal` and `useAnimationPlayback`, including visibility/reduced-motion
settling and cleanup. Each replay derives duration from `mathematicalMovementDuration` at
4.0 mathematical units/second, linear interpolation. The first figure's point/arrow travel
together; the second's three equivalent representatives share one normalized timeline.
Both default vectors have length √13 and movement takes about 901.388ms. Fractional (1.5,−0.5)
takes about 395.285ms; zero is static. Editing/reset interrupts replay and active capture;
hidden/closed/inert workspaces do not respond or automatically resume. Native browser and
physical-device verification remain pending. No new animation controller, per-frame live
announcements, assessment or Math-specific progression state is introduced.

## Approved animation pacing — Task 04.3 final refinement

The current standard is **constant mathematical speed**, superseding fixed-duration
movement. `src/lib/animation/mathematicalTiming.ts` exports one configurable default,
`MATHEMATICAL_MOVEMENT_SPEED = 4.0` mathematical units/second, as requested by the
owner. This supersedes the initial Step-4-derived speed √13/1.1 (approximately
3.277774 units/second); distance-dependent timing and explanatory pauses are unchanged.

`mathematicalMovementDuration(vector, speed)` implements
`durationMs = 1000 × Math.hypot(dx, dy) / speed` (division first avoids unnecessary
intermediate overflow). All interpolation remains linear, f(u)=u. Finite components
and a positive finite speed are required; nonfinite or unrepresentable results throw.
Zero displacement returns 0 and skips movement. There is no minimum-duration clamp,
distance rounding, altered endpoint or correctness-dependent timing.

| Approved example | Vector / distance | Duration from zero or on Check |
| --- | --- | --- |
| Step 2: (−1,3)→(2,3) | (3,0), length 3 | 750ms |
| Step 3: (2,4)→(2,2) | (0,−2), length 2 | 500ms |
| Step 4: (−2,3)→(1,1) | (3,−2), length √13 | 901.388ms |
| Step 5: (−2,0)→(1,2) | (3,2), length √13 | 901.388ms |
| Step 6: (1,2)→(−2,0) | (−3,−2), length √13 | 901.388ms |
| Step 7: all three authored journeys | (−2,3), length √13 each | One shared 901.388ms timeline |
| Step 8: the same three representatives | (−2,3), length √13 each | One shared 901.388ms timeline |

Every incorrect submission uses its actual immutable vector, not the correct vector.
For permitted −3…3 entries, initial nonzero moves range from 250ms (length 1) to
1060.660ms (length √18). Zero is static. Retargeting can cover a larger distance:
(−3,−3)→(3,3) in vector space takes 2121.320ms at the same speed. Durations above are
rounded only for documentation; implementation retains floating-point precision.

Preview timing uses Euclidean distance **from the currently displayed vector to the
newly selected vector**. The initial displayed vector is zero. `useDisplacementPreview`
captures presentation endpoints and their duration, resets normalized position, commits
the new configuration, then replays through the existing adapter. This ordering matters:
`useAnimationPlayback` intentionally pauses on duration changes. Replaying before that
configuration commit would strand the preview paused. No new controller/clock is added.
Selections retarget immediately, without a debounce or a jump to the old selection.

Check timing derives from the captured submission vector. `GroupBChallenge` forwards
that duration through `useExploreReveal` to the same adapter. One Step 7 submission
supplies the duration and normalized position for all three points; initial/retargeted
preview arrows likewise share one timeline and one interpolated vector. Step 8 derives
its shared duration from its mathematical scene. Step 1 direct manipulation is unchanged.

Zero/idle playback supplies a positive 1ms adapter configuration because the pure
controller requires positive durations. This is not a movement-duration floor: the
existing static-result/settlement branches skip playback for zero. Reduced motion,
hidden/closed/inert workspaces and document hiding retain their static-result and
no-automatic-resumption policies. Reset, cancellation, stale-callback guards, immutable
submissions and evaluation after movement remain in force.

Step 4's mathematical stages retain their geometry and ordering. Its point, arrow
and component reveals now use the same speed, while the independent final reading
hold remains 1040ms. One existing playback timeline maps into the pure scene:

| Phase | Distance | Duration |
| --- | --- | --- |
| Direct point movement A→B | √13 | 901.388ms |
| Directed-arrow reveal | √13 | 901.388ms |
| Horizontal guide | 3 | 750ms |
| Vertical guide | 2 | 500ms |
| Final explanatory hold | No movement | 1040ms, unchanged |
| Complete sequence | — | 4092.776ms |

All final concept figures remain visible until Replay or explicit Continue. Full
explanatory durations are never used as single-movement durations. Legacy inactive
animations and generic configurable playback defaults are unchanged.

**Rendering scale:** equal mathematical speed does not guarantee equal pixel speed.
The current numerical plane uses 25.5 SVG units per mathematical unit; concepts use
34, both in a 456-unit viewBox. At equal CSS widths, concepts therefore cover 4/3 as
many pixels per second. Responsive CSS sizing introduces another factor:
`pixelSpeed = mathematicalSpeed × coordinateScale × renderedWidth / 456`.
Review this distinction on actual desktop/tablet/mobile layouts; neither scales nor
layout were changed to compensate. Within each plane, x/y scaling remains equal.
The existing 100ms frame cap discards excess stalled-frame time, so mathematical
speed is constant per consumed playback time; wall-clock progress can slow after stalls.

Tests cover the reference speed, scaling with distance, invalid/zero inputs, equal
distance per supplied time, actual numerical entry/Check durations for all permitted
predictions, simultaneous geometry, rapid retargeting, duration-config pauses, reset,
interruption, reduced motion and SSR. Lifecycle tests use mocked React/browser APIs;
native Safari, real Strict Mode, physical touch, system motion and assistive-technology
verification remain separate. The owner approved the complete Explore experience and
final 4.0-unit pacing. Design and functionality are frozen; the
[final QA record](learning-architecture.md#explore-v22-final-checkpoint) preserves outstanding
physical-device and accessibility requirements.
Earlier fixed-duration records below are historical where they conflict with this standard.


## Conceptual discoveries — Task 04.3 (December 15, 2026)

All eight v2.2 Explore steps are now implemented. Steps 4 and 8 replace their active
v2.1 presentations without removing retained mathematical libraries or superseded
challenges. The six interactive challenges and their approved 1200ms linear preview /
Check timing remain unchanged. The owner accepted Task 04.2 and its final timing;
Task 04.3 content and final speed have passed owner visual review. Explore completion after explicit Step 8 Continue
certifies this sequence only, never Math/Transformer completion or mathematical mastery.

Step 4 uses A=(−2,3), B=(1,1): direct point motion, directed AB arrow, teal (3,0) /
violet (0,−2) coordinate guides, then ordered pair (3,−2). Guides describe coordinate
differences rather than a travelled path. The owner rejected the initial multi-topic
Step 8 presentation. Its approved replacement uses one simultaneous movement of the
three familiar (−2,3) representatives from Step 7, all in blue, on one plane. One
ordered-pair/column equation and two short paragraphs explain the same free vector
independently of starting position. Final arrows and endpoints remain visible.
The pure `equivalentDisplacementScene` shares familiar geometry with the retained
`componentsConceptScene`; the richer renderer and reversal/zero/fractional tests remain
available for future Math development, without publishing those examples in Explore.

The existing two pure scene functions and rendering families remain independent of
Explore assessment/progression. They reuse CartesianPlane, PointMarker, VectorArrow,
adaptive labels, coordinate transforms and KaTeX HTML/MathML. No Math controls, new
activity engine or additional animation system is introduced. Essential concise prose
is always available in the main reading column; figures/equations remain centered.

Automatic playback uses the existing adapters with a 100ms frame cap: Step 4 retains
5200ms; simplified Step 8 uses one 2400ms linear timeline for all three points/arrows.
The rejected 18000ms sequence is no longer active. Minimal Replay
repeats presentation only, without changing progress. Hidden/closed/inert workspaces,
document visibility, reduced motion and unavailable animation APIs settle to complete
static geometry; interruptions do not resume automatically. Zero vectors render as
points, without directional arrowheads. Animations never publish frame values through
live status regions. Natural scrolling remains available for explanations.

Automated mathematical, SSR and mocked lifecycle tests cover examples, notation,
colors, simultaneous motion, replay, cleanup and completion; retained mathematical
coverage also checks fractions and zero outside Explore. These do not
verify browser hydration/Strict Mode, actual font/label layout, native focus,
physical touch, system reduced motion, VoiceOver or forced-colors rendering. Those
checks, the touch-only non-dragging Movement alternative, formal contrast and full
accessibility acceptance remain pending. Math and Transformer remain empty.

The Task 04.1/04.2 sections below record earlier implementation boundaries; their
pending-discovery statements are historical and superseded by this section.


## Shared animated previews — Task 04.2

The final timing amendment supersedes the earlier 350ms smoothstep preview. Preview
now uses the existing Check movement's 1200ms duration, linear progress and 100ms frame
cap. Only the preview constant and display interpolation change; the submitted-point
path, reveal hook, playback controller and feedback lifecycle are unchanged. Retargeting
still starts at the committed displayed vector. Owner-reported Task 04.2 visual
acceptance was 19/19 before this timing refinement; the owner subsequently accepted the final timing.


The shared configurable predictor opts Steps 2, 3 and 5–7 into a nominal 1200ms linear arrow
preview, using `useDisplacementPreview` as a small composition of the existing
`useAnimationPlayback` adapter. Its only local state is presentation interpolation
endpoints; the selected values, immutable submission and correctness remain in the
activity reducer. No new clock, RAF loop, timer or animation controller is introduced.
Step 7 uses the same interpolated vector and one preview timeline for all three arrows.
Check stops that preview and uses one submitted-point timeline; there are no per-point
clocks or independent mutable vector states. The owner reports all 10 Step 2–3 animation
acceptance checks passed; the new two-component and multi-point states await review.

Complete numerical selections animate from the last committed displayed vector to
the newly selected vector, using the same deterministic linear interpolation as Check movement. Initial
points remain stationary and orange targets stay visible. A reversal passes through
zero without inventing a directional arrow for the zero vector. Exact transition
endpoints are preserved even after fractional interrupted frames; an initial zero
prediction remains static rather than running a meaningless loop. Label obstacles
reserve both transition endpoints for one-axis previews. Two-component previews reserve
a conservative sweep envelope using the existing collision/label primitives; labels
therefore do not follow continuously changing frames. Mathematical geometry is unchanged.

Check pauses the preview synchronously and captures the selected mathematical values,
never an interpolated frame. The existing submitted-point animation then runs and
feedback follows its completion. Reset cancels both phases and clears the preview.
Hidden/closed/inert workspaces, document visibility and reduced motion settle the
preview statically to its selected endpoint without automatic resumption. Retry with
unchanged values does not replay the preview; a changed selection retargets it.
The shared container ref is composed for both playback adapters. Cleanup and the
existing adapter's frame-generation guards reject obsolete work. Preview descriptions
retain selected values rather than announcing intermediate frame values.

Automated tests use supplied elapsed times, the real pure playback reducer and mocked
React/browser lifecycle boundaries. Native rendering, focus, Strict Mode, system reduced
motion and physical-device verification remain separate pending checks.

## v2.2 foundation — Task 04.1

The current curriculum authority is the [complete v2.2 handover](lesson-01-handover-v2.2.md).
Task 04.1 reuses the established mathematical/animation architecture for Steps 2–3.
`displacementActivity` authors fixed/editable components and readonly point/target arrays;
`displacementPrediction` derives exact preview geometry without correctness or timing.
The existing `vectorComponents` reducer captures immutable submitted positions and
correctness on Check. No new controller, registry or general activity engine is added.

The configured component renderer reuses `componentConstructionScene` for coordinate
guides and `displacementReveal` for straight submitted point motion. A complete draft
shows a blue arrow while its point remains stationary. After Check, the existing
`useExploreReveal` / `useAnimationPlayback` timeline (1200ms, 100ms frame cap) advances
actual submitted geometry. The same submitted vector can describe multiple pair results
in the data model; revised Step 7 is not authored. All math stays independent of SVG
coordinates, lesson progression and browser time. The fixed [−8,8]² domain uses one
scale 25.5 and adaptive label obstacles.

Existing submission/run guards, cleanup, hidden/closed interruption and dynamic
reduced-motion policies remain: settle to final static geometry without auto-resume,
zero displacement has no invented directional animation, and evaluation follows
settlement. Reset rejects old finish callbacks; retry retains values and restores
initial point positions. Native numerical buttons provide keyboard input; no new
point-dragging or keyboard machinery is introduced in these two numerical activities.

Only v2.2 Steps 1–3 are implemented. The two existing discovery families and Steps 4–8
remain v2.1, preserved for subsequent scoped adaptation. Math/Transformer stay empty.
Mocked lifecycle/markup tests are not native hydration, Strict Mode, browser focus,
physical touch, system motion or assistive-technology verification.

## Task 04.2 extension

Steps 5–7 use the same configuration, reducer, component predictor and single playback
adapter established in Task 04.1. All three Step 7 results reference one immutable
submitted vector. The renderer applies the same normalized position to each
`displacementReveal`; no per-point clocks, reducers or mutable positions are created.
Component guides remain coordinate differences rather than a claimed travelled path.

Fixed targets/start references are rendered before all displacement arrows, then all
moving points. Origin target B3 replaces the duplicate origin marker. Multi-point
label density requires only opt-in additional SVG gaps in the existing pure label
placer; original/default candidates retain precedence, with no mathematical or timing
change. Single-point scenes and the shared playback/dragging foundations are preserved.

All six v2.2 challenges are implemented. The earlier Task 04.1 pending boundary above
is historical for Steps 5–7; discoveries 4/8 and Math/Transformer remain unchanged.
Exhaustive numerical/frame tests and mocked lifecycle tests do not certify actual
browser Strict Mode, font/layout, native keyboard, physical touch or assistive technology.

## Historical pre-v2.2 record

The following records earlier approved requirements and implementation. Conflicting
authority, examples and status statements are superseded by the current section above.

Status: Task 02 Group A is saved at `321ac82d920c91cc3c96194a9281b410c074afcf`.
Task 03 implements Group B in the working tree for review; all eight Explore steps
are registered. Existing Group A scenes/hooks are unchanged. Math and Transformer
remain empty, and native-browser, physical-device and accessibility QA remain pending.
See [learning architecture](learning-architecture.md#current-group-b-implementation--task-03).

The pure `src/lib/math/positionDisplacementScene.ts` and stateless
`PositionDisplacementFigure.tsx` now supply discovery 1’s reusable foundation. Mathematical
parameters and progress determine movement, arrow reveal, directed AB notation and reversal.
The Explore wrapper alone supplies prose, playback and completion readiness. It uses
5200ms duration and the existing 100ms frame cap, with static complete geometry under
reduced motion or interruption. Prediction reveals retain their nominal 700ms duration.
Neither timing policy changes the shared controller. Movement uses equal scale 60 in
its new grid-free coordinate configuration; the standard displacement plane retains scale 34.
Legacy scene functions and reusable hooks remain preserved. The dated migration/history
sections below do not describe the active curriculum.

The second family uses pure `componentConstructionScene` / `componentsConceptScene`
and the stateless renderers in `GroupBFigures.tsx`. Construction reuses
`vectorConstructionScene` in mathematical coordinates, skips zero-component stages and
translates segments without changing their signed changes. The concept connects (3,−2),
notation, an equivalent arrow translated to (−3,3), (−2,0), and the zero vector, ending
with a complete static summary. The renderer owns no progression or clock.

`useExploreReveal` composes the existing playback adapter for three new challenges and
this discovery. Submission identities reject stale completion; interruption, reduced
motion, unavailable APIs and effect replay settle to final static geometry without
automatic resumption. Components use a provisional 1200ms reveal, selection/destination
reveals use 700ms, and discovery uses 8000ms, all with the existing 100ms frame cap.
Zero displacement settles immediately. These timings require physical-device review.

## Approved target and implementation boundary

Lesson 01 Curriculum v2.1 requires exactly eight Explore steps (six challenges and two
animated conceptual discoveries), a continuous six-section Math page with two shared
visualization families originating in Explore, and a continuous three-section Transformer
page. All eight Explore interfaces are implemented; Math and Transformer remain pending.
Owner visual approval does not certify the pending QA listed in the learning architecture's
Task 02 checkpoint verification record.
The [complete consolidated handover v1.0](ux-ui-engineering-handover-v1.0.md) defines
scenes, examples and acceptance criteria and is the owner's primary Lesson 01 authority.
The [chapter curriculum v1.0](chapter-01-vectors-curriculum-v1.0.md) provides supporting
context: approved chapter ordering and Lesson 01 v2.1, preliminary Lessons 02–10. Its
long-term capability list is not an engineering backlog or a prescribed API/framework.
The [source inventory](learning-architecture.md#approved-specifications) records the
remaining external sources and owner-resolved chapter/consolidated differences.
The older five-activity and 13-experience plans do not define the new curriculum.

Preserve the Astro/React/TypeScript stack, pure mathematical scene functions, uniform
coordinate transformations, SVG primitives, playback reducer/adapter, native pointer
binding, scoped keyboard interactions and applicable tests. Share mathematical scene
calculation and rendering across Explore and Math where suitable; keep prose, interaction
and educational progression outside mathematical functions. The two approved families
are “A vector describes a displacement” (A=(1,1), B=(5,4)) and “Two numbers. One vector.”
((3,−2)); extend them from Explore into Math with progressive mathematical disclosure.
Lovable remains the visual authority. No new scene registry, playback framework or
application change is introduced by this alignment.

Submitted-answer animation must demonstrate the captured operation, not a correction:
Step 5 derives the predicted endpoint from the submitted components; Step 7 derives the
submitted displacement from the chosen destination. Retain the required reference vector
separately as authored context, not a second learner state. Evaluate mathematically from
the immutable snapshot; present evaluation after its consequence is observable. Define
zero-movement/static reduced-motion and interruption cases without arbitrary directional
geometry. Bounds must not silently alter incorrect answers. Final animation timings and
Step 5 range/visibility policy are engineering decisions pending review; do not import
the rejected Stage 4 implementation or timing policies.

For Transformer, reuse numerical vector utilities where appropriate, not a 2D arrow
representation of high-dimensional embeddings. Consolidated §7 supplies the exact
synthetic token examples; at six dimensions embedding, signed bars and heatmap must use
the same values. Use its dimensions 6, 32, 128, 768 and its exact cat/dog/tree dataset;
the chapter's illustrative alternatives do not supersede them. Higher-dimensional examples
are independently defined deterministic synthetic data, not a simulated model expansion.
Signed zero-baseline bars, indexed
numerical inspection, a readable heatmap legend and keyboard/touch/noncolor alternatives
are required. The heatmap's 2D arrangement does not define representation dimensionality.
All three scientific sections remain unimplemented; no inference or model infrastructure
is authorized.

## Lovable Explore presentation — December 12, 2026

The animation controller, adapter, coordinate transformations, pointer controller and
mathematical activity reducers remain unchanged. The Explore shell, answer controls
and feedback presentation now follow the pinned Lovable reference. Immutable selected
answers still reveal for nominally 700ms; feedback and Why? appear only after evaluation.
Reset, retry, interruption and reduced-motion semantics are preserved.

The local displacement presentation configuration now uses a 456×456 viewBox, origin
(228,228) and uniform scale 34, matching the reference's coordinate spacing. Mathematical
domains remain [−6,6] on both axes; every answer's mathematical endpoints are unchanged.
Adaptive label placement uses this shared configuration. Movement retains its existing
600×360 geometry inside a square, aspect-preserving responsive viewport.

The owner's concept design correction now presents Lovable's three equal translated
vectors instead of the earlier four manually selected journeys. `freeVectorConceptScene`
is a pure additional scene function: (5,3) from (−5,−5), (−2,−1), (0,2); 800ms reveals
staggered by 350ms on a 1500ms normalized timeline. A bounded inversion of the reference
CSS ease-out curve supplies progress; existing `displacementReveal` and vector addition
calculate geometry. `FreeVectorConceptFigure` renders it with the shared CartesianPlane,
VectorArrow and coordinate configuration. No CSS animation, clock or duplicate playback
state is introduced in the figure. The earlier journey scene/data and stateless
`DisplacementConceptFigure` remain preserved for later educational composition.

The Explore wrapper starts the existing adapter automatically once when visible.
Reduced motion or hidden/document interruption settles to full static geometry, with
no automatic resume and no permanently partial illustration. Effects remove visibility,
media-query and mutation listeners on cleanup; stale callbacks are ignored. Continue
pauses playback and uses the existing guarded curriculum action. There are no manual
selectors, reset or playback controls in this reference design. Tests use controlled
lifecycles and timestamps; actual browser/Strict Mode behavior still requires review.

The new action-bar callback ref measures presentation height only. ResizeObserver,
native disclosure toggle and resize handling update bottom clearance; cleanup removes
observers/listeners, and hidden zero-height measurements are ignored. Mocked cleanup
tests are not native browser/Strict Mode certification. The 1,027 passing tests across
49 files retain the mathematical and lifecycle regression suite; physical touch, browser
layout/focus, VoiceOver and formal accessibility review remain outstanding for this stage.

## Historical Group 1 integration — December 11, 2026

The following describes the pre-Lovable presentation. Its optional manual concept
controls, 440px viewBox and original palette are superseded by the saved migration
above; the pure journey function remains retained, but is not the displayed concept.

The four displacement challenges now share immutable selected-arrow submission and
700ms reveal behavior for correct and incorrect answers. Evaluation is shown only
after the submitted scene is observable. Incorrect arrows keep their actual endpoints;
return predictions validate B→A. Reset/hidden/reduced-motion safeguards and generation
identities remain local to the activity; the shared playback engine is unchanged.

`displacementConceptScene` supplies pure mathematical scenes for four recognizable
examples on an optional 8000ms explanatory timeline. Each quarter reveals then holds
one example; exact quarter boundaries show the preceding complete example for manual
selection. Discrete example changes do not depict a journey between different examples.
The React explanation provides manual selection, playback and progressive labels.
Reduced motion uses complete static examples; normal visibility interruptions pause.

`displacementPlane.ts` shares fixed [−6,6] domains, origin (220,220), uniform scale 30,
a 440×440 viewBox and two-unit numerical-label spacing over a unit grid. CartesianPlane's
axis arrowheads and independent label interval are opt-in and retain existing defaults.
Adaptive A/B/O placement reserves full submitted arrow geometry, the outward reference
when returning, axes and conservative envelopes for 18-unit axis text. Original palette
and typography are unchanged. The older 420×360 placement default remains compatible.

The older Stage 3 descriptions below record the prior correct-only reveal and layout.
They do not describe the current Group 1 curriculum. Actual browser/device and AT
verification of this integration remains outstanding; mocked tests do not establish it.

## Retained stack and capabilities

Keep Astro, React, TypeScript, MDX, SVG and KaTeX. No new dependency or framework is needed.

- `src/lib/math/`: vector operations, validated uniform coordinate transformations,
  bounded tick generation, construction scenes, magnitude geometry, direction/polar
  operations, higher-dimensional projections and reusable displacement geometry.
- `src/components/visualization/`: CartesianPlane, VectorArrow and PointMarker.
- `src/lib/animation/playback.ts`: pure playback state transitions.
- `src/hooks/useAnimationPlayback.ts`: browser playback adapter.
- `src/lib/interaction/coordinateDrag.ts` and `src/hooks/useCoordinateDrag.ts`: validated
  client-to-SVG-to-mathematical conversion and pointer lifecycle.
- `src/components/interactive/DirectionalControls.tsx`, `src/hooks/useDirectionalKeyboard.ts`
  and `src/lib/interaction/directional.ts`: stateless buttons, scoped key lifecycle and
  pure Cartesian displacement intent. The parent owns position, constraints and reset.
- `src/components/animations/VectorConstruction.tsx`: parameter-driven rendering adapter
  for the three-stage pure construction scene. Required `vector`, optional coordinate
  and domain configuration; the caller must fit geometry to its SVG viewport. Parameter
  changes pause playback and preserve normalized position. The adapter retains 4500 ms
  duration and explicit 100 ms frame cap; it is not published as lesson content.
- Generic exercise validators, typed configurations, mathematical inputs, feedback,
  hints and question disclosures remain available without authored lesson banks.

## Separation of responsibilities

1. Mathematical scene functions deterministically calculate geometry from parameters
   and normalized timeline position. They contain no React, DOM, timing or SVG coordinates.
2. The pure playback reducer owns one timeline position in [0,1] and playback status.
3. The React adapter manages animation frames, visibility, motion preferences and cleanup.
4. Rendering converts mathematical positions through shared transforms to SVG primitives.
5. The parent experiment owns constraints, mathematical state, controls and approved actions.
6. Educational composition follows separately approved content and the owner's design.

Keep equal axis scaling for Euclidean diagrams. Validate finite inputs/results and
handle zero, undefined direction and display-resolution limits explicitly. Never round
mathematical state merely to hide a rendering failure. A nonzero vector whose screen
endpoints coincide is not a zero vector. Labels, dashed geometry and accessible
representations must complement mathematical colors.

## D016-16 — adaptive mathematical point labels

Labels are presentation geometry. Keep them associated with their objects, clear of
markers, vector shafts, arrowheads and other labels, and inside the available SVG area.
Never change mathematical positions, direction, magnitude or equal-axis scaling to fix
a text collision. Preserve existing positions when they are suitable.

`src/lib/visualization/labelPlacement.ts` is a pure, deterministic, bounded-candidate
helper. `placePointLabels(requests, { bounds, points, arrows, clearance })` accepts only
SVG user coordinates/dimensions, not mathematical coordinates or browser client pixels.
Requests provide a marker center/radius and conservative text width/ascent/descent for
a middle-anchor baseline. Results contain the baseline, full text box and a fallback
flag. Input order supplies label priority; IDs must be unique. Invalid dimensions,
nonfinite inputs and overflowing presentation geometry throw RangeError.

The ordered candidates are the existing above-marker baseline, right, left, below,
then four corners. Baselines are adjusted to fit viewport bounds where possible.
Collision checks use complete label boxes, circular marker envelopes, stroked line
segments and triangular arrowheads. Zero arrows use their directionless point envelope;
short arrows retain their full rendered arrowhead size. Earlier labels are reserved
before placing later ones. If every candidate conflicts, the first least-collision
candidate wins deterministically and is flagged. Oversized text cannot be guaranteed to
fit. This is a small local placement policy, not a general layout/physics framework.

PointMarker's optional `labelPosition` is a baseline override in SVG user units. Its
default position, rendering, mathematical transform and interaction responsibilities
are unchanged. The original Stage 3 `displacementLabelPlacement.ts` integration used
mathToSvg, a 420×360 viewBox with a four-unit label inset, and conservative
20×26 text envelopes for the existing 20-unit semibold labels (21 ascent, 5 descent).
Marker outlines and the blue point's largest focus envelope are included. Arrow
obstacles match VectorArrow's 3.5-unit shaft and 17.5-unit head length/width. These
presentation envelopes must stay aligned with the actual font and SVG styling.
The saved migration supplies the current `displacementPlane.ts` configuration
(456×456, origin 228,228, scale 34) for published displacement challenges. The older
defaults and description are retained engineering history, not current canvas sizing.

Discover uses the intended complete A→B arrow, not the current reveal frame. Its layout
is memoized by challenge, movement phase and mathematical point, so ordinary playback
frames do not recompute or move labels. The vertical initial A label moves to the side
of the shaft. Dragging may update placement when the moving point obstructs a label;
the reveal's endpoint and existing 700 ms/reduced-motion lifecycle stay unchanged.
The earlier journey concept memoized placement per selected example; the current
free-vector concept has no point labels or example selectors. Unlabeled answer tiles
retain their authored mathematical geometry.

Original Stage 3 inspection: Movement had no labels and displacement planes hid
axis/numerical labels. Current displacement challenges show complete Cartesian planes;
the free-vector concept uses reduced labeling matching Lovable. CartesianPlane uses
fixed tick/axis offsets; VectorArrow uses a fixed endpoint
label offset. Retained, unmounted DraggableVector, VectorLaboratory, VectorConstruction
and HigherDimensionalVectorLaboratory use these or explicit component-label positions.
They can have other context-specific overlaps (for example an above-end label on a
downward shaft or coincident basis/result labels). They are not migrated automatically:
their axes, projections, longer text and independent views need scene-specific obstacle
and dimension inputs at educational integration. No currently published scene is added.

For future Explore/Math diagrams, transform objects once into SVG user space, supply
actual/conservative text and visible geometry envelopes, and pass returned baselines to
PointMarker. Include all relevant nearby objects and use the final geometry for an
animated reveal. Do not mix client pixels with SVG units or use a mathematical domain
as viewport bounds. The helper does not measure fonts, model arbitrary curved paths,
move mathematical objects, add leader lines or guarantee a collision-free solution in
crowded scenes. Conservative rectangles may move some labels more than necessary.
Geometry/SSR/mock tests do not establish physical-browser readability. The owner reports
12 passed, zero failed and zero pending D016-16 final targeted checks covering geometry,
notation, label readability, animation stability, responsiveness and existing interactions.
See the [Stage 3 closing record](learning-architecture.md#task-016-stage-3-closing-verification-record)
for the separate earlier rounds and educational confirmation. Font fallback, broader
browser/device coverage and assistive-technology review are not certified by these checks.

## Playback and interaction contract

- Play/resume advance from the current position; pause freezes it. Play at completion
  does not restart. Replay restarts explicitly; Reset returns to the beginning paused.
- Finite seeking clamps to [0,1] and pauses. Manual steps sample authored timeline
  boundaries through the same controller. Seeking away from the endpoint clears completion.
- The first animation-frame timestamp after starting establishes a new baseline.
  Subsequent monotonic timestamps supply elapsed milliseconds; clocks do not live in
  the pure reducer. Full elapsed time is default. Optional `maxFrameMs` discards excess
  elapsed time; this policy depends on frame partitioning and is not mandatory globally.
- At most one frame is scheduled per adapter. Pause, completion and unmount cancel work.
  Cleanup, effect reconnection and parameter/configuration changes must not leak callbacks.
- Document hiding and hidden containing elements pause without resetting position;
  visible re-entry never automatically resumes. Hidden time does not advance scenes.
- Dynamic reduced-motion preferences pause and suppress continuous playback while
  retaining manual seeking, stepping and static scenes. CSS alone cannot stop a JS loop.
- Automatic submitted-answer feedback composes this adapter without playback controls:
  both correct and incorrect submitted arrows start once, while hidden/closed/inert or reduced-motion
  interruptions seek to the final mathematical scene. This local authored policy leaves
  the generic pause/preserve/no-auto-resume contract unchanged. Mathematical correctness
  and lesson completion never depend on playback. See [Stage 3 feedback](learning-architecture.md#d016-13--animation-driven-mathematical-feedback).
- Pointer state tracks one active pointer, captures/releases safely, cancels interrupted
  interactions and re-reads the screen transform for responsive SVG resizing. Experiments
  retain their snapping/clamping policies outside coordinate transformations.

The approved input methods are direct manipulation, physical keyboard controls,
touchable directional controls and future numerical coordinate entry. The first three
are available as shared capabilities; Movement currently composes direct manipulation
and physical keys only. Numerical entry's earlier Task 017 schedule is historical;
the consolidated handover now defines its lesson use, with implementation pending. Keyboard listeners
belong to an activity/dialog, never a global manager, and must leave other controls and
inactive workspaces alone. See the [learning architecture](learning-architecture.md).

### Native SVG movement binding (Task 015.3.2)

Attach both `svgRef` and `handlers` from `useCoordinateDrag` to the same SVG.
The stable callback ref tracks its committed element. A layout effect installs one
local bubble-phase `pointermove` listener with default options; it performs actual
movement through the existing coordinate drag controller. Its adapter copies the
required native event fields explicitly and supplies the bound SVG as `currentTarget`.
React handlers retain pointer down/up, cancellation and lost capture. The returned
handlers deliberately omit `onPointerMove`, so movement has one processing path.
Movement retains its parent-owned hit-area filter for pointer down. DraggableVector
and VectorLaboratory attach the same ref without changing their start policies.

Committed options remain in a ref, keeping callbacks/configuration current without
rebinding on ordinary rerenders. Element replacement, ref detachment and unmount
remove the exact listener and dispose capture without scheduling dragging-state updates
from cleanup. Setup clears stale dragging status, including effect replay. A disposed
listener ignores late calls. Window blur and document-visibility listeners belong to
the SVG's owning document/window and are removed with the binding. Existing consumer
hidden-workspace cancellation, mathematical state, snapping, bounds and touch-action
CSS remain unchanged. No empty listener, global pointer handler, browser detection,
Touch Events fallback, focus change or gesture suppression is introduced.

Physical iPhone Safari experiments found that dragging failed without instrumentation,
but worked with a single local native `pointermove` listener, including an empty
bubble-phase listener with default options. Removing that listener restored failure;
Inspector alone, logging, timers and measurements were not necessary. This establishes
a registration-dependent symptom, not the internal Safari/WebKit cause. The implemented
listener now owns real movement processing. Subsequent physical acceptance of Movement
passed on iPhone (14/14), iPad (14/14) and MacBook Safari (14/14), as reported by the owner.
Touchscreen checks ran without Inspector or diagnostic scripts. The binding resolves the
defect on the tested devices; the internal engine mechanism is still unconfirmed.
The [Task 015.3 record](learning-architecture.md#task-0153-verification-record) includes
the keyboard and visual/zoom results, bringing the manual total to 62/62.

## Composition and verification limits

Use existing MDX and local React composition. Separate Astro islands do not share local
React state. Preserve accessible native controls, focus, nonvisual alternatives and
reduced-motion behavior. Do not announce every animation frame.

Pure tests validate mathematics and deterministic transitions. Hook/interaction tests use
controlled timestamps, retained hook slots and mocked browser boundaries. These do not
establish actual React hydration, native capture, observer/event scheduling, Strict Mode,
modal focus, touch or assistive-technology behavior. Movement's scoped physical checks
complement these tests, not replace browser-based integration automation or actual
Strict Mode verification. DraggableVector and VectorLaboratory remain unmounted; their
physical browser testing is deferred until educational integration. VoiceOver is
owner-deferred; formal contrast measurements and comprehensive WCAG 2.2 AA verification
remain outstanding. The unrelated Safari Console syntax error remains unresolved.

Avoid scene graphs, global animation managers, event buses, symbolic parsers, generated
code execution and AI infrastructure. New mechanisms need a concrete approved use case.
