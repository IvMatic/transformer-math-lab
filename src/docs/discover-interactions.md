# Discover interaction boundaries

Architecture status: the [three-tab shell](learning-architecture.md) is implemented
under [ADR 001](adr/001-three-tab-learning-architecture.md). Discover refers to the
retained guided investigations, not a separate current tab. Further content development
remains pending.

## Current Phase 1: visual discovery

The published position-and-displacement phase is a concise visual story followed by
one live mathematical workspace. It does not opt into separate Introduction/Predict/
Investigate/Understand navigation. The existing phase-level Previous/Continue controls
and all three learning tabs remain freely accessible. Phases 2–5 are unchanged.

`DisplacementIllustration` renders original static SVG scenes for a position, a
displacement, its horizontal/vertical components and equal translated representatives.
The diagrams use shared CartesianPlane, VectorArrow, PointMarker, coordinate transforms
and vector operations. They are teaching examples, not copies of live experiment state.
Axes have equal unit scaling; reference arrows are dashed and translated arrows solid,
consistent with the live experiment. Static figures have accessible descriptions and
captions, no client directive and no decorative card surfaces.

`DisplacementExplorer.visual` selects the compact presentation. Its existing viewBox,
Cartesian transform, mathematical bounds, snapping, pointer capture and sliders remain
unchanged. The main surface has direct manipulation, native sliders, Q − P and a concise
observation. Coordinates and preset actions are in a closed native disclosure. Reset
restores the original mathematical state. Visual and sequential presentation cannot be
combined. Default presentation remains available for existing consumers.

## Mathematical state, observations and approved actions

P is the sole mathematical state. Q is derived as P + (3,2). Every preset cancels
active dragging and dispatches the existing `set` action through `displacementReducer`.
It validates finite inputs, clamps to [−4,2] and snaps to integers. Sliders and pointer
input use the same validation policy. No selected-preset state or cached endpoint exists.
Mounted phase/tab hiding preserves experiment state and cancels active dragging.

Presets are immutable typed data in `src/lib/learning/displacementGuidance.ts`: a stable
ID, a label and numeric `parameters.start = {x,y}`. Approved IDs are `start-at-origin`,
`end-at-origin`, `negative-start` and `positive-start`. Unknown IDs cause no updates.

The pure educational observation selector is separate from the reducer and presentation.
Precedence is start at origin, end at origin, both starting coordinates negative, both
positive, then general invariance. Zero coordinates do not count as positive or negative.
The compact wording reuses this selection and avoids repeating the final conclusion.
Observations are readable text rather than live announcements; coordinate updates are
not announced during continuous dragging. Visual examples do not establish a proof.

## Optional Explore Further

`ExploreFurther<ActionId>` accepts immutable typed question sets with stable set/question
IDs, text, explanation and optional approved `actionId`. The six authored questions live
in `src/components/lessons/vectors/content/displacementExploreQuestions.ts`. The parent
passes its local preset handler; authored content contains no callback or executable code.

Phase 1 renders the question component in a closed Explore Further disclosure after the
equal-displacement illustration. It stays in the same React island as the experiment so
it can share the existing action callback without an event bus or second vector state.
Opening explanations and Show more questions never request an action. Native disclosures
and local set/expanded-question state remain independent and mounted through navigation.

Only explicit Try in the experiment activation applies a preset. In visual mode the host
opens the coordinate readings, focuses the existing workspace and scrolls it into view,
providing a visible result for the requested action. It does not apply a stale action to
a hidden experiment. Native details open state is presentation only; no mathematical
state is duplicated. Missing callbacks/references produce no Try control.

## Preserved educational sources and reusable infrastructure

The authored prediction, its stable ID `position-displacement-translation`, option IDs,
feedback and progressive hints are preserved in
`src/components/lessons/vectors/deferred/DisplacementPrediction.mdx`. The original reasoning,
equations, translation-invariance proof, reflection and Key idea are preserved in
`src/components/lessons/vectors/deferred/DisplacementReasoning.mdx`. These named sources
are outside the lesson collection and pages, and are not imported by the published lesson.
They need future editorial integration before later Interactive Experience or Visual Mathematical Reference publication;
neither environment is implemented by retaining them.

DiscoverPrediction, ProgressiveHints, DiscoverSection and KeyIdea remain reusable.
Prediction configuration is read-only text/data: stable prediction ID, question, uniquely
identified options with configurable feedback, and optional hints. Selected option ID is
local interaction state; React's unique radio group identity is distinct from educational
IDs. The current Discover phase does not render or hydrate that prediction.

Optional sequential navigation remains supported by LessonNavigation and its existing
controller for future justified uses. Its direct step controls, one remembered step per
phase and existing footer behavior are retained, along with DisplacementExplorer's legacy
sequential composition. Phase 1 no longer enables them. No reusable infrastructure was
removed to simplify the visible experience.

## Rendering precision and verification debt

VectorArrow distinguishes exact mathematical zero from finite nonzero vectors whose
components disappear in endpoint addition or SVG conversion. It retains any resolvable
segment and explains partial precision through an SVG title. If both screen endpoints
coincide, it omits the line and arrowhead and displays a nonzero/unresolved notice;
it does not substitute the zero-vector point. These are presentation outcomes, not
rounding, clamping or changes to mathematical state. Invalid configurations, nonfinite
inputs and overflowing endpoints still throw. This is a floating-point coordinate
limit, not a general test of pixel visibility at every responsive size.

VectorLaboratory also exposes the precision limitation and original components in
readable text. Its results use the same live-region policy as DisplacementExplorer:
announcements are off during dragging and polite when dragging ends or keyboard
controls change state. Actual screen-reader announcement behavior still needs testing.

The developer completed Safari desktop and responsive browser checks before these
pre-checkpoint corrections. No physical touchscreen verification or full accessibility
compliance is claimed, and those checks do not verify these later corrections.
Mocked hook/DOM tests cover handlers and contracts; they do not establish React
hydration, native disclosure event timing, pointer capture, focus or mounted-state
retention in a real browser. Future browser-based integration tests remain technical
debt, especially for navigation during a drag and state preservation across tabs.

## Future assistant boundaries

A future specialized assistant could propose approved illustration kinds, question
configurations and approved experiment-action references. Before learner-facing use,
these require structural validation, approved-ID checks and mathematical review: valid
shapes do not prove content correct. Reuse the established visual language, deterministic
mathematical functions and validated interactions. Never execute arbitrary generated code
or change the experiment merely because content is proposed or opened.

The current implementation has original authored illustrations and curated questions only.
It adds no model API, backend, prompts, telemetry, chat interface, generated-code execution,
action registry or agent framework. See the
[Learning Experience Design System](learning-experience-design-system.md) for the permanent
visual-first principles and distinct educational identities.
