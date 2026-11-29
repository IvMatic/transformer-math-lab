# Visualization and animation architecture

Status: approved architectural direction; implementation pending.
Baseline inspected: `be54e55`, branch `feature/visual-learning-architecture`.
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
- `src/components/animations/VectorConstruction.tsx` currently owns its scene,
  requestAnimationFrame loop and controls. Its progress runs from 0 to 3, with
  nominal 1.5-second segments and capped frame deltas. Reduced motion is checked
  only when Play is pressed; hidden-panel and dynamic preference handling are missing.

There is no shared scene function, playback controller or playback adapter yet.
The application still renders four lesson tabs; the approved three-tab migration
remains a separate task.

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

## First playback contract — future implementation

Keep the controller small and independent of React and browser APIs. Supply timestamps
from the adapter so timing and commands can be tested deterministically.

- **Play/pause:** play resumes from the current position; pause freezes it. At the
  endpoint, playback remains complete until reset, replay or seeking changes position.
- **Reset/replay:** reset returns to the beginning paused; replay restarts from the
  beginning and requests playback, subject to visibility and reduced-motion policy.
- **Seeking:** finite positions are bounded to the timeline and seeking pauses
  playback. Manual Previous/Next selects authored construction boundaries through the
  same mechanism. Seeking to the endpoint sets completion; seeking away clears it.
- **Timing/completion:** use monotonic active elapsed time and an explicit positive,
  finite duration, not frame counts or incremental mutation of geometry. Bound the
  final position and stop scheduling at completion. Foreground stalls advance by
  elapsed active time; there is no silent per-frame delta cap. This differs from the
  legacy animation and must be tested deliberately while preserving its nominal duration.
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

1. Extract and test the pure VectorConstruction scene function, including stage
   boundaries, signed/zero components and deterministic seeking to the same scene.
2. Extract and test the playback controller: commands, timing, seeking and completion.
3. Create a small React playback adapter with visibility, reduced-motion and cleanup
   handling; keep browser scheduling separate from the pure controller.
4. Refactor VectorConstruction using existing visualization primitives, preserving its
   educational content, nominal timing and accessible controls.
5. Verify playback, seeking, lifecycle interruption, accessibility and actual browser
   integration before applying the infrastructure to additional activities.
6. Implement the three-tab lesson navigation as a separately scoped change under ADR 001.
7. Compose the first Interactive Experience under that architecture using existing
   illustrations, animation, manipulation and challenges as educationally appropriate.

Each step is future scoped work, not an implemented capability or a requirement to
deliver the whole sequence together.

## Verification limits and technical debt

Pure unit tests should cover scene geometry, frame-partition-independent timing,
commands, invalid inputs and numerical boundaries. Existing mocked hook/DOM interaction
tests establish handler contracts, not actual React hydration, native event timing,
pointer capture, focus, disclosure behavior or mounted state across navigation.
Future browser-based integration testing remains technical debt.

The developer previously reported Safari desktop and responsive browser checks of the
existing experience. Those checks do not verify the proposed playback infrastructure.
Browser verification of seeking, hidden panels, document visibility, preference changes,
cleanup and responsive geometry remains outstanding for its implementation. Physical
touchscreen interaction and assistive-technology behavior also remain unverified;
neither full accessibility compliance nor cross-browser coverage is established.

This documentation task changes no application code, tests, lesson content or routes.
