# Transformer Math Lab

**Learn for fun.**

Transformer Math Lab is an independently developed educational and research-oriented
software platform connecting interactive linear algebra with the vector representations
used in Transformers. It combines mathematical explanations, reusable visualizations
and a bounded prototype for AI-assisted lesson authoring.

**Status:** development software, prepared for review as a v0.1 academic portfolio
candidate. This document does not announce a tagged release or validated research results.

## Motivation

The project connects geometric intuition, mathematical notation and scientific
applications within one learning environment. Its engineering question is how externally
authored mathematical lessons can be represented as structured data and rendered by
trusted software, with deterministic mathematical validation rather than generated code
or authoritative AI answer keys.

Software correctness, educational effectiveness and scientific evidence are treated as
separate responsibilities. The current implementation demonstrates the software approach;
it does not establish improved learning outcomes or new findings about trained models.

## Three connected workspaces

| Workspace | Current implementation |
| --- | --- |
| **Explore** | The eight-step *What Is a Vector?* lesson: direct point manipulation, numerical displacement prediction and two animated conceptual discoveries. Check captures immutable submissions; incorrect predictions show their actual mathematical consequences before feedback. Progression is explicit and workspace state is retained. |
| **Math** | A continuous interactive textbook covering positions, coordinate differences, signed components, pair/column notation, reversal, equality, zero vectors and real/complex coordinate representations. Two shared visualization families support dragging, keyboard controls, Reset, Replay and Swap, alongside equations and expandable derivations. |
| **Transformer** | A connected scientific teaching page with token-ID lookup, signed component bars and inspectable higher-dimensional heatmaps. Dimensions 6, 32, 128 and 768 use deterministic synthetic examples, not trained-model measurements or inference. |

Explore and Math have owner-approved reference presentations. Transformer is implemented
but its visual and integrated browser/accessibility acceptance remain outstanding.
The broader chapter curriculum is planning context, not a claim that later lessons exist.

## Structured AI-assisted lesson generation

The experimental workflow is:

1. An external author or ChatGPT supplies a JSON lesson document.
2. A strict versioned schema checks its structure and supported activity types.
3. Trusted mathematical functions derive answers and validate solvability, numerical
   choices, coordinate bounds and explanation-template prerequisites.
4. A thin renderer maps validated steps to existing React activities and shared SVG figures.
5. Human review assesses educational meaning, visual readability and accessibility.

Version one supports Movement, displacement prediction and the two conceptual-discovery
families. Version two adds reusable Vector Addition prediction and discovery activities,
including configurable seven-choice component selectors. Existing version-one contracts
remain unchanged. Lesson order and length come from validated data rather than a fixed
universal sequence.

An externally generated nine-step vector lesson and a nine-step addition lesson are
available as development-only candidates. The addition candidate passes structural and
mathematical validation without corrections; its documented label-readiness warnings
remain outstanding. Valid mathematical data can still require visual or educational work.

There is **no in-application AI API, trained generative model, learner model, personalization
or adaptive curriculum system**. The prototype concerns externally generated structured
content, not demonstrated autonomous teaching.

