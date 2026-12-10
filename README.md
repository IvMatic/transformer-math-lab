# Transformer Math Lab

Learn for fun.

Workflow: **Think → Design → Build → Verify.** Follow the owner's approved handwritten
design and [AGENTS.md](AGENTS.md). Do not add layouts, features or educational content
without approval.

## Current structure

Homepage → Subject → Topic → Lesson → **Explore / Math / Transformer**.
The lesson has three entry buttons. Each opens a dedicated workspace; Close returns
to the lesson, and Math/Transformer also have Back controls. Explore contains Activity 01 — Movement:
move a blue point to an orange destination, Check, or Start over. Physical arrow keys
provide the non-dragging alternative; Tab can focus the blue point directly. Both
methods share the same position. There is no on-screen directional panel, Previous,
activity-selection menu or lesson-completion screen. A successful Movement check enables
explicit Continue into three displacement challenges in one continuous lesson.
Each destination Check gives correctness feedback; a successful Check becomes Continue
to the arrow question. Tiles select an answer; Check validates it. A correct submission
reveals the growing displacement arrow and explanation on the same screen, with a static
final scene for reduced motion or interrupted playback.
The last correct answer remains visible until Continue opens “What is displacement?”,
an integrated concept explanation with three selectable visual examples. It retains 2/5
progress and has no Continue into the still-unimplemented next activity.
Math and Transformer remain empty; no old lesson passages are published.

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
TypeScript, MDX, SVG and KaTeX, with local Geist Sans fonts. No new dependencies are needed.

[Learning architecture](src/docs/learning-architecture.md),
[Design system](src/docs/design-system.md),
[Learning experience standards](src/docs/learning-experience-design-system.md) and
[Visualization/animation architecture](src/docs/visualization-animation-architecture.md)
record the current boundaries. Unit tests using mocked DOM/hook boundaries do not
establish actual browser hydration, focus, touch, dialog or assistive-technology behavior.
The owner reports **62/62 manual checks passed** for the Task 015.3 Movement baseline,
including physical iPhone/iPad tests without diagnostic scripts or Web Inspector.
See the [verification record and remaining limitations](src/docs/learning-architecture.md#task-0153-verification-record).
The [Task 016 Stage 2 verification history](src/docs/learning-architecture.md#task-016-stage-2-verification-record)
records separate owner-reported results, including the final 10/10 targeted checks, and outstanding limitations.
The [Stage 3 closing record](src/docs/learning-architecture.md#task-016-stage-3-closing-verification-record)
records 933 passing automated tests across 45 files, a passing production build and
whitespace checks, and the separate owner-reported manual rounds (21/0/2, 11/0/0 and
12/0/0 passed/failed/pending). Stage 3 is an intermediate development checkpoint;
Task 016 acceptance, later activities and formal accessibility verification remain incomplete.
