# Transformer Math Lab — Agent Instructions

## Project mission

Transformer Math Lab is an original, mathematically rigorous, interactive educational and scientific platform connecting mathematics, Transformer architectures and mechanistic interpretability.

Long-term objectives include university-level mathematical education, interactive 2D and 3D visualizations, Transformer simulations, small-model implementation and training, reproducible mechanistic interpretability experiments, and specialized AI agents and mathematical verification tools. These objectives do not authorize premature implementation.

## Project scope

- The active `site/` application is the sole source of truth.
- Do not inspect, recover, merge or copy historical backup directories unless explicitly requested.
- Preserve the existing Astro, React, TypeScript, MDX, CSS and KaTeX architecture.
- Do not introduce dependencies, frameworks or major architectural changes without approval.
- Approved hierarchy: Homepage → Subject → Topic → Lesson → Explore / Math / Transformer. Group A now implements the first four of eight Explore steps: Movement, identify displacement, reverse movement, and the animated displacement discovery. Movement uses (1,1)→(5,4), dragging and physical arrows, with explicit Check (not automatic evaluation) and no visible directional buttons, per the owner's latest correction. After discovery, Continue returns to the lesson at 4/8 without claiming completion or exposing steps 5–8. Math and Transformer remain empty. See [Learning architecture](src/docs/learning-architecture.md).
- Lesson 01's primary authority is the [Consolidated UX/UI & Engineering Handover v1.0](src/docs/ux-ui-engineering-handover-v1.0.md), dated December 14, 2026. Per the owner's explicit clarification, it takes precedence over conflicting chapter-level details, including Transformer datasets and heatmap dimensions. Its approved Curriculum v2.1 target is exactly eight Explore steps (six challenges and two animated conceptual discoveries), one continuous Math page (six sections and two shared visualization families originating in Explore), and one continuous Transformer page (three connected sections). Only Group A is implemented, with owner-approved presentation and interaction refinements; native-browser, physical-device and accessibility QA remain pending in the learning architecture's Task 02 record. Explicit later owner amendments take precedence, including Movement’s Check-based evaluation.
- The [Chapter 01 curriculum v1.0](src/docs/chapter-01-vectors-curriculum-v1.0.md) is supporting educational context: chapter ordering and Lesson 01 v2.1 are approved; Lessons 02–10 are preliminary and not an implementation backlog. Complete and validate Lesson 01 across all three workspaces before developing Lesson 02. Course/Chapter terminology maps to the existing Subject/Topic hierarchy without route or architecture changes. See the [specification inventory](src/docs/learning-architecture.md#approved-specifications) for source status; do not reconstruct missing documents. Older sixteen-step, five-activity and 13-experience plans are historical.
- The two approved shared visualization families are “A vector describes a displacement” and “Two numbers. One vector.” Extend them from Explore into Math rather than adding independent laboratories for each section. Lesson 01 excludes the later topics listed in consolidated §8; retained mathematical libraries are not authorization to teach those topics here. Transformer examples must use explicitly synthetic data with no unsupported meanings assigned to coordinates. Design approval is not implementation authorization.

## Engineering standards

- Separate mathematical computation from rendering, interaction and lesson content.
- Prefer pure, deterministic and independently testable mathematical functions.
- Use explicit TypeScript types and clear interfaces.
- Prefer small, reusable components where actual requirements justify them; avoid premature abstractions and unnecessary complexity.
- Preserve existing functionality unless a change is explicitly approved.
- Explain significant architectural decisions and trade-offs.

## Mathematical standards

- State definitions, domains, assumptions and notation precisely, including assumptions such as Euclidean geometry and orthonormal bases.
- Distinguish mathematical objects from their visual representations, and exact results from numerical approximations.
- Verify derivations and worked examples; never present numerical examples as mathematical proofs.
- Consider relevant edge cases: zero vectors, undefined operations, singularities, invalid dimensions and nonfinite inputs.
- Use explicit numerical tolerance policies where required.

## Scientific standards

- Distinguish hypothetical examples, toy models, trained-model measurements, observations, hypotheses and causal evidence.
- Never fabricate citations, experimental results or mathematical claims.
- Verify references before assigning specific page, chapter or equation numbers.
- Clearly label dimensionality reductions and projections of high-dimensional representations.
- Future experiments must document model identity, inputs, interventions, metrics, parameters, seeds and relevant limitations.
- Successful software execution alone does not establish scientific validity.

## Design and accessibility standards

- Preserve the current modern, geometric and minimal visual direction; use existing design tokens where appropriate.
- The approved Lovable implementation at `../lovable-design`, revision `56279b4885ca392578db5875b97988efc2115a1e`, is the visual authority. Platform and Explore presentation are saved at checkpoint `3445d64704d7be3e41f61b3203e04301800b8c03`; this does not certify browser parity or complete lesson content. Reuse the approved design while retaining existing routes and tested engineering. Math/Transformer interiors remain pending. Explore XP is unassigned; the platform's static 0 XP is not tracking. The incomplete lesson must not show lesson completion.
- Prefer clean rectangular controls, contemporary typography and clear mathematical diagrams.
- Avoid unnecessary decoration and generic dashboard aesthetics.
- Use mathematical colors consistently and provide alternatives to color-only meaning.
- Support desktop, tablet and mobile layouts, with keyboard alternatives to pointer-based interactions.
- Respect reduced-motion preferences and accessible focus behavior.
- Target WCAG 2.2 AA accessibility without claiming compliance before verification.

## Visual-first mathematics

Visual-first mathematics is permanent across all learning environments. Prioritize original, mathematically accurate visual communication wherever meaningful. Visual simplicity must never compromise mathematical correctness.

- Explore is a sequential workspace: one mathematical idea and meaningful activity at a time, with contextual controls and feedback when authored. Do not invent activities to fill an empty workspace.
- D016-12: present Explore as one continuous lesson; internal activity boundaries do not need separate introductions or summaries. Integrate explanations into correct feedback and require explicit Continue for usable forward transitions.
- D016-13: use validated, mathematical animation for authored feedback. Answer correctness and lesson progress remain independent of playback; respect reduced motion and visibility interruptions.
- D016-14: integrated Explore concept explanations establish the foundation and logical order for future Math sections. Math develops these through precise definitions, notation, derivations, illustrations, worked examples and appropriate proofs; do not implement shared registries or Math content without approval.
- Retain these historical engineering principles where consistent with the primary handover; they do not override the approved eight-step content, interactions or completion requirements.
- Math is a scrollable visual mathematical reference providing comprehensive university-level definitions, assumptions, illustrated constructions, derivations, proofs, variations, special cases, limitations and generalizations.
- Transformer is a scrollable reference connecting mathematics to Transformer computations, representations and interpretability through accurate visuals and eventually reproducible experiments. Distinguish teaching examples from model measurements.
- Animation is a fundamental educational mechanism. Provide learner-controlled playback/repetition where appropriate and support reduced motion and accessible alternatives.
- Reuse the shared pure mathematical engine, coordinate transformations, visualization primitives and validated interactions. Keep computations separate from rendering and interaction, deterministic, numerically robust and independently testable.
- Preserve reusable engineering components and applicable tests. The obsolete educational sources and prototypes were removed under the approved reset; do not restore them from Git or backups without authorization. New educational content requires separate approval.
- Future AI-assisted composition must use the same scientific visual language, mathematical standards, stable identifiers and validated components/actions; no AI infrastructure is authorized by this principle.

Detailed standards: [Learning Experience Design System](src/docs/learning-experience-design-system.md).

## Learning philosophy

- Combine geometric intuition with rigorous mathematical theory.
- Create original explanations, illustrations and exercises.
- Progress from fundamental mathematics toward genuine Transformer applications.
- Provide meaningful feedback and explanations of misconceptions.
- Distinguish activity completion from demonstrated mathematical mastery.
- Support the project owner's learning of mathematics, AI research and software engineering.

## Development workflow

Development lifecycle: **Plan → Design → Engineer → Build → Review → Test → Save.**
The December 14 consolidated handover expands the earlier Think → Design → Build → Verify
shorthand; retain its inspection, explicit approval and verification safeguards.

The approved Lovable reference guides the visual design; preserve the existing
navigation hierarchy and three workspaces. Do not independently invent layouts,
features or educational content.

1. Plan: inspect relevant active files and dependencies; state assumptions and obtain approval for the implementation sequence.
2. Design: follow the approved structure and identify the smallest implementation.
3. Engineer and Build: implement only the authorized scope, preserving reusable mathematics and engineering.
4. Review and Test: review the complete changes, run appropriate tests/build/checks and report actual results and limitations.
5. Save only with explicit authorization. Stop for owner review before further development or scope expansion.

Use existing validation commands where applicable:

```sh
npm test
npm run build
git diff --check
```

For visual or interaction changes, browser verification is required before claiming the result works correctly across devices. Do not claim tests, builds, type checking or browser verification passed unless actually performed successfully.

Do not commit, push, delete files or introduce unrelated changes without explicit authorization.

## Astro development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Keep `AGENTS.md` concise and actionable. Develop detailed project standards incrementally in `src/docs/`. Do not invent completed capabilities or describe proposed functionality as implemented.

Full Astro documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
