# Learning experience design system

Current Group 1 implementation (December 11, 2026): preserve the Stage 3 palette and
Geist typography. Movement is followed by horizontal, vertical, diagonal and return
predictions. Check precedes the animation of the actual submitted geometry, including
incorrect answers; evaluation follows the reveal. One central animated explanation
connects the group, with optional playback and static manual examples. It introduces
no component calculations or additional assessment. The older phase/activity records
below are historical where they differ from the consolidated handover.

Group 1 uses centered vertical composition, a 460px maximum plane and centered 200px
primary actions at the default root size. The reset is a subtle flat text-and-arrow
control near the answer controls; Close is a named minimal icon with a 44px target.
Use modest question typography, compact rectangular answer tiles and consistent spacing.
The Brilliant reference informs proportions only: preserve the original palette and
avoid shadows, gradients, pills, decorative cards and unnecessary borders. Natural scrolling, original
feedback colors and keyboard controls remain available. Math reuse is future work;
no Math content or new activity framework is implemented. Current device/AT verification
is pending; automated and prior owner-reported checks must remain distinguished.

The owner's approved handwritten design is the product reference. Use **Think → Design
→ Build → Verify** and the [learning architecture](learning-architecture.md). The current
website contains Movement and Discover displacement, including its visual concept explanation, in Explore. Math and
Transformer remain empty; further educational content requires separate approval.

## Three dedicated learning environments

The lesson page exposes Explore, Math and Transformer as three simple entry buttons.
Each opens its own workspace with a top-left close control returning to the lesson.
Do not reintroduce phase navigation, nested tabs, curriculum sidebars or old educational
content into these workspaces.

- Explore is sequential: one screen, one mathematical idea, one meaningful activity.
  A horizontal progress bar, central activity and activity-specific controls support
  contextual Check/Continue. D016-12 keeps the lesson continuous across internal activity
  boundaries, without separate introductions, summary screens, Previous controls or
  activity menus. Integrate explanations into successful-answer feedback. A correct Check
  becomes Continue; an incorrect Check keeps the current step open for revision.
  Continue advances one educational step and never opens an unfinished interface.
  D016-14 includes concept explanations directly in the sequence; they require no
  answer validation or completion of all illustrative tiles.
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

Use Geist Sans, neutral surfaces, flat rectangular controls, semantic mathematical colors
and visible focus as specified in the [design system](design-system.md). Labels, geometry
and line styles must support meaning beyond color. Allow natural scrolling instead of
clipping content to force a single-screen ideal.

Provide keyboard and equivalent nonvisual interaction, optional hints where appropriate,
reduced-motion alternatives, manual animation controls and restrained live announcements.
Mounted state, visibility interruption and cleanup are engineering responsibilities.
No scores, compulsory answer gates, AI integration or speculative activity framework is
part of this structural reset. New educational content and interactions require approval.

## Mathematical interaction methods

Compose direct manipulation, physical keyboard controls and touchable directional
controls around one mathematical state. Numerical coordinate entry is the approved
fourth method, deferred to Task 017; no CoordinateInput is implemented yet.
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

The displacement concept applies this locally: the existing Geist body sizes (17 px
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
