# Visualization and animation architecture

Status: animation foundation implemented through Task 007.4; browser verification
partially complete. Three-tab navigation is implemented in Task 007.6; Task 007.8.2
composes the first three immersive vector activities. Further curriculum remains pending.
Original inspection baseline: `be54e55`, branch `feature/visual-learning-architecture`.
Related decisions: [Learning architecture](learning-architecture.md),
[ADR 001](adr/001-three-tab-learning-architecture.md) and
[Learning Experience Design System](learning-experience-design-system.md).

## Existing capabilities

Retain Astro, React, TypeScript, MDX, KaTeX and SVG. Preserve existing mathematical
functions, visualization primitives, interaction hooks, exercises, authored lessons
and deferred educational sources. No replacement stack or dependency is needed.

- `src/lib/math/` provides vector operations, coordinate transformations, bounded
  experiment reducers, magnitude geometry and coordinate projections.
- `src/components/visualization/` provides CartesianPlane, VectorArrow and PointMarker.
  `src/components/lessons/vectors/DisplacementIllustration.tsx` demonstrates static
  scene composition using those primitives.
- `src/lib/interaction/coordinateDrag.ts` and `src/hooks/useCoordinateDrag.ts` handle
  pointer lifecycle and client-to-SVG-to-mathematical coordinate conversion.
- `src/components/exercises/`, `src/lib/exercises/` and `src/components/learning/`
  supply numerical and missing-value exercises, choice feedback, hints, disclosures
  and approved experiment actions. These are reusable without requiring every activity
  to follow the same sequence.
- `src/lib/math/vectorConstruction.ts` implements the pure deterministic construction
  scene function. Parameters and progress in [0,3] produce mathematical geometry and
  stage information, independent of playback and SVG coordinates.
- `src/lib/animation/playback.ts` implements the reusable pure playback reducer with
  one normalized position in [0,1], playback commands and configurable timing policy.
- `src/hooks/useAnimationPlayback.ts` implements the React browser adapter: frame
  scheduling, timestamp baselines, cleanup, document/hidden-ancestor pausing and dynamic
  reduced-motion handling. These lifecycle behaviors have mocked automated coverage;
  actual browser verification remains incomplete as listed below.
- `src/components/animations/VectorConstruction.tsx` composes the scene function,
  playback hook, CartesianPlane, VectorArrow, PointMarker and shared coordinate
  transformations. It maps normalized position u to construction progress t = 3u,
  preserving vector (3,2), stage semantics, 4500 ms duration and the explicit 100 ms
  frame cap. Local timing and scene calculation have been removed. Playback, manual
  stepping and continuous seeking are available in the existing integrated preview
  at `/previews/vectors-integrated/`.

Task 007.6 implements the three-tab shell with existing-content mapping. Further
activity composition remains separately scoped. The approved architectural separation below is unchanged.

## Separation of responsibilities

| Layer | Responsibility |
| --- | --- |
| Mathematical scene | Pure, deterministic `scene(parameters, timelinePosition)` returning mathematical geometry and construction stage. No clock, DOM, React state or SVG coordinates. |
| Playback controller | One timeline position and playback status; advance presentation time and process playback commands. No mathematical geometry or rendering. |
| React adapter | Connect the controller to requestAnimationFrame, React updates, visibility, motion preferences and cleanup. |
| Rendering | Convert scene geometry with existing coordinate transforms and render SVG primitives, labels and accessible descriptions. |
| User interaction | Dispatch validated parameter changes or playback commands. Preserve parent-owned constraints, keyboard alternatives and pointer mechanisms. |
| Educational composition | Author explanations, illustrations, animations and challenges with existing MDX and React composition. Keep content separate from timing and mathematical algorithms. |

Maintain one authoritative parameter state and one timeline position; derive geometry
instead of caching animated endpoints independently. Mathematical positions remain
independent of SVG user coordinates and browser client pixels. Preserve equal axis
scaling where Euclidean geometry requires it. Scene assumptions, valid domains,
degenerate cases and floating-point tolerance policies must be explicit and tested.
Unresolved display geometry must not change mathematical state or imply exact zero.

Static illustrations, manual construction steps and animation should be able to sample
the same scene function. These functions are concept-specific: arbitrary interpolation
must not replace mathematically valid construction or constraint-preserving motion.

## Playback contract and implemented foundation

The implemented reducer is independent of React and browser APIs. The adapter derives
elapsed milliseconds from supplied animation-frame timestamps, allowing deterministic
tests without real waiting.

- **Play/pause:** play resumes from the current position; pause freezes it. At the
  endpoint, playback remains complete until reset, replay or seeking changes position.
- **Reset/replay:** reset returns to the beginning paused; replay restarts from the
  beginning and requests playback, subject to visibility and reduced-motion policy.
- **Seeking:** finite positions are bounded to the timeline and seeking pauses
  playback. Manual Previous/Next selects authored construction boundaries through the
  same mechanism. Seeking to the endpoint sets completion; seeking away clears it.
