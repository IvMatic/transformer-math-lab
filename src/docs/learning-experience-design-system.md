# Learning Experience Design System

Implemented shell: [three-tab learning architecture](learning-architecture.md), recorded
in [ADR 001](adr/001-three-tab-learning-architecture.md). Further content development
is incremental. The published vector lesson now uses the immersive introduction
described below. Historical sections retain the earlier four-tab authoring decision
and five-phase presentation as reference, not current published content.

Simple interface. Beautiful mathematics. Engaging interactions. Serious understanding.

**Familiar structure. Distinct learning experiences. Unique mathematics.** Learners
returning after several days or changing subjects should recognize the interface.
Mathematical discovery supplies the novelty, not an unfamiliar interface for every lesson.

The experience combines the engagement and progression of good games, mathematical
precision and the curiosity of scientific research. Progress comes from forming a
hypothesis, manipulating an object, noticing a consequence and understanding why it
occurs—not points, trophies, streaks or compulsory tasks.

[Design system](design-system.md) owns typography, colors, flat controls, spacing and
focus. [Discover interactions](discover-interactions.md) records state and action
boundaries for the retained investigation components. All target environments share
that visual system and preserve distinct purposes.

## Permanent principle: visual-first mathematics

All learning environments prioritize mathematically accurate visual communication
wherever it meaningfully supports understanding. Original mathematical illustrations,
animations and interactive demonstrations carry the visual richness; the interface
stays simple, recognizable and scientifically precise.

Visual simplicity must never compromise mathematical correctness. Preserve definitions,
assumptions, notation, scales and geometric relationships. Label coordinate projections
and dimensionality reductions explicitly. Distinguish mathematical objects from their
representations, exact identities from numerical approximations, observations from
proofs, and illustrative examples from measured model activations. Use a visual only
when it clarifies the mathematics, with accessible descriptions and equivalent keyboard
interaction where needed; animation respects reduced-motion preferences.

The shared mathematical engine and visualization primitives serve every environment.
Reuse pure vector operations, coordinate transformations, CartesianPlane, VectorArrow,
PointMarker and validated pointer interactions wherever appropriate. Within each
experiment, derive its diagrams, equations and numerical results from the same authoritative mathematical state. Keep
calculations deterministic and independently tested, separate from content and rendering;
do not introduce environment-specific copies of mathematical algorithms or coordinate logic.

The target Visual Mathematical Reference retains comprehensive university-level written content alongside extensive
original illustrations and interactive demonstrations. Visual communication supports
formal definitions, complete derivations and proofs while preserving their full rigor.
Interactive Experience combines concise visual exploration with independent problem-solving.
Text density follows the activity; it does not limit the depth of the references.
Animation is a fundamental educational mechanism, with playback and repetition where
appropriate, reduced-motion support and accessible alternatives.

These are permanent authoring and engineering standards, not claims that the remaining
learning environments or every proposed visualization already exist.

## Principles

- **Recognition over recall:** familiar labels, controls and semantic headings reveal
  where learners are and how they can act.
- **Consistency over interface novelty:** reuse established patterns for the same task.
- **Progressive revelation:** use on-demand guidance where it supports learning.
  Interactive Experience builds intuition and independence; Visual Mathematical Reference
  retains complete formal development.
  Essential assumptions and mathematical rigor must remain explicit.
- **Direct mathematical manipulation:** one authoritative state synchronizes objects,
  controls and numerical results. Preserve Euclidean geometry in diagrams.
- **Meaningful feedback:** show mathematical consequences of interaction immediately.
  Use answer evaluation and progressive hints in the appropriate problem-solving context,
  within Interactive Experience as appropriate to the concept and activity. Do not
  impose intensive assessment on every exploration or use an identical activity sequence.
- **Learner autonomy:** allow skipping, revisiting, uncertainty and direct navigation.
  Keep learning environments independently accessible and preserve learner control
  without compulsory predictions, completion gates or scoring distractions.
- **Mathematical rigor:** distinguish points from vectors, definitions from examples,
  exact identities from rounded values, observations from proofs and toy data from evidence.