See the [generation contract, decisions and verification records](src/docs/learning-architecture.md#vector-addition-capability--ge-0053)
and the [generated addition candidate report](src/docs/learning-architecture.md#first-generated-vector-addition-lesson--ge-0054).

## Mathematical and software infrastructure

- Pure TypeScript mathematics separated from rendering, interaction and progression.
- Equal-scale Cartesian planes, vector arrows, point markers, coordinate transformations
  and adaptive label placement; zero vectors have no arbitrary directional arrowhead.
- Shared native Pointer Events dragging and activity-scoped keyboard interaction.
- Animated predictions, immutable submissions, retry/reset guards, visibility cancellation
  and reduced-motion alternatives through reusable playback hooks.
- Linear mathematical movement at a shared speed of **4.0 units per second**, with duration
  derived from distance and previews retargeted from their currently displayed state.
- KaTeX equations with HTML and MathML output; synthetic numerical data shared consistently
  between notation, bars, heatmaps and indexed component inspection.

The stack is **Astro, React, TypeScript, MDX, CSS, SVG, KaTeX and Vitest**. Astro supplies
static pages and React islands; no backend is required for the current lessons.
The interface follows the approved Lovable visual reference integrated into this stack.

```text
src/content/explore/   Structured reference and experimental lesson documents
src/lib/math/          Mathematical functions and pure scene calculations
src/lib/activities/    Schemas, validation, templates and activity state
src/lib/animation/     Shared mathematical timing and playback calculations
src/lib/interaction/   Coordinate dragging and directional interaction logic
src/lib/visualization/ Label-placement and presentation geometry
src/hooks/             React adapters for interaction and playback
src/components/        Learning controls, visualizations and lesson composition
src/dev/               Isolated preview pages and addition candidate fixtures
src/docs/              Architecture, curriculum, design and verification records
```

## Installation and execution

Requirements: **Node.js >=22.23.4** and npm. The current verification environment uses
Node.js 24.22.1 and npm 11.19.1. Install the versions recorded in `package-lock.json`:

```sh
git clone --branch feature/generative-explore https://github.com/IvMatic/transformer-math-lab.git
cd transformer-math-lab
npm ci
npm run dev -- --background
```

These commands explicitly select the portfolio development branch. For an existing
checkout, run npm commands from the directory containing `package.json`.

Open the URL printed by Astro, normally `http://localhost:4321/`. The reference lesson is
at `/learn/linear-algebra/vectors/`. Use the reported port if 4321 is occupied.
No API key or external AI service is needed. Dependency installation needs registry access;
Google Fonts supplies the primary typefaces, with a local fallback that may look different offline.

Manage the background development server with:

```sh
npm run dev -- status
npm run dev -- logs
npm run dev -- stop
```

### Experimental previews

These routes exist only under the development server and are excluded from production:

| Route | Content |
| --- | --- |
| `/_dev/explore-preview` | Externally generated nine-step vector lesson, schema version one |
| `/_dev/vector-addition/ordinary` | Ordinary-addition capability fixture |
| `/_dev/vector-addition/cancellation` | Order-comparison and cancellation capability fixture |
| `/_dev/vector-addition/beginner` | Externally generated nine-step Vector Addition candidate |

They preserve the production lesson and do not constitute published or fully accepted
curriculum. Their preview pages expose outstanding visual-readiness warnings.

## Testing and reproducibility

```sh
npm test
npm run build
git diff --check
npm run preview
```

The portfolio baseline has **2,822 passing tests across 75 files** and a passing static
production build. Build output is written to `dist/`; `npm run preview` serves that output,
without experimental routes.

Tests cover independent mathematical examples, exhaustive permitted numerical predictions,
strict document validation, rendering, state transitions and animation lifecycle contracts.
The committed lockfile, fixed lesson documents, deterministic synthetic data and shared
mathematical policies support reproduction. No runtime model download or training is required.

Server-rendering and controlled-hook tests do not certify actual browser hydration, native
focus/touch behavior, screen-reader support or educational effectiveness. Historical manual
checks apply to their named checkpoints, not every subsequent change.

## Current limitations

- Generated lessons remain experimental. The addition candidate retains **eleven aggregated
  label-readiness warnings**, including some correct submissions. Exact triggering states,
  unverified preview sweeps and the publication boundary are recorded in the
  [candidate report](src/docs/learning-architecture.md#exact-outstanding-candidate-warnings).
- Comprehensive device/browser, keyboard/focus, zoom, VoiceOver, forced-colors, system
  reduced-motion and formal accessibility acceptance remain outstanding as documented.
  Implemented alternatives are not a claim of WCAG certification.
- Transformer examples are synthetic teaching data. Token embeddings are distinguished
  from contextual model representations; switching dimensions selects separate illustrative
  vectors rather than extending a learned embedding.
- Educational effectiveness has not been validated through learner studies. XP, rewards,
  persistent learner progress and adaptive teaching are not implemented.
- The [scientific workspace verification record](src/docs/learning-architecture.md#transformer-workspace--task-062)
  retains the unresolved Safari Console issue and separate dependency-security maintenance.

## Future research directions

These are proposed directions, not implemented systems or completed studies:

- **Adaptive mathematical learning:** reviewed AI-assisted authoring, learner models,
  personalization and evaluation of educational effectiveness.
- **Mechanistic interpretability:** reproducible inspection of trained-model representations
  and interventions, with measured evidence distinguished from teaching examples.
- **Numerical linear algebra:** numerical stability, finite-precision behavior and algorithms
  that connect mathematical explanations with reliable computation.
- **Efficient inference:** investigation of computational and memory costs, numerical trade-offs
  and reproducible benchmarking. No inference optimization results or kernels are claimed.

## Documentation and attribution

- [Learning architecture and engineering decisions](src/docs/learning-architecture.md)
- [Visualization, interaction and animation architecture](src/docs/visualization-animation-architecture.md)
- [Design system and mathematical palette](src/docs/design-system.md)
- [Learning-experience and mathematical accuracy standards](src/docs/learning-experience-design-system.md)
- [Lesson 01 curriculum and handover v2.2](src/docs/lesson-01-handover-v2.2.md)
- [Chapter curriculum and preliminary later-lesson context](src/docs/chapter-01-vectors-curriculum-v1.0.md)
- [Contributor/agent instructions](AGENTS.md)

A project-level software license has not yet been declared. Existing third-party notices
are retained for [Lucide icon paths](public/licenses/lucide.txt) and the
[Geist font](public/fonts/geist/OFL.txt). No license is added or changed by this preparation.
