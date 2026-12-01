# Learning architecture

Status: structural reset and lesson entry implemented. Explore contains only the
approved first Movement activity; Math and Transformer remain empty.
The owner's approved handwritten design guides the architecture. Permanent workflow:
**Think → Design → Build → Verify.** Do not independently invent layouts, features or content.

## Navigation

Transformer Math Lab → Subject → Topic → Lesson → Explore / Math / Transformer.

- `/`: Transformer Math Lab, linking to Linear Algebra.
- `/learn/linear-algebra/`: subject, linking to Vectors.
- `/learn/linear-algebra/topics/vectors/`: topic, linking to What Is a Vector?
- `/learn/linear-algebra/vectors/`: lesson with three simple entry buttons.
- `/learn/` remains a redirect to `/`.

Minimal lesson frontmatter remains in the existing Astro content collection so the
lesson route and navigation stay valid. The dynamic route uses that metadata, not MDX
lesson bodies. There is no new curriculum framework or alternate routing system.

## Workspaces

`LearningWorkspace.tsx` provides three dedicated native modal frames on the existing
lesson page. A close control at the top left returns to that page and restores focus
to the appropriate entry button. Escape also closes the active frame. Other page
content is inert while a native modal is open. Only one frame is open at a time;
frames remain mounted behind hidden attributes. No persistent progress is implemented.

- **Explore:** centered heading, thin horizontal progress bar and Activity 01 — Movement.
  Drag the blue point to the orange point, use Check for feedback, or Start over.
  Native movement ranges are available in Keyboard controls. There is no Previous
  control because no previous activity exists, and no subsequent activity or completion
  screen is invented. The existing progress baseline remains zero; no sequence or
  completion-tracking model is introduced by this activity.
- **Math:** heading, vertically scrollable area for future mathematical visualizations,
  explanations, formulas, derivations and animations, plus a Back control.
- **Transformer:** heading, vertically scrollable area for future computational examples,
  mathematical explanations, visualizations and animations, plus a Back control.

The frames use the existing typography, colors and flat controls, with natural content
height and scrollable viewport overflow. Without JavaScript/native dialog support,
entry and return links provide in-page access to the same frames. Movement renders its
initial two-point field and instruction; manipulation and Check require JavaScript.
Math and Transformer contain neutral empty-state messages only.

## Explore activity composition

**One screen, one activity.** An activity should normally fit the available viewport
without unnecessary vertical scrolling. Keep Close, the heading and progress,
instruction, visualization, relevant controls, feedback and bottom navigation visible.
Use flexible, viewport-aware visualization sizing, not a fixed-height content box.
Small screens, landscape orientation, enlarged text and expanded keyboard controls
may require scrolling; never clip content or disable that necessary access.

`ExploreActivityLayout.tsx` provides presentation for an instruction, visualization,
optional controls, shared feedback and bottom navigation. The primary action is
horizontally centered; Previous is bottom left only when a previous activity exists.
The activity owner supplies a **Check** callback for a challenge or **Continue** for
a short visual/animated explanation. Navigation remains independent of mathematical
validation. No answer or correctness requirement is imposed by the layout.

Short visual explanations may appear between interactions; detailed mathematical
explanations belong in Math. All activity types participate in the same lesson
sequence and progress system, rather than maintaining separate explanation/challenge
progress. This is the approved composition policy, not a new sequence implementation:
only Movement exists, and the workspace's zero progress baseline remains unchanged.

`ActivityFeedback.tsx` presents unanswered, correct and incorrect states. Activities
own the contextual messages and validation; the component owns status wording, colors
and a polite, atomic status region. It reserves a two-line feedback slot to reduce
layout shifts, growing naturally for longer text. It never announces changing position
values or moves focus. Both correctness states include visible words, not just color.

## Movement activity implementation

`VectorLessonWorkspaces.tsx` supplies one `MovementActivity` React child to the existing
workspace; it introduces no activity framework or cross-island messaging. Local state
holds one point and a submitted feedback flag. Dragging, keyboard ranges and reset use
the pure reducer in `src/lib/activities/movement.ts`. Any edit clears feedback; only
Check evaluates, with unlimited attempts. Close/re-entry keeps the same mounted activity.
Hidden ancestors cancel capture, and late hidden pointer updates are ignored.

The field has two PointMarkers, no grid/axes/arrows/notation, and a ring distinguishing
the stationary destination beyond color. Internal Euclidean coordinates are bounded to
[-4,4] × [-2,2], quantized to tenths for pointer/keyboard synchronization and rendered
with equal scale. Check accepts center distance ≤ 0.3 units (16.5 SVG units), plus an
eight-ulp input-scale allowance for decimal boundary arithmetic. No coordinates or
formula are shown to learners. Feedback is announced only on Check, not continuous
movement. Browser pointer capture, touch precision, native ranges, focus and screen-reader
behavior remain to be verified on actual devices.

Movement uses the shared activity layout. Its unchanged 600 × 360 SVG viewBox and
coordinate transformation retain equal scaling. Presentation width is now limited
by available width and a height budget of `clamp(11rem, 36dvh, 20rem)` (with a `vh`
fallback), giving a desktop maximum width of about 533px at a 16px root size, instead
of 600px. Start over and the keyboard disclosure share a row when space permits;
expanded keyboard controls grow naturally. Neither sizing nor feedback changes the
authoritative point, tolerance, pointer capture or hidden-workspace cancellation.

## Engineering boundaries

Preserve pure mathematics, coordinate transformations, rendering primitives, playback,
pointer interactions and generic exercise infrastructure. Retained laboratories and
animations are library components, not automatically published curriculum. The vector
construction renderer accepts mathematical parameters rather than a fixed lesson example.
General displacement/reveal/translation-bound calculations live in `src/lib/math/displacement.ts`;
authored variation banks and activity-specific reducers have been removed.

Mathematical state stays separate from SVG/client coordinates, timing and presentation.
Future approved activity composition must preserve mounted state, pause hidden animation,
cancel hidden pointer interaction and provide keyboard/nonvisual alternatives. The
existing hooks retain their visibility and reduced-motion policies. Do not build an
activity specification language, event bus or new interaction framework for empty frames.

## Reset and verification boundaries

Obsolete lesson bodies, authored exercises, phase/tab navigation, previews and content
archives were removed under the approved cleanup plan. Their previous implementation
is preserved by Git checkpoint `3e37765`; no archive copies remain in the active app.
The old phase/activity/tab fragments are retired. The four page routes remain unchanged.

Generic tests were decoupled from removed lesson banks. Pure mathematical and engineering
coverage remains; obsolete educational and architecture-specific tests were removed or
replaced. Mocked lifecycle tests cover contracts, not actual native dialog focus/inertness,
hydration, event ordering, physical touch, VoiceOver or Strict Mode scheduling. Browser
verification of the new structure remains outstanding. New curriculum requires a separate
approved Think → Design → Build → Verify cycle.