- **Accessible, responsive interaction:** use native controls, keyboard alternatives,
  visible focus, readable equations and adequate touch areas. Allow natural scrolling;
  do not squeeze content into a fixed viewport height.
- **Minimal visual complexity:** neutral surfaces, semantic mathematical colors and
  concise text support a dominant mathematical workspace. Avoid decorative borders,
  shadows, gradients, redundant navigation and unnecessary cards.
- **Intrinsic engagement:** encourage curiosity and mathematical insight rather than
  artificial rewards. Interaction or activity completion is not proof of mastery.

## Historical decision: four educational identities

The earlier design separated discovery and practice into distinct tabs. This table
preserves that decision and its useful educational roles; ADR 001 supersedes the
four-tab target, not the value of these activities or sources.

| Former target / legacy tab | Earlier intended purpose |
| --- | --- |
| Discover | Minimal text, original illustrations, animations, visual storytelling and intuitive interactive exploration through direct manipulation. |
| Math Theory | Comprehensive university-level mathematical content: formal definitions, notation, derivations and proofs, supported extensively by original mathematical illustrations and interactive demonstrations. |
| Practice | Interactive mathematical challenges, predictions, construction tasks, progressive hints, answer evaluation and intensive independent problem-solving for mastery development. Practice should have the greatest density and variety of problem-solving interactions. |
| Transformer | Interactive computational visualizations, mathematical applications and reproducible scientific experiments, with clear assumptions and evidence. |

The implemented tabs remain independently accessible. Previously, predictions and
answer evaluation were assigned primarily to Practice and formal reasoning to Math
Theory. Under the approved target, discovery and practice activities share Interactive
Experience; formal development belongs in Visual Mathematical Reference, and applied
Transformer content in Visual Transformer Reference. The shell migration is implemented; further content development is pending.

## Current reference: immersive introductory workspace

Task 007.8.2 applies **One screen. One mathematical idea. One meaningful activity.**
to the published vector introduction. Enter from the normal three-tab interface;
inside the workspace show a compact exit header, one activity counter/progress bar,
centered instructions and mathematical interaction, and one Previous/Continue footer.
The normal sidebar, tab bar, large heading and return tile are outside the modal workspace.
Allow scrolling on small screens; never clip controls to enforce a single-screen ideal.

Start with movement, then represent the learner's displacement with an animated arrow,
then translate equivalent arrows. Keep axes and equations out of these first activities.
Native movement buttons and equivalent spoken scene descriptions accompany pointer
input. Labels, filled/outlined points and solid/dashed arrows carry meaning beyond color.
Optional curated variations are local actions, not a second navigation hierarchy.
Exit and re-entry retain mounted state; hidden interactions stop and animation requires
explicit playback. Manual reveal supports reduced motion. Before hydration, the same
activities remain readable inline. Browser/assistive-technology verification is outstanding.

The first three activities are the current scope, not a new mandatory template for all
mathematics. Old investigations, exercises and their content remain authored sources;
they are not displayed solely to preserve previous implementation work.

## Historical reference: visual discovery in Phase 1

Phase 1 is a lightweight illustrated journey. Its default reading flow is:

1. A point marks a position.
2. An arrow between two points represents displacement.
3. Horizontal and vertical legs show the movement's components.
4. The learner directly manipulates the existing translation experiment.
5. Equal arrows at different positions communicate the intuitive conclusion.

Use short explanations and captions beside original, mathematically accurate graphics.
The illustrations and interactions supply richness; avoid decorative cards, repeated
headings, long introductions, excessive whitespace and formal exposition on the main
Discover surface. Essential assumptions remain explicit: here the picture uses a fixed
orthonormal Cartesian basis with equal unit scales in a two-dimensional Euclidean plane.
The arrow model does not assert that every abstract vector is a geometric arrow.

The experiment remains central. Direct manipulation, native coordinate sliders, the
essential displacement result and a short contextual observation are visible. Detailed
P/Q readings and preset actions remain available through progressive disclosure. Keep
Explore Further optional and collapsed by default; its curated explanations and validated
actions preserve learner control. Try in the experiment brings the relevant workspace
into view, focuses it and opens its coordinate readings after applying the approved action.

