# Learning experience design system

Status: aligned December 14, 2026. Use **Plan → Design → Engineer → Build → Review → Test → Save**, the approved
Lovable visual reference and the [learning architecture](learning-architecture.md).
The [specification inventory](learning-architecture.md#approved-specifications) lists
the preserved [consolidated handover v1.0](ux-ui-engineering-handover-v1.0.md), the
[chapter curriculum v1.0](chapter-01-vectors-curriculum-v1.0.md), and the external
references/prototypes still missing. The consolidated handover is the owner's primary
Lesson 01 authority and overrides conflicting chapter examples; Lovable remains the
visual reference. Do not replace approved content with old activity plans or Lovable's sample curriculum.

## Approved target and saved implementation

Lesson 01 Curriculum v2.1 requires exactly eight Explore steps: six challenges and two
animated conceptual discoveries. Math is one continuous page with six sections and two
shared visualization families originating in Explore. Transformer is one continuous
scientific page with three connected sections. The complete consolidated handover now
defines those steps, sections, examples and acceptance criteria. This structure and
content are approved; implementation is pending. Chapter §5 also supplies the approved
v2.1 curriculum; the separately titled earlier original remains a provenance gap.
Chapter ordering is approved, while Lessons 02–10 are preliminary long-term context.
Complete and validate Lesson 01 across all workspaces before developing Lesson 02.
Do not impose Lesson 01's exact step count on every future concept.

## Approved learning continuity

Explore, Math and Transformer are three perspectives on one concept, not three
independent courses: discover intuition, understand mathematics, explore application.
Preserve discovery before definition, familiar objects/coordinates/notation, progressive
disclosure, meaningful manipulation and mathematical rigor. The complete step wording,
examples and section content live in the handover, not duplicated lesson drafts here.

The two central visualization families originate in Explore's discoveries:

- **A vector describes a displacement:** familiar A=(1,1), B=(5,4), movement, directed
  arrow, notation and reversal; Math extends it with coordinate differences, endpoint
  manipulation and coincident endpoints.
- **Two numbers. One vector.** Familiar (3,−2), component guides, signs/zero, ordered
  pair/column notation and translated arrows; Math extends it with equality, translation
  invariance and numerical representations beyond two dimensions.

Math's six sections share those families; do not make six independent laboratories.
Use Observe → Interact → Understand → Formalize → Generalize, with essential narrative
visible and optional guided variations/depth disclosures. These are investigations,
not Explore assessments or required progression. Transformer follows the numerical
representation into synthetic token embeddings, signed component bars and heatmaps.
Keep the same six-dimensional examples across its sections, synchronize token selection,
and clearly distinguish independently defined higher-dimensional examples from model
expansion. Do not infer semantic meanings for individual coordinates.
Use the consolidated handover's exact synthetic dataset and dimensions 6, 32, 128, 768,
rather than the chapter's alternative illustrative examples. The owner's precedence
clarification resolves that difference without rewriting either preserved source.

Treat the lesson's tuple descriptions as real coordinate-vector representations;
displacement is one interpretation, not a universal definition of all abstract vectors.
Respect consolidated §8's exclusions. Retaining a mathematical library does not authorize
publishing general operations, norm/scaling activities, similarity or attention here.

Task 02 implements only Explore Group A, with owner-approved presentation and interaction
refinements; native-browser, physical-device and accessibility QA remain pending.
Movement uses (1,1)→(5,4), a grid-free field, dragging and physical arrow keys. The latest
owner correction requires explicit Check, correct/incorrect feedback, then Continue on
success; reaching alone never evaluates. Check starts visible and natively disabled,
then enables after an actual position change, independently of destination correctness.
Returning to the initial position retains readiness; Start over resets it. Physical
arrow keys provide the non-dragging alternative; touch-only non-dragging access remains
outstanding. No visible directional controls or panel space remain. The shared action
bar owns Lovable's button presentation; each challenge explicitly supplies input
readiness. The two arrow questions reveal actual immutable submitted geometry after Check,
including wrong selections. The fourth step is the unassessed animated displacement
discovery with the approved familiar geometry, directed notation and reversal.

Task 03 now implements Group B using the prepared numerical tiles and stacked slots,
exact multi-selection, destination selection and the second animated discovery. Step 4
continues to Step 5; all eight steps count toward progress. Explicit Continue after
Step 8 shows Explore complete, not whole-lesson/reference completion. Group B awaits
owner visual review. Math and Transformer remain empty; XP is not tracked or awarded. The prior 5/13 sequence and
three-translated-arrow concept remain saved history, not the active lesson.

The owner's subsequent mathematical-presentation refinement uses one reading column
for both discoveries: left-aligned prose/subheadings and centered visualizations/equations.
Discovery 1 distinguishes positions from change, synchronizes directed notation with
reveal and explains equal-length reversal. Discovery 2 connects signed components,
ordered/column notation, blue/orange equivalent arrows and a zero-vector point. It uses
blue horizontal and orange vertical labels; negative values are never colored red merely
for their sign. Step 6 keeps candidate identity colors and redundant numbered/line-style
cues; Step 7 separates orange reference, blue submission and verified green success.
These are presentation refinements within the same eight steps, not new activities,
independent simulations or reference-workspace implementation. Browser/device QA is pending.

Lovable revision `56279b4885ca392578db5875b97988efc2115a1e` is the visual authority.
Use the [design system](design-system.md) for Inter/JetBrains Mono, exact color tokens,
layout dimensions, compact controls and accessible focus. It supersedes the earlier
handwritten/Brilliant proportions, Geist-primary identity, 460px challenge canvas and
200px action specification. Natural scrolling, mathematical accuracy and existing
keyboard/pointer/lifecycle safeguards remain required. Browser/device verification of
the saved migration must remain distinct from historical manual acceptance.

## Three dedicated learning environments

The lesson page exposes Explore, Math and Transformer as three workspace entry rows.
Each opens its own workspace with a top-left close control returning to the lesson.
Do not reintroduce phase navigation, nested tabs, curriculum sidebars or old educational
content into these workspaces.

- Explore is sequential: one screen, one mathematical idea, one meaningful activity.
  A horizontal progress bar, central activity and activity-specific controls support
  contextual Check/Continue. D016-12 keeps the lesson continuous across internal activity
  boundaries. In the saved sequence there are no separate introductions, summary
  screens, Previous controls or activity menus. After animation, a correct Check
  becomes Continue; an incorrect result remains visible until Try again. Contextual
  explanations are available through Why?. Future sequencing follows the supplied
  v2.1 requirements rather than treating historical D016-12 details as a new specification.
  Continue advances one educational step and never opens an unfinished interface.
  D016-14 includes concept explanations directly in the sequence; they require no
  answer validation; the saved concept has no illustrative selection tiles.
  Do not fabricate activities to populate an empty frame.
- Math is a scrollable visual mathematical reference. Future content should provide
  complete definitions, assumptions, derivations, proofs, limitations and generalizations,
  supported by meaningful original visualizations and animations.
- Transformer is a scrollable reference connecting mathematics to Transformer
  computations through accurate explanations, examples, diagrams and animations.
  Distinguish educational examples from actual model measurements.

Math and Transformer include Back controls. Close and Back return to the lesson page;
they do not depend on unrelated browser-history entries.

Explore's visual concept explanations establish the foundation and logical order for
future Math sections. Math revisits those concepts through precise definitions,
progressive notation, step-by-step derivations, interactive illustrations, worked
examples and formal reasoning/proofs where appropriate. It remains a scrolling
interactive mathematical textbook, while Explore remains a single-screen sequence.
Reuse existing mathematical and visualization foundations without introducing shared
explanation schemas or registries before a separately approved implementation.

## Permanent principles

Prioritize mathematically accurate visual communication wherever meaningful. Visual
simplicity must never compromise mathematical correctness. Reuse shared computations,
SVG primitives, playback and validated interaction. Do not duplicate mathematics for
different learning environments.

Keep instructions concise, controls contextual and feedback meaningful. Formal depth
belongs in Math without imposing a short-text limit on definitions or proofs. Distinguish
observations from proofs, exact results from numerical approximations, mathematical
objects from diagrams, and projections from their original higher-dimensional objects.

Use Inter with the documented fallbacks, neutral surfaces, compact controls, semantic mathematical colors
and visible focus as specified in the [design system](design-system.md). Labels, geometry
and line styles must support meaning beyond color. Allow natural scrolling instead of
clipping content to force a single-screen ideal.

Provide keyboard and equivalent nonvisual interaction, optional hints where appropriate,
reduced-motion alternatives, manual animation controls where appropriate and restrained live announcements.
Mounted state, visibility interruption and cleanup are engineering responsibilities.
No scores, AI integration or speculative activity framework is introduced. The saved
challenges require correct evaluation for their Continue action; the presentation shell
does not validate answers. The approved target has six challenges and two unassessed
discoveries, then accurate Explore completion after step eight. Do not infer XP,
punishment or further progression mechanics. New implementation requires approval.

## Mathematical interaction methods

Compose direct manipulation, physical keyboard controls and touchable directional
controls around one mathematical state. Numerical coordinate entry is the approved
fourth method; no CoordinateInput is implemented yet. The earlier Task 017 schedule is
historical. Consolidated §§5–7 now define numerical slots, multi-selection, destination
selection and accessible equivalent controls; their activity-specific implementation is pending.
Directional buttons use a compact arrow-key arrangement, flat rectangular surfaces,
native accessible names and at least 44 × 44 CSS pixel targets. Keep physical arrows
activity-scoped and preserve native navigation, other control semantics and focus.

## D016-15 — mathematical textbook writing identity

Explore and Math share left-aligned mathematical prose, a clear visual hierarchy,
readable paragraphs, selective emphasis and notation integrated naturally into
explanations. Center mathematical illustrations and display equations within a
constrained, centered reading column. Do not confuse endpoint separation (displacement
arrow length in the Euclidean illustrations) with distance travelled along a path.

Explore keeps these explanations concise and intuitive in its single-screen sequence.
Future Math develops the same concepts through detailed definitions, derivations,
worked examples and proofs in a scrolling interactive textbook. Math remains unimplemented;
this decision introduces no typography framework or shared content infrastructure.

Historical Stage 3 application, superseded in presentation by Lovable: Geist body sizes (17 px
above 768 px; 16 px at or below 768 px), 1.6 paragraph line height, a reading column
capped at 65ch and the existing 760 px reading-width token, and 8 px (`--space-xs`)
before each paragraph at the default root size. The heading keeps its existing
responsive size and becomes left-aligned. Only “displacement vector” is emphasized in
the introduction. Existing diagram/tile sizing, centered placement, equation centering,
focus treatment and natural overflow scrolling are preserved. No fixed content height
or clipping is added to force a viewport fit. Source/content tests and production build
do not establish native browser alignment, readable notation or cross-device fit.
The owner's scoped D016-15/D016-16 results are recorded in the
[Stage 3 closing record](learning-architecture.md#task-016-stage-3-closing-verification-record);
they do not establish comprehensive accessibility compliance.

## Verification

The saved migration baseline is 1,027 passing tests across 49 files, with passing
production build and whitespace checks. This documentation-only alignment does not
rerun or extend those results, and it does not establish v2.1 acceptance.

Empty-state text is interface information, not educational content. Without JavaScript,
normal navigation and in-page workspace/return links remain available. Native dialog
focus, Escape, focus return, responsive scrolling, physical touch, assistive technology
and actual hydration need browser verification; mocked tests do not establish compliance.
The owner reports 62/62 scoped manual checks passed for the Task 015.3 Movement baseline;
see the [Task 015.3 record](learning-architecture.md#task-0153-verification-record).
The [Stage 3 closing record](learning-architecture.md#task-016-stage-3-closing-verification-record)
preserves subsequent manual verification rounds separately, including resolved notation
readability and mouse/touch checks. Do not combine overlapping rounds into a cumulative
acceptance result. T016-04/07/08 and the touch-only non-dragging alternative remain pending.
VoiceOver is owner-deferred, and formal contrast measurements/comprehensive WCAG 2.2 AA
verification remain outstanding. Unpublished retained laboratories require their own
physical browser checks at educational integration.
