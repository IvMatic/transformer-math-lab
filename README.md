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

The current working tree implements all eight Explore steps:

1. Movement from (1,1) to (5,4), using dragging or physical arrow keys. Check is visible
   from the beginning; reaching the destination alone does not evaluate or advance.
   Correct feedback enables Continue; editing clears feedback; Start over restores (1,1).
   No directional-button panel or reserved panel space is displayed.
2. Identify the displacement: select A→B, B→A or O→B for the familiar journey.
3. Reverse the movement: the same example, now from B back to A.
4. “A vector describes a displacement.”: one animated plane connects movement,
   positions, the displacement arrow, directed notation and reversal.
5. Horizontal and vertical components: enter the two signed changes using stacked
   slots and numerical tiles; Check animates the actual submitted changes.
6. Signed and zero components: select all leftward vectors with no vertical change.
7. Predict the destination: apply (3,−2) from (−3,3), then check the selected endpoint.
8. “Two numbers. One vector.”: one animated plane connects components, notation,
   equivalent translated arrows and zero cases.

The prediction questions capture immutable submitted geometry and animate that actual
arrow for correct and incorrect answers before evaluation. Why? supplies the authored
explanation; retry retains the selection and reset clears the current step. Existing
keyboard, native SVG pointer, visibility and reduced-motion safeguards remain.

The coordinator registers exactly eight steps, including two unassessed discoveries.
Step 4 continues to Step 5. Explicit Continue after Step 8 shows Explore complete at
8/8; Back to lesson closes the workspace. Closing/reopening preserves the current
mounted activity or completion view. Math and Transformer remain empty; their completion
is not claimed. XP and persistent progression are not implemented.

Checkpoint `3445d64704d7be3e41f61b3203e04301800b8c03` preserves the previous 5/13 migration;
`93307fdf4491f96dd4460a6c96cb9d812dc4a6b7` saves the approved documentation. The current
Group A checkpoint (`321ac82d920c91cc3c96194a9281b410c074afcf`) preserves the approved refinements.
Task 03 Group B remains uncommitted and awaits owner visual review.
Physical-device, native-browser and accessibility QA remain pending; see the
[Task 02 verification record](src/docs/learning-architecture.md#task-02-group-a-checkpoint-verification).

## Approved Lesson 01 target — implementation pending

- **Explore:** exactly eight steps, six challenges and two animated conceptual discoveries.
- **Math:** one continuous page, six sections and two shared visualization families
  originating in Explore.
- **Transformer:** one continuous scientific page with three connected sections.

All eight v2.1 Explore steps are implemented, pending Group B review and integrated QA.
The old five-activity and 13-experience plans remain historical. Math and Transformer
content are pending.
The complete [Consolidated UX/UI & Engineering Handover v1.0](src/docs/ux-ui-engineering-handover-v1.0.md),
dated December 14, 2026 and explicitly approved for engineering planning, is preserved.
It is the owner's primary Lesson 01 authority and takes precedence over conflicting
chapter-level details. It defines all eight steps, both visualization families, six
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