The visible phase contains no prediction exercise, separate Understand section or formal
derivation. Its authored prediction is preserved for later Interactive Experience development; its
mathematical reasoning, equations, proof and reflection are preserved for later Visual Mathematical Reference development
in named non-routed sources. These sources remain unpublished.
Discover keeps a concise intuitive conclusion, with formal justification available in the
future appropriate environment. Finite visual observations remain illustrations, not proof.

## Historical phase navigation, composition and state

The five mathematical phases remain inside the implemented three-tab shell. Phase 1 uses only the
existing phase-level Previous and Continue controls. A phase is a mathematical topic;
illustration and investigation content need not become separate navigation levels.
Learners may revisit, explore or move on freely, without required answers or completion.

Reusable step-navigation support remains available but is not enabled for Phase 1.
LessonNavigation can still recognize optional semantic steps and preserve their state for
future uses justified by content. DiscoverSection and KeyIdea likewise remain available;
this reference does not require every phase to use a fixed sequence or a fixed section count.
Do not create empty sections or new learning infrastructure merely to fill a template.

The original experiment still owns one starting-point state; endpoints and mathematical
results are derived through shared pure functions. Static illustrations have authored
example geometry rather than duplicate live mathematical state. Explore Further stays
inside the existing experiment island and shares its local approved-action callback.
Phase/tab navigation hides rather than removes mounted islands, preserving experiment and
question state. Existing hidden-ancestor observers cancel interrupted dragging.

Heading hierarchy remains lesson h1 → phase h2 → experiment h3. Short figure captions
provide context without repeated section headings. Diagrams scale responsively without
stretching geometry; native controls wrap and keep keyboard alternatives and focus.
Natural scrolling is allowed, rather than forcing the lesson into a fixed-height viewport.

## Hints and interaction vocabulary for the approved target

Interactive Experience may use progressive hints, predictions, feedback and independent
problem-solving where educationally useful. Preserve the retained components without
requiring them in every activity. Help should direct attention before supplying a full
explanation when appropriate, without penalties or access restrictions. Visual
Mathematical Reference preserves comprehensive formal content supported by visuals.

Preferred vocabulary remains **Reset experiment**, **Show hint / Hide hint**, **Show next
hint**, **Show derivation / Hide derivation**, **Check answer**, **Try in the experiment**,
**Show more questions**, **Previous** and **Continue**. Use labels for the same underlying
action consistently. Show more questions cycles curated sets and does not imply AI generation.
These labels describe reusable actions, not a requirement to retain the current tab
names or phase structure. No controls are renamed by this documentation decision.

## Future assistant and retention boundaries

Future AI-generated educational experiences must follow the same visual language,
mathematical standards and validated interaction architecture across all three target environments.
A specialized assistant must respect environment identity, the current phase and any applicable learning step,
stable educational identifiers, typed immutable content, deterministic mathematics
and consistent vocabulary. Future AI-assisted illustration selection, question generation
and mathematical exploration must reuse approved primitives and actions, preserve
geometric meaning and undergo mathematical review before learner-facing use.
During guided exploration in Interactive Experience, guidance should encourage investigation
before complete explanations unless the learner explicitly asks for them. Generated
content must fit the interface rather than redesign it. Proposing or opening content
must not change an experiment; applying actions remains an explicit learner choice.
Structural validation and approved IDs do not establish mathematical correctness.

No AI API, backend, prompt system, chat interface, agent framework or generalized event
bus is introduced. Optional recall questions, spaced review and resume-learning remain
future work only; current mounted state is not persistent resume functionality.
Future user progression, XP, achievements and leaderboards, if developed, are platform-level features rather
than distractions inside learning activities; no scoring or progression infrastructure is
implemented by this principle.

## Verification limits

The former Phase 1 was the reference implementation. Phases 2–5, their content, mathematics and
visualizations are not migrated. Unit tests cover illustration geometry, action routing, state contracts, preserved
reusable controls and existing mathematical behavior; generated HTML checks the visual
story, absence of deferred content, headings, IDs, equations and hydration boundaries. Browser focus, native
disclosure behavior, screen readers, responsive reflow and actual React hydration
must be reported separately rather than inferred from tests or a build.
