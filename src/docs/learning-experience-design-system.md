# Learning experience design system

The owner's approved handwritten design is the product reference. Use **Think → Design
→ Build → Verify** and the [learning architecture](learning-architecture.md). The current
website contains only the approved first Movement activity in Explore. Math and
Transformer remain empty; further educational content requires separate approval.

## Three dedicated learning environments

The lesson page exposes Explore, Math and Transformer as three simple entry buttons.
Each opens its own workspace with a top-left close control returning to the lesson.
Do not reintroduce phase navigation, nested tabs, curriculum sidebars or old educational
content into these workspaces.

- Explore is sequential: one screen, one mathematical idea, one meaningful activity.
  A horizontal progress bar, central activity and activity-specific controls support
  contextual Check/Continue and bottom-left Previous activity navigation when content
  is authored. Do not fabricate activities to populate an empty frame.
- Math is a scrollable visual mathematical reference. Future content should provide
  complete definitions, assumptions, derivations, proofs, limitations and generalizations,
  supported by meaningful original visualizations and animations.
- Transformer is a scrollable reference connecting mathematics to Transformer
  computations through accurate explanations, examples, diagrams and animations.
  Distinguish educational examples from actual model measurements.

Math and Transformer include Back controls. Close and Back return to the lesson page;
they do not depend on unrelated browser-history entries.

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

## Verification

Empty-state text is interface information, not educational content. Without JavaScript,
normal navigation and in-page workspace/return links remain available. Native dialog
focus, Escape, focus return, responsive scrolling, physical touch, assistive technology
and actual hydration need browser verification; mocked tests do not establish compliance.
The owner reports 62/62 scoped manual checks passed for the current implementation;
see the [Task 015.3 record](learning-architecture.md#task-0153-verification-record).
VoiceOver is owner-deferred, and formal contrast measurements/comprehensive WCAG 2.2 AA
verification remain outstanding. Unpublished retained laboratories require their own
physical browser checks at educational integration.
