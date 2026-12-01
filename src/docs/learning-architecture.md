# Learning architecture

Status: three-tab shell implemented in Task 007.6. Task 007.8.2 replaces the published
vector lesson's phase presentation with an immersive workspace and three introductory
activities. Remaining curriculum and reference enrichment remain future work.
Decision: [ADR 001](adr/001-three-tab-learning-architecture.md).

Transformer Math Lab combines active mathematical learning, scientific visualization,
university-level rigor and Transformer interpretability. Visual-first mathematics is
permanent: visual simplicity must never compromise mathematical correctness.

## Three main lesson tabs

### Interactive Experience

Combine guided discovery and independent practice into a continuous sequence of diverse
activities. Progress from guided exploration toward independent understanding where
appropriate; do not impose an identical sequence on every mathematical concept.

Eventually support direct manipulation; numerical input and parameter exploration;
interactive equations and missing values; equation solving; mathematical animations
with playback and repetition; step-by-step visual constructions; pattern and sequence
completion; mathematical variations; geometric construction challenges; independent
problem-solving; and optional hints and contextual feedback. This is an educational
vocabulary, not a claim that every mechanism exists or a mandate to build them together.

### Visual Mathematical Reference

Provide comprehensive visual and mathematical explanations corresponding to the
interactive experiences: definitions, assumptions, illustrated construction steps,
derivations, proofs, mathematical variations, special cases, limitations and
generalizations. Preserve university-level depth and distinguish exact identities,
numerical approximations, visual observations and proofs. Reuse the same computations
and visualization primitives wherever appropriate.

### Visual Transformer Reference

Connect concepts to Transformer architecture, computations, representations and
mechanistic interpretability. Include accurate illustrations, numerical examples and
equations, and eventually reproducible model experiments. Clearly distinguish
hypothetical educational examples from actual model measurements; future experiments
must identify their model, inputs, parameters, methods and limitations.

## Shared engineering and authoring principles

- Separate mathematical computation from rendering and interaction. Derive each
  experiment's visuals and results from one authoritative mathematical state.
- Reuse the existing mathematical engine, coordinate transforms, rendering primitives
  and validated interactions. Preserve correctness, numerical robustness and testing.
- Treat animation as a fundamental educational mechanism, with learner-controlled
  playback and repetition where meaningful, reduced-motion support and accessible
  alternatives. Animation must communicate mathematical relationships accurately.
- Preserve Geist typography, flat rectangular controls, neutral surfaces, semantic
  mathematical colors and responsive scientific diagrams. Keep keyboard alternatives,
  readable notation and visible focus.
- Preserve reusable educational components and deferred content. Introduce new
  interaction mechanisms incrementally according to actual lesson needs.
- Future AI-assisted composition must use typed educational configuration, stable
  identifiers, validated mathematical components and approved experiment actions.
  Structural validity does not establish mathematical correctness; mathematical review
  remains necessary. This decision introduces no AI services or composition framework.

## Current immersive introduction — Task 007.8.2

Interactive Experience is a dedicated sequential workspace, entered from the normal
lesson interface. The first three activities are movement to a destination, an arrow
revealing the learner's displacement, and translation of an equivalent free vector.
No axes, formal equations or old investigations are displayed in this introduction.
Only these activities are implemented; the remaining curriculum is not implicitly migrated.

`LearningWorkspace` uses a full-window native modal dialog for background inertness,
focus containment and Escape. It covers the sidebar, large lesson heading, reference
tabs and return tile; these remain intact in the normal lesson interface after exit.
One progress indicator and Previous/Continue control the sequence. Final Continue
returns to the lesson. Re-entry retains the current activity. Content uses natural
height inside a scrolling viewport, so a small screen need not fit every control at once.

One local React owner keeps the movement's point state and derives the following
arrow from the actual endpoints. The translation activity owns only its starting
point and variation ID; both ends derive from the fixed displacement. Shared transforms,
PointMarker, VectorArrow, useCoordinateDrag and useAnimationPlayback remain authoritative.
Activities stay mounted behind `hidden` attributes. Exit, activity changes and hidden
ancestor tabs pause animation/cancel capture; playback never resumes automatically.
Changing the preceding movement resets its arrow reveal paused; navigation alone does not.

Three immutable, stable-ID variations cover right/up, left/down and vertical displacement.
Optional variation buttons reset only their own experiment; opening or revisiting an
activity does not choose a variation. The mathematical domain is [-5,5] × [-3,3] with
equal scaling. Pointer updates and native movement buttons use quarter-unit steps;
translation bounds keep both endpoints visible without changing displacement. Destination
feedback uses Euclidean distance ≤ 0.2 units. These are interaction policies, not proofs.
Spoken relative distances, native buttons, labels and dashed reference geometry provide
nonvisual and noncolor alternatives. Reduced motion retains Show whole arrow.

Before hydration (and without native dialog support), the same three activities are
inline and all readable. No separate copy of their mathematical content is maintained.
Mounted progress is session-only; reloading the page resets it. There is no scoring,
completion gate, routing framework, activity specification language or AI infrastructure.