- **Timing/completion:** use monotonic active elapsed time and an explicit positive,
  finite duration, not frame counts or incremental mutation of geometry. Bound the
  final position and stop scheduling at completion. The reducer consumes the full
  supplied elapsed interval by default, with no silent cap. An explicit optional
  `maxFrameMs` consumes only the capped interval and discards excess time. The integrated
  VectorConstruction selects 100 ms to preserve its legacy interrupted-frame behavior;
  this policy intentionally depends on frame partitioning and is not mandatory for
  future animations.
- **Visibility:** pause when a containing lesson panel becomes hidden or the document
  becomes hidden. Preserve position, discard the previous frame timestamp and require
  explicit Play on return; hidden time must not advance the construction. Do not rely
  on browser frame throttling or unmounting, since lesson panels remain mounted.
- **Lifecycle:** cancel scheduled frames and remove listeners/observers on cleanup.
  Repeated Play must not create concurrent loops; pause/resume must not reuse stale
  timestamps. Handle effect reconnection without leaking frames or resetting geometry.
- **Reduced motion:** observe preference changes, not just the Play click. Pause when
  reduction is requested and suppress continuous playback while it remains enabled.
  Preserve manual stepping, seeking and access to static key/final scenes. Returning
  to normal motion does not automatically resume playback. Global CSS alone cannot
  stop a JavaScript animation loop.

These are presentation-time semantics, not a numerical simulation solver. Parameter
changes should pause playback and recompute from the current timeline position unless
a later concept explicitly requires a different, documented policy.

## Accessibility and composition

Use labeled native playback controls, visible focus, keyboard-accessible seeking and
manual steps. Provide concise stage descriptions and equivalent non-animated scenes;
do not announce every animation frame. Preserve scientific typography, semantic colors,
responsive SVG geometry and alternatives to color-only meaning.

Compose related controls and mathematical state within a local React owner when they
need live communication. Use MDX for authored ordering and static explanations; do not
assume separate Astro islands share React state. Preserve existing feedback and
exercise validation instead of introducing a universal activity lifecycle now.

Avoid premature generic frameworks, scene graphs, event buses, symbolic parsers and AI
infrastructure. Future AI-assisted composition must use validated mathematical components,
stable educational identifiers and approved actions, with mathematical review. This
document authorizes no generated-code execution or new composition language.

## Incremental implementation sequence

1. **Completed:** extract and test the pure VectorConstruction scene function,
   including boundaries, signed/zero components and deterministic scene sampling.
2. **Completed:** extract and test the playback reducer, including commands, timing,
   seeking and completion.
3. **Completed:** create the React playback adapter with visibility, reduced-motion
   and cleanup handling; browser scheduling remains separate from the pure reducer.
4. **Completed:** refactor VectorConstruction using existing visualization primitives,
   preserving educational content and nominal timing, and providing manual controls.
5. **Partially verified:** validate playback, seeking, lifecycle, accessibility and actual
   browser integration before applying the foundation to additional activities. See
   the verification record and outstanding checks below.
6. **Completed in Task 007.6:** implement three-tab navigation under ADR 001, preserving
   the animation foundation and existing content sources.
7. **Initial composition implemented in Task 007.8.2:** the published vector introduction
   uses `LearningWorkspace` and `VectorIntroductionExperience` for movement, a displacement
   reveal and free-vector translation. `vectorIntroduction.ts` computes deterministic
   reveal geometry; the existing playback adapter supplies the timeline (1800 ms, full
   elapsed timing). Show whole arrow seeks manually and remains available under reduced
   motion. Activities and exit/re-entry use hidden attributes with mounted state; previous
   animations and challenges remain preserved. More curriculum and native-browser
   integration verification remain outstanding.

Completion of implementation steps does not establish complete browser or accessibility
verification. The remaining steps do not authorize further application changes here.

## Verification limits and technical debt

### Automated verification

Task 007.4 validation passed: **751 automated tests across 32 files**, production
build and Git whitespace checks. This records the completed implementation run; this
Task 007.5 documentation update does not rerun tests or the production build.

Pure unit tests cover scene geometry, commands, validation, completion and both full-
elapsed and explicit capped timing. Hook lifecycle tests use controlled timestamps,
mocked browser APIs and a mocked hook/commit harness. Component integration tests use
real scene/reducer logic with a mocked playback-hook boundary. They establish contracts,
not actual React hydration, native event timing, pointer capture, focus, disclosure
behavior, hidden-panel scheduling or real Strict Mode lifecycle ordering. Future
browser-based integration testing remains technical debt.

### Developer-reported Safari verification

Manual Safari verification: **12 of 18 checks passed; no reported failures**. Playback,
pause, resume, replay, reset, seeking, manual stepping, mathematical geometry and
responsive layouts were verified. These are developer-reported actual browser results,
separate from the mocked automated tests. The outstanding checklist below groups
verification areas rather than assigning one item to each of the 18 checks.

### Outstanding verification

- Keyboard controls and focus behavior.
- Background-document pausing.
- No automatic resume after visibility interruptions.
- Reduced-motion behavior, including preference changes during playback.
- Physical touchscreen interaction.
- VoiceOver behavior.
- Actual hidden-panel behavior and React Strict Mode lifecycle verification.

These remain unverified, not reported failures. Full accessibility compliance and
cross-browser coverage have not been established. This status update changes no
application code, tests, lesson content, routes or approved architectural principles.
