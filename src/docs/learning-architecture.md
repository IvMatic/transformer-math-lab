# Learning architecture

Status: approved target; application implementation and content migration pending.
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

At checkpoint `c7a567e`, the site still has **Discover / Math Theory / Practice /
Transformer**. The published vector lesson has five Discover phases; its other tabs
remain placeholders. Existing exercises, reusable learning controls, preview routes
and deferred prediction/reasoning sources remain preserved.

Future migration combines Discover and Practice roles into Interactive Experience,
evolves Math Theory into Visual Mathematical Reference, and evolves Transformer into
Visual Transformer Reference. This is a mapping of educational responsibilities, not
an instruction to concatenate content or discard existing work. The current Phase 1
visual story is a useful reference, not a mandatory template for every concept.

Navigation, activity composition, content placement and state/accessibility migration
require separately scoped implementation and validation. No application behavior,
routes, tab labels or content are changed by this documentation task. See the
[Learning Experience Design System](learning-experience-design-system.md) for shared
standards and retained historical context.
