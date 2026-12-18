# Transformer Math Lab

Learn for fun.

Lifecycle: **Plan → Design → Engineer → Build → Review → Test → Save.** Follow [AGENTS.md](AGENTS.md), the
approved Lovable visual design and the educational specifications listed in the
[learning architecture](src/docs/learning-architecture.md#approved-specifications).
Do not invent missing specifications or add unapproved features or educational content.

## Current structure

Homepage → Subject → Topic → Lesson → **Explore / Math / Transformer**.
The lesson has three workspace entry rows. Each opens a dedicated workspace; Close
returns to the lesson, and Math/Transformer also have Back controls.

Curriculum v2.2 is the current educational authority. Tasks 04.1–04.3 implement all eight Explore steps. The six challenges are owner-approved;
both discoveries and final 4.0-unit/second pacing have passed owner visual review.
The approved Explore design and functionality are frozen:

1. Movement from (1,1) to (5,4), using dragging or physical arrow keys. Check is visible
   from the beginning; reaching the destination alone does not evaluate or advance.
   Correct feedback enables Continue; editing clears feedback; Start over restores (1,1).
   No directional-button panel or reserved panel space is displayed.
2. Horizontal displacement: (−1,3)→(2,3), editable horizontal component and fixed vertical zero.
3. Vertical displacement: (2,4)→(2,2), fixed horizontal zero and editable vertical component.
4. “A vector describes a displacement.”: A=(−2,3)→B=(1,1), direct motion, directed
   arrow, teal/violet coordinate differences and ordered-pair notation (3,−2).
5. Both components: (−2,0)→(1,2), answer (3,2), introducing column-vector notation.
6. Reverse the displacement: (1,2)→(−2,0), answer (−3,−2), using the same controls.
7. One vector, multiple points: (−2,3) simultaneously moves the three approved points
   to their targets; one input and timeline control every point.
8. “Two numbers. One vector.”: one simultaneous movement of the three familiar
   (−2,3) representatives, all blue, and one ordered-pair/column-vector equation.
   Concise prose explains equality independently of starting position. Both discoveries
   offer Replay and complete static alternatives. Richer reversal, zero and fractional
   scenes remain retained for future Math use, outside this Explore presentation.

Steps 2, 3 and 5–7 share integers −3…3 and a fixed [−8,8]² plane. Steps 2–3 use
ordered-pair slots; Steps 5–7 use the same slots in column notation.
All animated mathematical movement uses `MATHEMATICAL_MOVEMENT_SPEED` and
`mathematicalMovementDuration` from `src/lib/animation/mathematicalTiming.ts`.
The speed is 4.0 mathematical units/second, as requested by the owner. Duration scales with distance; interpolation is linear. Previews retarget
from the currently displayed vector without moving the initial point or evaluating
correctness. Step 7 shares one vector/timeline for all three arrows and points.
Step 4 times each geometric reveal at this speed and retains its separate 1040ms
reading hold (about 4092.776ms total). Step 8's shared movement is about 901.388ms.
Different Cartesian scales can produce different perceived pixel speeds; see the
[animation standard](src/docs/visualization-animation-architecture.md#approved-animation-pacing--task-043-final-refinement).
Check captures immutable geometry and animates the actual submitted displacement
before displaying correct/incorrect feedback. Why? supplies the authored
explanation; retry retains the selection and reset clears the current step. Existing
keyboard, native SVG pointer, visibility and reduced-motion safeguards remain.

The coordinator registers exactly eight steps, including two unassessed discoveries.
Step 4 continues to Step 5. Explicit Continue after Step 8 shows Explore complete at
8/8 for the v2.2 Explore sequence; Back to lesson closes the workspace. Closing/reopening preserves the current
mounted activity or completion view. Math is an owner-approved continuous interactive textbook; Transformer now implements the three scientific themes for owner visual/browser review. Explore completion does not
claim completion of the other workspaces. XP and persistent progression are not implemented.

Checkpoint `3445d64704d7be3e41f61b3203e04301800b8c03` preserves the previous 5/13 migration;
`93307fdf4491f96dd4460a6c96cb9d812dc4a6b7` saves the approved documentation. The current
Group A checkpoint (`321ac82d920c91cc3c96194a9281b410c074afcf`) preserves the approved refinements.
Checkpoint `29ff7d6b90e09dc63bc512500695763f4b85b7a4` preserves the complete pre-v2.2
Explore implementation and partial palette work. Task 04.1 Steps 2–3 passed owner visual review; Task 04.2 Steps 5–7 and final animation timing passed owner visual acceptance.
Task 04.3 discoveries and the final constant-speed timing passed owner visual review.
Physical-device, native-browser and accessibility QA remain pending; see the
[Task 02 verification record](src/docs/learning-architecture.md#task-02-group-a-checkpoint-verification).

## Approved Lesson 01 structure

- **Explore:** exactly eight steps, six challenges and two animated conceptual discoveries.
- **Math:** one continuous textbook organized by its mathematical narrative, using
  two shared visualization families originating in Explore. Task 05 supersedes the
  older exact-six-section requirement without extending the mathematical scope.
- **Transformer:** one continuous scientific page with three connected sections.

All eight v2.2 Explore steps are implemented and owner-approved. Current physical-device
and accessibility QA remain pending; see the [final checkpoint record](src/docs/learning-architecture.md#explore-v22-final-checkpoint). All three workspaces have content; Transformer visual acceptance and integrated browser/accessibility verification remain outstanding. The old arrow questions and Group B remain preserved.
The old five-activity and 13-experience plans remain historical. Math covers positions,
coordinate differences, components and notation, equality, reversal, zero, real-valued
components and higher dimensions, anchored in the two Explore discoveries. Both figures offer
Replay, visible Reset and direct/keyboard manipulation, without coordinate-entry panels or
extra example presets. Each mathematical result is presented once; essential text and final geometry are available without animation
or JavaScript. Native browser/device, assistive-technology and contrast QA remain pending.
Transformer connects token lookup, signed components and higher dimensions using one shared token selection, the approved synthetic six-vectors and independent deterministic 32/128/768-dimensional examples. Every component has exact indexed numerical inspection. No trained-model inference, XP or persistence is introduced. See the [Transformer implementation and pending QA record](src/docs/learning-architecture.md#transformer-workspace--task-062) and the [Math implementation record](src/docs/learning-architecture.md#math-workspace--task-05).
Task 06.3 refines Transformer around one discovery: vectors can represent information.
It reuses the approved production Math textbook styles and Explore choice tiles, keeps
principal notation/bars blue and uses signed violet/slate only for the selected-token
heatmap. Duplicate token controls and repeated optional explanations are removed.
The data and exact component inspection are preserved; visual/native/accessibility
acceptance remains pending. See the [refinement record](src/docs/learning-architecture.md#transformer-refinement--task-063).
The complete [current consolidated handover v2.2](src/docs/lesson-01-handover-v2.2.md)
is authoritative, with Task 04.1 confirming the range, previews and Movement Check policy.
The complete historical [Consolidated UX/UI & Engineering Handover v1.0](src/docs/ux-ui-engineering-handover-v1.0.md),
dated December 14, 2026 and explicitly approved for engineering planning, is preserved.
It records the earlier v2.1 requirements; v2.2 supersedes conflicting content. It defines all eight steps, both visualization families, six
Math sections and three scientific sections. Its technical visual requirements are
incorporated into the design system. Lovable remains the visual identity reference.

The complete [Chapter 01 curriculum v1.0](src/docs/chapter-01-vectors-curriculum-v1.0.md)
is preserved as supporting context. Chapter ordering and Lesson 01 v2.1 are approved;
Lessons 02–10 are preliminary, not an immediate implementation backlog. Finish and
validate Lesson 01 across Explore, Math and Transformer first. Course/Chapter terminology
maps to the existing Subject/Topic hierarchy without changing routes or software architecture.

The separate Linear Algebra framework, standalone Codex visual specification and
Department 03 prototype artifacts remain unavailable. Lesson 01 v2.1 content is available
inside the chapter, although the separately titled earlier source remains unsupplied; see the
[specification inventory](src/docs/learning-architecture.md#approved-specifications).

| Page | Local URL |
| --- | --- |
| Homepage | http://localhost:4321/ |
| Linear Algebra | http://localhost:4321/learn/linear-algebra/ |
| Vectors | http://localhost:4321/learn/linear-algebra/topics/vectors/ |
| What Is a Vector? | http://localhost:4321/learn/linear-algebra/vectors/ |

`/learn/` redirects to `/`. Experimental preview routes have been removed.
Lesson frontmatter remains in `src/content/lessons/`; lesson bodies are not published.
Reusable mathematics, visualization primitives, experiments, playback, pointer handling
and generic exercise infrastructure remain in `src/lib/`, `src/hooks/` and
`src/components/`. Movement reuses the point, coordinate and pointer foundations;
other retained components are not automatically published.

## Development and verification

From `site/`, use the existing installed dependencies:

```sh
npm run dev -- --background
npm run astro -- dev status
npm run astro -- dev logs
npm run astro -- dev stop
npm test
npm run build
git diff --check
```

Use the port reported by Astro if 4321 is unavailable. The stack remains Astro, React,
TypeScript, MDX, SVG and KaTeX. The approved visual reference is Lovable revision
`56279b4885ca392578db5875b97988efc2115a1e`. Inter and JetBrains Mono load through Google
Fonts; local Geist Sans remains a fallback. Offline typography may differ.

[Learning architecture](src/docs/learning-architecture.md),
[Design system](src/docs/design-system.md),
[Learning experience standards](src/docs/learning-experience-design-system.md) and
[Visualization/animation architecture](src/docs/visualization-animation-architecture.md)
record the current boundaries. At the saved Explore checkpoint, **1,027 tests passed
across 49 files**, and the production build and whitespace checks passed. These checks
have not been rerun for this documentation-only alignment. Unit tests using mocked DOM/hook boundaries do not
establish actual browser hydration, focus, touch, dialog or assistive-technology behavior.
The owner reports **62/62 manual checks passed** for the Task 015.3 Movement baseline,
including physical iPhone/iPad tests without diagnostic scripts or Web Inspector.
See the [verification record and remaining limitations](src/docs/learning-architecture.md#task-0153-verification-record).
The [Task 016 Stage 2 verification history](src/docs/learning-architecture.md#task-016-stage-2-verification-record)
records separate owner-reported results, including the final 10/10 targeted checks, and outstanding limitations.
The [Stage 3 closing record](src/docs/learning-architecture.md#task-016-stage-3-closing-verification-record)
records the historical 933 passing automated tests across 45 files, a passing production build and
whitespace checks, and the separate owner-reported manual rounds (21/0/2, 11/0/0 and
12/0/0 passed/failed/pending). Stage 3 is an intermediate development checkpoint;
Task 016 acceptance, later activities and formal accessibility verification remain incomplete.
Those historical browser checks do not certify the Lovable migration or pending v2.1 lesson.
