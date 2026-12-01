# Learning architecture

Status: structural reset implemented; educational content is intentionally empty.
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

- **Explore:** heading, horizontal progress bar, central activity area and bottom-left
  Previous activity control. Continue/Check belongs to the current authored activity.
  Currently there are no activities: normalized progress is zero and Previous/Continue
  are disabled. The baseline is not an invented activity count or completion gate.
- **Math:** heading, vertically scrollable area for future mathematical visualizations,
  explanations, formulas, derivations and animations, plus a Back control.
- **Transformer:** heading, vertically scrollable area for future computational examples,
  mathematical explanations, visualizations and animations, plus a Back control.

The frames use the existing typography, colors and flat controls, with natural content
height and scrollable viewport overflow. Without JavaScript/native dialog support,
entry and return links provide in-page access to the same empty frames. They contain
neutral empty-state messages only, with no old educational content or sample activities.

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
