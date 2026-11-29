# Learning architecture

Status: three-tab shell and initial existing-content mapping implemented in Task 007.6;
further educational composition and reference enrichment remain future work.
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

## Current implementation and migration boundary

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
