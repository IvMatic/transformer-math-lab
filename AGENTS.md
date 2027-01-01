# Transformer Math Lab — Agent Instructions

## Project mission

Transformer Math Lab is an original, mathematically rigorous, interactive educational and scientific platform connecting mathematics, Transformer architectures and mechanistic interpretability.

Long-term objectives include university-level mathematical education, interactive 2D and 3D visualizations, Transformer simulations, small-model implementation and training, reproducible mechanistic interpretability experiments, and specialized AI agents and mathematical verification tools. These objectives do not authorize premature implementation.

## Project scope

- The active `site/` application is the sole source of truth.
- GE-005.3 adds bounded schema-version-two Vector Addition prediction/discovery capabilities and two development-only fixtures. Follow [GE-A01–GE-A11 and the generation contract](src/docs/learning-architecture.md#vector-addition-capability--ge-0053). Preserve version-one contracts, both existing lesson JSON documents, Math/Transformer, the fixed equal-scale plane and 4.0-unit/second speed. Geometry errors block rendering; label-collision warnings require human clearance before publication and are admitted only through the explicit development-preview boundary. Fixture implementation is not a complete or owner-accepted Vector Addition lesson; no AI integration is authorized.
- GE-003.2 activates the validated structured Explore reference through the existing coordinator and four production activity families. Follow [GE-D01–GE-D12](src/docs/learning-architecture.md#generative-explore-decisions) and the [renderer boundary](src/docs/learning-architecture.md#structured-explore-rendering--ge-0032). GE-003.3 records [nine owner-reported targeted browser checks passing](src/docs/learning-architecture.md#structured-explore-equivalence-review--ge-0033), distinct from comprehensive accessibility/physical-device acceptance. Retain `LegacyVectorLessonWorkspaces` as an unexposed regression reference; removal is not authorized. Preserve lifecycle, styling, 4.0-unit/second speed, Math and Transformer. Invalid data mounts no activities. Educational approval remains separate; no AI/adaptive infrastructure is authorized. GE-004 requires subsequent authorization.
- Task 06.3 makes the approved production Explore/Math presentation authoritative for Transformer: reuse the Math textbook/equation/disclosure styles and Explore choice tiles. Blue identifies the principal vector and bars; violet-positive/slate-negative/neutral-zero is confined to the signed heatmap and legend. The three themes form one concise connected experience with one token selector. This refinement awaits owner visual review and supersedes Task 06.2's independent interior styling; preserve Explore and Math unchanged.
- Explore v2.2, its simplified Step 8 and final 4.0-unit/second mathematical speed are owner-approved and frozen. Preserve the approved design/functionality; further refinements require subsequent owner authorization. Task 05 implements Math as a continuous textbook around the two shared figures. Math's content, design and functionality are mathematically and visually owner-approved and frozen, including the corrected real/complex coordinate-vector explanation. Further Math changes require explicit owner authorization. Task 06.2 implements Transformer for owner visual/browser review; see the [scientific workspace record](src/docs/learning-architecture.md#transformer-workspace--task-062). Task 05 supersedes the older exact-six-section requirement: follow the mathematical narrative naturally while preserving its scope. See the [Math implementation and QA record](src/docs/learning-architecture.md#math-workspace--task-05) and [Explore checkpoint](src/docs/learning-architecture.md#explore-v22-final-checkpoint).
- Do not inspect, recover, merge or copy historical backup directories unless explicitly requested.
- Preserve the existing Astro, React, TypeScript, MDX, CSS and KaTeX architecture.
- Do not introduce dependencies, frameworks or major architectural changes without approval.
- Approved hierarchy: Homepage → Subject → Topic → Lesson → Explore / Math / Transformer. All six challenges (Steps 1–3 and 5–7) now follow Curriculum v2.2: preserved Check-based Movement and one configured displacement activity. Steps 4 and 8 now implement the two v2.2 conceptual discoveries; explicit Continue after Step 8 completes Explore only. Native/physical and accessibility QA remain pending. Math Task 05 and the Explore Step 4 text refinement are owner-approved; Task 06.2 implements Transformer for owner visual/browser review; see the [scientific workspace record](src/docs/learning-architecture.md#transformer-workspace--task-062). See [Learning architecture](src/docs/learning-architecture.md).
- The current authority is the complete [Consolidated Curriculum, UX/UI & Engineering Handover v2.2](src/docs/lesson-01-handover-v2.2.md), December 15, 2026. It supersedes conflicting v2.1 requirements. One lesson, one core concept, one principal problem family, multiple meaningful variations. Task 04.1 confirms integers −3…3, a fixed equal-scale [−8,8]² plane, complete-draft previews with stationary initial points, immutable Check submissions and evaluation after actual displacement animation. Preserve Movement's explicit Check and absence of visible directional buttons; later owner instructions override the handover's older automatic-completion wording. The complete v2.1 implementation is saved at `29ff7d6b90e09dc63bc512500695763f4b85b7a4`. Preserve its superseded activities and useful tests. Task 04.2 extends the reviewed Steps 2–3 to both components, reversal and three simultaneously displaced points, using one submitted vector/timeline. Task 04.3 implements discoveries 4 and 8 using two pure scene/rendering families, automatic playback and optional Replay. The owner’s subsequent Step 8 simplification supersedes its broader handover presentation: one simultaneous movement of the three familiar (−2,3) representatives, all blue, one pair/column equation and concise prose; reversal/zero/fractional generalizations remain retained infrastructure for future Math, not active Explore content; Math is authorized by Task 05; Task 06.2 now authorizes the three-theme Transformer reference using the approved synthetic data; implementation awaits owner visual/browser acceptance. Preserve all six approved challenge interactions and their shared constant mathematical speed from `src/lib/animation/mathematicalTiming.ts`: 4.0 units/second, with duration derived from actual distance and linear interpolation; future mathematical lessons reuse this speed. Previews retarget from the displayed vector, Check uses immutable submitted geometry, and Step 7 retains one shared timeline. Step 4 geometric reveals use the same speed and retain their independent 1040ms reading hold; physical-device/accessibility QA remains pending.
- The [Chapter 01 curriculum v1.0](src/docs/chapter-01-vectors-curriculum-v1.0.md) is supporting educational context: chapter ordering is approved; Lesson 01 v2.1 is historical where v2.2 conflicts; Lessons 02–10 are preliminary and not an implementation backlog. Complete and validate Lesson 01 across all three workspaces before developing Lesson 02. Course/Chapter terminology maps to the existing Subject/Topic hierarchy without route or architecture changes. See the [specification inventory](src/docs/learning-architecture.md#approved-specifications) for source status; do not reconstruct missing documents. Older sixteen-step, five-activity and 13-experience plans are historical.
- The two approved shared visualization families are “A vector describes a displacement” and “Two numbers. One vector.” Math is anchored in these two familiar examples, without replaying every Explore challenge or repeating calculations. Figures use dragging/local arrow keys, Replay and visible Reset; the owner removed coordinate-entry panels and extra example presets. Preserve their Explore defaults. Its half-unit/bounded manipulation is a presentation choice, not a limit on real-valued vectors. Lesson 01 excludes the later topics listed in v2.2 §21; retained mathematical libraries are not authorization to teach those topics here. Transformer examples must use explicitly synthetic data with no unsupported meanings assigned to coordinates. Design approval is not implementation authorization.

## Engineering standards

- Separate mathematical computation from rendering, interaction and lesson content.
- Prefer pure, deterministic and independently testable mathematical functions.
- Use explicit TypeScript types and clear interfaces.
- Prefer small, reusable components where actual requirements justify them; avoid premature abstractions and unnecessary complexity.
- Preserve existing functionality unless a change is explicitly approved.
- Explain significant architectural decisions and trade-offs.

## Mathematical and Scientific Accuracy

Mathematical correctness takes precedence over visual simplicity, implementation convenience and educational brevity.

Simplify explanations, never mathematical truth.

Clearly distinguish general mathematical definitions from special cases. State relevant assumptions, domains, fields and conditions.

Verify all definitions, equations, derivations, proofs, numerical examples and visualizations before implementation and acceptance.

Distinguish established scientific results from hypotheses and educational simplifications in the Transformer workspace.

Every lesson must undergo a mathematical accuracy review in addition to engineering and visual verification.

Maintain university-level mathematical rigor through concise, accessible explanations.

Shared policy: [Mathematical and Scientific Accuracy](src/docs/learning-experience-design-system.md#mathematical-and-scientific-accuracy).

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
- The approved Lovable interface implementation at `../lovable-design`, revision `56279b4885ca392578db5875b97988efc2115a1e`, is the visual authority. Platform and Explore presentation are saved at checkpoint `3445d64704d7be3e41f61b3203e04301800b8c03`; this does not certify browser parity or complete lesson content. Reuse the approved design while retaining existing routes and tested engineering. Math is owner-approved; Task 06.2 uses Lovable `f1d1664e83295679819721be1f615f971993bd4d` for the Transformer interior, with production curriculum/data authoritative and owner visual/browser acceptance pending. Native/physical-device and accessibility QA remain distinct from that approval. Explore XP is unassigned; the platform's static 0 XP is not tracking. Explore completion must not imply completion of the pending Math/Transformer lesson work.
- Prefer clean rectangular controls, contemporary typography and clear mathematical diagrams.
- Avoid unnecessary decoration and generic dashboard aesthetics.
- Use the six approved mathematical OKLCH colors in the design system, independently of interface colors. V2.2 specifies magenta reversal and violet-positive/slate-negative/neutral-zero scientific data; Step 4 uses teal/violet components; simplified Step 8 uses the same blue for all equivalent representatives. The retained richer mathematical scene supports magenta/dashed reversal and slate copies for possible future Math use. Provide alternatives to color-only meaning.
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
4. Review and Test: conduct a mathematical accuracy review alongside engineering and visual verification, run appropriate tests/build/checks and report actual results and limitations.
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
