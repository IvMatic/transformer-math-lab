# Visualization and animation architecture

Status: reusable mathematical/animation foundation retained through the clean structural
reset. Explore Movement reuses PointMarker, coordinate transformations and the pointer
hook. No animation is published; Math and Transformer remain empty. See
[learning architecture](learning-architecture.md).

## Retained stack and capabilities

Keep Astro, React, TypeScript, MDX, SVG and KaTeX. No new dependency or framework is needed.

- `src/lib/math/`: vector operations, validated uniform coordinate transformations,
  bounded tick generation, construction scenes, magnitude geometry, direction/polar
  operations, higher-dimensional projections and reusable displacement geometry.
- `src/components/visualization/`: CartesianPlane, VectorArrow and PointMarker.
- `src/lib/animation/playback.ts`: pure playback state transitions.
- `src/hooks/useAnimationPlayback.ts`: browser playback adapter.
- `src/lib/interaction/coordinateDrag.ts` and `src/hooks/useCoordinateDrag.ts`: validated
  client-to-SVG-to-mathematical conversion and pointer lifecycle.
- `src/components/animations/VectorConstruction.tsx`: parameter-driven rendering adapter
  for the three-stage pure construction scene. Required `vector`, optional coordinate
  and domain configuration; the caller must fit geometry to its SVG viewport. Parameter
  changes pause playback and preserve normalized position. The adapter retains 4500 ms
  duration and explicit 100 ms frame cap; it is not published as lesson content.
- Generic exercise validators, typed configurations, mathematical inputs, feedback,
  hints and question disclosures remain available without authored lesson banks.

## Separation of responsibilities

1. Mathematical scene functions deterministically calculate geometry from parameters
   and normalized timeline position. They contain no React, DOM, timing or SVG coordinates.
2. The pure playback reducer owns one timeline position in [0,1] and playback status.
3. The React adapter manages animation frames, visibility, motion preferences and cleanup.
4. Rendering converts mathematical positions through shared transforms to SVG primitives.
5. The parent experiment owns constraints, mathematical state, controls and approved actions.
6. Educational composition follows separately approved content and the owner's design.

Keep equal axis scaling for Euclidean diagrams. Validate finite inputs/results and
handle zero, undefined direction and display-resolution limits explicitly. Never round
mathematical state merely to hide a rendering failure. A nonzero vector whose screen
endpoints coincide is not a zero vector. Labels, dashed geometry and accessible
representations must complement mathematical colors.

## Playback and interaction contract

- Play/resume advance from the current position; pause freezes it. Play at completion
  does not restart. Replay restarts explicitly; Reset returns to the beginning paused.
- Finite seeking clamps to [0,1] and pauses. Manual steps sample authored timeline
  boundaries through the same controller. Seeking away from the endpoint clears completion.
- The first animation-frame timestamp after starting establishes a new baseline.
  Subsequent monotonic timestamps supply elapsed milliseconds; clocks do not live in
  the pure reducer. Full elapsed time is default. Optional `maxFrameMs` discards excess
  elapsed time; this policy depends on frame partitioning and is not mandatory globally.
- At most one frame is scheduled per adapter. Pause, completion and unmount cancel work.
  Cleanup, effect reconnection and parameter/configuration changes must not leak callbacks.
- Document hiding and hidden containing elements pause without resetting position;
  visible re-entry never automatically resumes. Hidden time does not advance scenes.
- Dynamic reduced-motion preferences pause and suppress continuous playback while
  retaining manual seeking, stepping and static scenes. CSS alone cannot stop a JS loop.
- Pointer state tracks one active pointer, captures/releases safely, cancels interrupted
  interactions and re-reads the screen transform for responsive SVG resizing. Experiments
  retain their snapping/clamping policies outside coordinate transformations.

## Composition and verification limits

Use existing MDX and local React composition. Separate Astro islands do not share local
React state. Preserve accessible native controls, focus, nonvisual alternatives and
reduced-motion behavior. Do not announce every animation frame.

Pure tests validate mathematics and deterministic transitions. Hook/interaction tests use
controlled timestamps, retained hook slots and mocked browser boundaries. These do not
establish actual React hydration, native capture, observer/event scheduling, Strict Mode,
modal focus, touch or assistive-technology behavior. Browser-based integration testing
remains technical debt; previous browser checks of removed experiences do not verify
this reset interface.

Avoid scene graphs, global animation managers, event buses, symbolic parsers, generated
code execution and AI infrastructure. New mechanisms need a concrete approved use case.