Both reference tabs reuse their existing MDX sources in their original order, unchanged.
All five former investigations and independent exercises, including construction and
coefficient completion, remain in their existing source files but are no longer mounted
in the published Interactive Experience. Checkpoint `a922938` preserves the old composition.
Three-tab and legacy tab aliases remain valid. Old phase/individual-activity fragments
are no longer published destinations; they do not activate or revive the old curriculum.

Browser access was unavailable during implementation. Mocked navigation, hook and
dialog-boundary tests do not establish native modal focus/inertness, hydration,
observer/event ordering, Safari/mobile layout, physical touch, VoiceOver or Strict Mode
behavior. These checks remain outstanding. The deferred coefficient challenge's
nonvisual-target limitation recorded below is also preserved, not repaired by hiding it.

## Historical implementation through Task 007.6

Task 007.6 implements the three-tab shell. Interactive Experience retains all five
vector investigations and reuses TranslationChallenge, DerivationAndGeometryChallenges,
ScalingCheck and LessonCheckpoint as independent activities after the guided phases.
Visual Mathematical Reference renders the four existing shared theory fragments in
original order. Visual Transformer Reference renders TransformerConnection, including
its existing embedding explorer and equations. These are reused sources, not copies
or a claim of completed university-level reference development.

The earlier four-tab shell at `c7a567e` is historical context. Existing reusable exercises,
animations and other authored sources remain preserved. The deferred prediction and
reasoning MDX stay non-routed and await editorial integration; they are not automatically
published by this migration. The current visual story is not a mandatory activity template.

The content schema, curriculum routes, breadcrumbs, sidebar and Back to Vectors do not
change. Panels and phases stay mounted; hidden attributes preserve state and trigger
existing cancellation policies. The legacy draggable challenge now observes hidden
ancestors consistently with the newer experiments. Animation foundation code is unchanged.

Canonical slots and section IDs use the three new names. Legacy slot fallbacks and
shell-scoped tab/panel fragment aliases remain supported; old Practice fragments select
Interactive Experience. Phase IDs and the internal showDiscoverStep API remain stable.
Ordinary visits default to Interactive Experience. Old introduction-completion storage
and the deprecated rememberIntroduction prop no longer change selection; storage is
left untouched. Explicit fragments can select their destination on load/hash changes.
See [README](../../README.md) for the slot API and local review URLs.

Further activity sequencing, deferred-source placement, mathematical illustrations and
scientific reference development require separately scoped work. The historical
policies remain in the [Learning Experience Design System](learning-experience-design-system.md).


## Historical sequential workspace — Phase 2 pilot

Approved principle: **One screen. One mathematical idea. One meaningful activity.**
Use a spacious, focused workspace with one activity visible at a time, concise
instructions, centered mathematical visuals, and predictable local actions plus
Previous/Continue. This means focused composition, not a fixed-height viewport:
allow natural scrolling on small screens rather than clipping mathematics or controls.

The Vector Components pilot reuses LessonNavigation's retained optional step mechanism.
Its seven activities are visual introduction, construction animation, existing prediction,
components laboratory, active construction challenge, coefficient completion, and
mathematical reflection. The existing coefficient activity is retained as a separate
activity so no educational content is lost. No new exercise
or activity framework is introduced.

A single activity counter and progress bar replace step-selector buttons in this pilot.
The existing footer traverses activities and then phases; phase selectors and the three
tabs remain independently accessible. Other investigations are not redesigned. Separate
independent activities are temporarily hidden while the pilot phase is active, and
restored outside it, without recreating their mounted components.

Only visibility changes: islands and native inputs remain mounted, preserving answers,
hints, submitted feedback, laboratory state and animation position. Hidden ancestors
trigger the existing animation pause and drag-cancellation policies. Re-entry requires
explicit animation playback. No answer or completion gate is added. Forward/backward
activity navigation focuses the activity section; old Phase 2 heading fragments reveal
the containing activity. Direct independent-activity links and legacy Practice fragments
leave the pilot to reveal the retained independent activities. With JavaScript disabled, all content remains readable and
navigation controls stay hidden.

This was a Phase 2 implementation pilot, not completed curriculum-wide adoption.
Future adoption should follow browser and educational review and remain separately
scoped. Mocked navigation/interaction tests establish visibility and state contracts;
real focus, hydration, hidden-panel scheduling, touch and assistive-technology behavior
still require browser verification.

### Pre-migration checkpoint limitations

- The coefficient-completion challenge needs an equivalent nonvisual target
  description or accessible alternative. Its current pre-submission image description
  gives the target's quadrant but insufficient information to determine both coefficients.
- Browser verification of the sequential activity workspace remains outstanding.
  Mocked tests do not establish actual hydration, focus movement, hidden-activity
  cancellation, responsive composition, physical touch or assistive-technology behavior.

These are recorded limitations of the preserved prototype; this checkpoint does not
resolve them or implement the immersive redesign.
