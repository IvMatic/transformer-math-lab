# Learning architecture

## Vector Addition capability — GE-005.3

GE-005.2's bounded contract and GE-A01–GE-A11 are project-owner approved.
GE-005.3 implements the capabilities below for isolated experimental fixtures.
Targeted owner fixture acceptance is recorded below; this is not a complete Vector
Addition lesson, publication authorization or comprehensive accessibility acceptance.
The earlier four-family GE-D02 implementation record remains historical. This
explicitly authorized extension adds two families in version two without changing version one.

### Approved GE-A01–GE-A11 decisions

| Decision | Approved requirement | Implementation and outstanding verification |
| --- | --- | --- |
| GE-A01 | Schema version 2 adds addition while preserving version-one documents, contracts, validation semantics and numerical policies. | Strict version dispatch; old four families retain their fields and −3…3 selector. |
| GE-A02 | Reuse vector arithmetic, planes, transforms, primitives, numerical controls, playback, feedback and progression; no replacement learning engine or duplicated mathematical operations. | Addition adapts derived endpoints to the existing component reducer/preview/Check composition and sequence. |
| GE-A03 | One pure deterministic scene derives intermediate/final positions, resultant, reversed construction and submitted endpoint using trusted math. | `vectorAdditionScene` and `additionPredictionScene`; finite derived geometry, immutable copies and independent mathematical tests. |
| GE-A04 | One prediction family supports horizontal, general signed and cancellation examples; retain previews, immutable submissions, delayed feedback, retry, Reset and Continue. | `VectorAdditionPrediction` reuses `GroupBChallenge`; incorrect answers retain their actual endpoints. Targeted owner fixture acceptance is recorded below; broader native/device verification remains pending. |
| GE-A05 | One discovery family supports the two trusted head-to-tail and commutativity/cancellation templates with a shared scene/figure. | `VectorAdditionDiscovery`, one SVG figure and a bounded composition on the existing playback clock. |
| GE-A06 | Option D: operand integers −3…3; resultant integers −6…6; seven distinct configurable integers per editable component in −6…6; independent lists; fixed zero; derive correct answers and require availability; preserve authored order and version-one selection. | Strict seven-item tuples plus uniqueness checks, separate active-component choices and independently derived solvability. Zero remains distinct from unanswered. |
| GE-A07 | Preserve the equal-scale [−8,8]² plane, trusted transforms, 4.0 units/second, distance-based linear motion, interruption and reduced motion; zero resultant must not suppress nonzero outward/return movement. | Same plane preset and speed helper; each construction segment has its own distance on one timeline. Reading holds are independent 650 ms phases. |
| GE-A08 | Validate operands, results, selectors, templates, relationships, every permitted endpoint and both orders; reject instead of correcting, clipping or clamping. | Exhaustive permitted submissions, both intermediate positions and conservative graphical containment; no domain overrides. |
| GE-A09 | Discoveries reference earlier validated prediction configurations: one for head-to-tail; distinct ordinary and opposite-vector challenges for comparison. Preserve GE-005.2 prerequisites. | Earlier-only same-document prediction references; no learner-attempt dependencies, discovery chains, future or cross-document references. |
| GE-A10 | First addend teal, second violet, prediction/resultant blue, target orange, support slate; evaluation green/red only; retain identities across construction order and provide non-color distinctions. | Identity-based colors, u/v labels, dashed second addend, numerical/MathML alternatives; physical/assistive verification pending. |
| GE-A11 | Invalid mathematics or clipped essential graphics fail. Label collisions are visual-readiness warnings admitted to isolated previews, requiring documented human clearance before publication. Never offset mathematical endpoints for readability. | Shared conservative label layout merges coincident identities. Normal rendering blocks unresolved warnings; only an explicit development preview admits them and lists warnings. No publication-clearance workflow is implemented. |

### Final version-two generation contract

Source of truth: [strict schemas and inferred TypeScript types](../lib/activities/exploreLessonSpec.ts).
Version two preserves lesson identity/objectives/revision fields and supports the
four unchanged version-one types plus:

- `vector-addition-prediction`: `start`, exactly two ordered `addends`, `answer`,
  `hint`, `visualization: "vector-addition-v1"`, and trusted `explanation.template`.
  Common fields remain `id`, `title`, `question`, `objectiveIds`.
- `answer.components`: horizontal then vertical; each is either
  `{ "kind": "editable", "choices": [seven distinct integers] }` or
  `{ "kind": "fixed", "value": 0 }`. `answer.notation` is `pair` or `column`.
  At least one component must be editable. Lists are independent, may be
  nonconsecutive and preserve authored order. Missing values are runtime `null`,
  never implicitly zero. The active component uses one existing seven-tile strip.
- Prediction templates: `addition-horizontal-v1` requires horizontal operands,
  editable horizontal/fixed-zero vertical input and pair notation;
  `addition-components-v1` supports general signed/zero-addend cases with compatible
  fixed-zero components; `addition-cancellation-v1` requires nonzero opposite
  addends, both components editable, zero available in both lists and column notation.
- `vector-addition-discovery` has common fields, the same visualization preset,
  and either `{ "template": "addition-head-to-tail-v1", "referenceStepId": "..." }`
  or `{ "template": "addition-commutativity-cancellation-v1", "referenceStepId": "...",
  "cancellationStepId": "..." }`. Referenced steps must be earlier addition predictions.
  The ordinary comparison requires distinct nonzero addends and a nonzero resultant;
  the separate cancellation reference requires nonzero opposite addends.

Operands are integer component pairs within −3…3. Starting positions are integer
coordinates. The trusted scene derives B = A + u, C = B + v, r = u + v,
D = A + v, and submitted P = A + w. Authored targets, answer keys, TeX/HTML,
timing, precision, color, transformation or domain overrides are not supported.
Every fixed component must agree with the derived zero result; every editable
correct component must be in its choices.

The fixed plane remains [−8,8]² with one unit of mathematical margin: A, B, C, D,
both construction orders and all permitted prediction endpoints must lie in
[−7,7]². Two editable components require 49 endpoint checks; one requires seven.
Marker/arrowhead envelopes and label boxes must remain inside the SVG. Equal
scaling never changes during preview, submission or retry. Straight segment
interiors stay within the convex endpoint bounds. Label placement uses conservative
font envelopes, not a proof of browser/font collision freedom; unresolved fallback
placements remain warnings requiring human review. Full preview sweeps are reserved
for runtime label placement without changing coordinates.

Unknown fields, versions, presets and templates are rejected. The existing document
budgets remain: 1–32 steps and objectives, text at most 1,000 characters, IDs at
most 80 characters with the existing syntax, 64 KiB compact UTF-8 JSON, depth 12,
and 5,000 nodes. No universal lesson length is imposed. Generated questions/hints
and educational quality still require human review; validation is not educational approval.

### Shared execution and experimental fixtures

The [pure scene](../lib/math/vectorAdditionScene.ts),
[bounded timeline composition](../lib/animation/vectorAdditionPlayback.ts) and
[shared figure](../components/lessons/vectors/VectorAdditionFigure.tsx) are separate
from lesson progression. Prediction reuses `useDisplacementPreview`, immutable
component submissions, `useExploreReveal`, feedback and explicit Continue.
Selecting a complete draft previews the resultant while the learner stays at A;
Check captures the selected values even during preview and moves to the actual
submitted P. Feedback follows movement. Retry retains choices and restores A;
Reset clears editable input and cancels playback. Workspace interruptions settle
through existing hooks. Zero prediction has no directional movement/arrowhead.

Discovery A constructs u then v and reveals the resultant. Discovery B compares
both orders of the familiar ordinary example, then constructs the familiar
cancellation example. It uses one figure, one playback clock, Replay and Continue.
Real-number component addition supplies the commutativity reasoning; the examples
illustrate it rather than proving a universal statement. Reduced motion and
interruptions preserve complete final geometry plus equations/text sufficient
without watching the full animation. Nonzero cancellation segments are retained.

Development-only fixtures, not a published lesson:

- [Ordinary fixture](../dev/fixtures/vector-addition-ordinary.json):
  (3,0) + (2,2) = (5,2), then head-to-tail discovery.
  Preview: `/_dev/vector-addition/ordinary`.
- [Cancellation fixture](../dev/fixtures/vector-addition-cancellation.json):
  ordinary reference, (3,−2) + (−3,2) = (0,0), then order/cancellation discovery.
  Preview: `/_dev/vector-addition/cancellation`.

The existing generated nine-step preview remains available unchanged. Route
registration occurs only for Astro `dev`; production output must contain neither
addition fixtures nor experimental routes. Both existing lesson JSON documents,
Math and Transformer remain unchanged. No dependencies, AI APIs, full addition
lesson or alternative animation controller are introduced.

Beyond the eight owner-reported targeted fixture checks below, outstanding
verification includes comprehensive desktop/mobile/iPhone/iPad native interaction
and scrolling, specific label clearance, keyboard/focus behavior, VoiceOver, forced
colors, system reduced motion and formal accessibility review. Passing automated
tests does not establish that acceptance. Publication needs educational approval
and resolution or documented clearance of visual warnings.

Automated GE-005.3 verification: 2,484 tests across 74 files passed, including
all 2,401 bounded operand-vector pairs in the pure scene, all 49 submitted vectors
for each distinct fixture challenge, selector/reference rejection, lifecycle and
both existing version-one lesson regressions. Production build passed; experimental
route/fixture identifiers were absent from the output. The development Astro page
also compiled using the installed compiler. Tracked/untracked whitespace and
relevant local documentation links passed. Browser automation was unavailable
during implementation; subsequent owner acceptance is separately recorded below.
No comprehensive physical-device or assistive-technology acceptance is recorded.
Exhaustive fixture validation reports two aggregated label-readiness warnings in
the ordinary fixture (u/v labels in `combine`) and four in the cancellation fixture
(u/v labels in both prediction steps). These concern some permitted predictions,
not invalid mathematical endpoints or clipped essential graphics. They are listed
in each development preview and require human review/clearance before publication.

### Final engineering review and development checkpoint

The project owner reports **eight targeted fixture checks passed, zero failed,
zero pending**, with no additional improvements requested. This is owner-reported
targeted fixture acceptance, separate from automated verification, comprehensive
accessibility certification and publication authorization. The aggregate report
does not identify the individual numerical configurations inspected; it therefore
does not clear the specific label findings below.

The final source review covers the approved 30-file scope against GE-D01–GE-D12
and GE-A01–GE-A11. It found no blocking engineering defect: strict version dispatch,
independent mathematical derivation, immutable submissions, constant-speed
playback, explicit progression and development-only fixture isolation are retained.
Both version-one lesson documents, Math, Transformer and dependency files remain
unchanged. This preservation checkpoint introduces no further functionality or
visual improvements and does not authorize complete-lesson generation or publication.
Fresh checkpoint verification passed: 2,484 tests across 74 files, production
build, tracked/untracked whitespace, relevant local documentation links and
production exclusion of the experimental fixtures/routes. The checkpoint remains
development-only acceptance; no publication clearance is recorded.

### Exact outstanding label-readiness configurations

The following are reproducible conservative label-solver fallbacks in the static
prediction/submission geometry used by validation. They are **outstanding visual
readiness findings**, not invalid endpoints or proven browser glyph overlaps.
Every start is A = (0,0), so the submitted endpoint P equals the listed vector w.

| Fixture and step | Fixed reference geometry | Submitted w causing fallback | Label |
| --- | --- | --- | --- |
| Both fixtures, `combine` | u = (3,0), v = (2,2), C = (5,2) | (2,−2), (4,−3) | u |
| Both fixtures, `combine` | Same ordinary reference | (5,3) | v |
| Cancellation fixture, `cancel` | u = (3,−2), v = (−3,2), C = (0,0) | (0,−3), (0,−2), (0,−1), (1,−3), (1,−2), (1,−1), (2,−3), (2,−2), (2,−1), (3,−1) | u and v |
| Cancellation fixture, `cancel` | Same cancellation reference | (1,0), (3,−3) | v only |

Thus `combine` has three warned submitted configurations in each fixture;
`cancel` has twelve. The earlier two/four counts describe **deduplicated warning
messages per fixture**, not numbers of submitted configurations. No fallback was
reported for the incomplete-draft reference layouts or completed discovery layouts
(ordinary u→v, ordinary v→u, cancellation u→v) in this enumeration. Animated
retargeting sweeps were not exhaustively visually certified by this static check.
The underlying endpoints and all proposed choices remain mathematically valid.
Warnings remain visible in the isolated preview and block the normal rendering
boundary; their specific configurations need documented human review before
publication. The eight-check acceptance report is not evidence of that clearance.

## First generated Vector Addition lesson — GE-005.4

Starting checkpoint: `843265b135937b7d7d8add82d0f0b22b2e7963f8` on
`feature/generative-explore`, initially clean. The owner supplied a nine-step
document generated externally by ChatGPT. Its JSON block is preserved verbatim in
[vector-addition-beginner-v1.json](../dev/fixtures/vector-addition-beginner-v1.json),
including whitespace and its final newline. SHA-256:
`f214b38441da4aaebfd36e7f53c3bfa79533e67da5c09e34fd19a2063eabee51`.

The existing version-two validator accepts it **without corrections**, with no
structural or mathematical errors and eleven deduplicated visual-readiness
warnings. No validator, mathematical engine, activity, rendering component or
engineering policy was changed. The existing development preview page now selects
this candidate at `/_dev/vector-addition/beginner`, preserving the two fixture
previews and the version-one generated preview. The new route is registered only
for Astro development; production must contain neither the route nor candidate data.
Existing approved lesson documents, Math, Transformer and dependencies remain unchanged.

### Independently verified mathematics

All seven predictions retain the fixed equal-scale [−8,8]² plane. Both
construction orders and all **301** permitted submitted vectors fit the required
[−7,7]² endpoint margin. A wrong answer retains its actual A + w endpoint.
The following expected positions/results are independently recorded in the
[candidate regression tests](../lib/activities/generatedVectorAdditionLesson.test.tsx).

| Step | A | B after u | C after v | D after v first | Resultant | Predictions |
| --- | --- | --- | --- | --- | --- | --- |
| 1 `horizontal-addition` | (0,0) | (1,0) | (3,0) | (2,0) | (3,0) | 7 |
| 2 `perpendicular-addition` | (0,0) | (2,0) | (2,2) | (0,2) | (2,2) | 49 |
| 3 `combined-components` | (0,0) | (2,1) | (3,1) | (1,0) | (3,1) | 49 |
| 5 `larger-resultant` | (0,0) | (3,1) | (5,3) | (2,2) | (5,3) | 49 |
| 6 `signed-addition` | (−1,1) | (1,2) | (0,−1) | (−2,−2) | (1,−2) | 49 |
| 7 `reversed-order` | (−1,1) | (−2,−2) | (0,−1) | (1,2) | (1,−2) | 49 |
| 8 `opposite-vectors` | (1,1) | (3,2) | (1,1) | (−1,0) | (0,0) | 49 |

Step 4 references `combined-components`; Step 9 references `signed-addition` and
`opposite-vectors`. The reference relationships satisfy the existing template
prerequisites. Cancellation retains nonzero outward-and-return movement and no
directional arrowhead for its zero resultant. The existing coordinator requires
explicit continuation through all nine ordered steps before Explore-only completion.

### Exact outstanding candidate warnings

These are conservative **static mathematical-layout** findings, separate from
mathematical validation failure or confirmed browser glyph overlap. Let
S = {−3,−2,−1,0,1,2,3}; w = (x,y) is the selected/submitted displacement, and
P = A + w. An incomplete draft means there is no complete prediction yet.

| Step | Label | Exact triggering configuration |
| --- | --- | --- |
| 1 `horizontal-addition` | u | w = (0,0), (1,0). |
| 2 `perpendicular-addition` | u | Incomplete draft; or x ∈ {−3,−2,−1,0}, y ∈ S; or x = 1, y ∈ {0,1,2,3}; or x = 2, y ∈ {−2,0,1,2,3}; or x = 3, y ∈ {−3,0,1,2,3}. |
| 2 `perpendicular-addition` | v | w = (2,3). |
| 3 `combined-components` | u | w = (0,1), (0,2), (1,0), (1,1), (1,2), (1,3), (2,1), (2,3), (3,2), (3,3), (4,2), (4,3). |
| 3 `combined-components` | v | w = (4,1). |
| 6 `signed-addition` | v | w = (1,−2), (2,−2), (2,−1), (3,−2). |
| 7 `reversed-order` | u | w = (−3,0), (−3,1), (−2,−1), (−2,0), (−2,1), (−1,−1), (−1,0), (0,−2), (0,−1), (0,0). |
| 7 `reversed-order` | O | w = (3,1). |
| 8 `opposite-vectors` | v | Incomplete draft and every w ∈ S × S. |
| 8 `opposite-vectors` | u | w = (−1,1), (−1,3), (0,1), (0,2), (0,3), (1,0), (1,1), (1,2), (2,0). |
| 9 `addition-properties-discovery` | v | Completed cancellation construction: A = C = (1,1), u = (2,1), v = (−2,−1), zero resultant. |

There are **121 warned submitted configurations** across the seven challenges,
plus the two incomplete-draft layouts and the final discovery cancellation layout.
Eleven is the count of deduplicated step/label messages, not the number of affected
states. Some correct submissions are included. Steps 4 and 5 have no warning in
the enumerated static layouts; the ordinary u→v and v→u portions of Step 9 are
also clear in that enumeration. Animated retargeting sweeps are not exhaustively
visually certified. The candidate was not changed to remove any warning, and
normal rendering remains blocked until visual-readiness clearance.

The preview displays these warnings through the existing development-only
admission path. Owner visual/educational acceptance, specific label clearance,
desktop/mobile/physical Safari interaction, VoiceOver, forced colors, system
reduced motion and formal accessibility review remain pending. Passing automated
validation does not establish educational quality or publication acceptance.
No additional mathematical/rendering capability is required for this candidate;
confirmed overlap would require separately reviewed shared label-layout work,
preserving all mathematical endpoints and the supplied data.

GE-005.4 automated verification: **2,822 tests across 75 files passed**, including
338 new candidate-specific checks. Production build, development Astro compilation,
tracked/untracked whitespace and relevant local documentation links passed.
Production output contains no experimental candidate, fixture data or routes.
A local development HTTP request returned 200 with the supplied first question
and initial 0/9 progress; this is not browser/interaction acceptance. The supplied
JSON remained byte-identical to the attachment. No staging, commit or remote Git
operation is authorized by this task.

## Generative Explore decisions

GE-D01–GE-D12 are project-owner approved, December 18, 2026, for
Linear Algebra → Vectors → Explore. Approval does not imply implementation or
browser/accessibility acceptance. GE-003.1 authorized data, validation and tests only; its checkpoint status is recorded below.

| Decision | Approved requirement | GE-003.1 status |
| --- | --- | --- |
| GE-D01 | Typed, versioned, serializable lessons contain objectives, ordered steps, mathematical parameters and supported content; runtime interaction state stays separate. | Implemented in the isolated specification. |
| GE-D02 | Support only Movement, numerical displacement prediction, position/displacement discovery and equivalent-vector discovery. | Implemented; no additional families. |
| GE-D03 | Select trusted visualization presets, preserving the existing visual identity, mathematical palette, coordinates, responsive presentation and interactions; no arbitrary UI code or styling. | Preset contracts validated; production presentation unchanged. Structured rendering deferred. |
| GE-D04 | Trusted mathematics derives correctness and validates solvability, bounds, component constraints, relationships and supported precision; generated answer keys are never authoritative. | Implemented through existing mathematical functions and exhaustive permitted predictions. |
| GE-D05 | Trusted explanation templates use computed substitutions; reject contradictory assumptions and preserve reference wording and meaning. | Implemented as plain-text parity contracts; existing rendered emphasis and notation remain authoritative. |
| GE-D06 | Preserve stable component identities, immutable submissions, cancellation, reduced motion, reset, retry, retained workspace state and explicit continuation. Existing reducers/playback execute interactions. | Existing runtime untouched; structured-renderer lifecycle equivalence remains deferred. |
| GE-D07 | Derive progression from validated ordered steps, preserving readiness, Check, Continue and completion semantics; activate only during renderer implementation. | Ordered steps validated; configurable progression intentionally inactive. |
| GE-D08 | Develop on `feature/generative-explore` from `9946e8587273264a05288dc4e491e23a93f5d55c`, preserving `feature/lovable-design-migration` and recovery artifacts. | Verified starting branch/checkpoint; no branch or recovery operations in this stage. |
| GE-D09 | Timing, precision, coordinate transforms, accessibility, tolerances and styling remain trusted engineering policies; preserve 4.0 mathematical units/second. | No such overrides in lesson data; existing policies unchanged. |
| GE-D10 | Reproduce the reference's eight steps exactly without making eight a universal constraint. Future length follows objectives and demonstrated understanding. | Reference parity tested; bounded 1–32-step documents supported. No adaptive progression implemented. |
| GE-D11 | Separate structural, mathematical and educational validation. Automate supported structural/mathematical checks; educational effectiveness initially needs human review. | Separate issue categories implemented; educational approval remains independent. |
| GE-D12 | Add capabilities only for approved subsequent lessons; reuse tested components/math and avoid speculative abstractions, dependencies, UI builders and premature adaptation. | Existing four-family scope only; no dependencies, AI or adaptation added. |

## Structured Explore rendering — GE-003.2

Owner-authorized implementation starts from `4239397333d4d35d898413bec932d805d2df31e1`
on `feature/generative-explore`. `VectorLessonWorkspaces` now passes the committed
reference JSON to `StructuredExploreLesson`. Its unknown-data boundary runs the
GE-003.1 validator before mounting any activity. Invalid documents show an alert
inside the existing workspace shell; unsupported mathematical content never mounts.
Validated data is cloned/frozen. Equivalent documents retain the same sequence key;
a content change starts a fresh sequence rather than mixing new geometry with old answers.
Callers must replace changed specification inputs rather than mutate prop objects.

`StructuredExploreActivity` is a fixed four-case mapping to `MovementActivity`,
`GroupBChallenge`, `DisplacementConceptExplanation` and `ComponentsConceptExplanation`.
Stable React component types and step IDs preserve identity on ordinary rerenders and
workspace closure. Numerical configuration is memoized from the validated step and its
return reference; approved success wording comes from the trusted explanation templates.
The existing mathematical reducers, preview/reveal hooks and feedback still execute
submissions, retries, resets, interruption and reduced motion. Movement accepts initial
and target positions while retaining its existing bounds, tenths and tolerance policy.
Its target-aware validation delegates to the same Euclidean distance calculation.

Both discoveries accept mathematical parameters and trusted template prose. A small
trusted formatter preserves the existing bold/color spans without accepting generated
HTML or CSS. Position discovery derives each of its five phase timings from configured
geometry at 4.0 units/second and retains the independent 1040ms reading hold. Zero-length
phases are skipped safely. Equivalent discovery shares one timeline across its three
representatives; a zero vector settles statically. Existing figure rendering, coordinate
transforms, equal scales, labels, colors and notation remain unchanged.

`VectorExploreSequence` and its existing reducer/progress helpers now accept the validated
ordered steps. The active sequence uses their IDs, order, titles and count, preserving
explicit readiness, Continue, stale-callback guards, heading focus and final Explore-only
completion. Default helpers still support the retained historical eight-step composition.
`LegacyVectorLessonWorkspaces` exposes that composition only as a local regression export;
there is no second learner route or selector. It remains retained after GE-003.3;
removal is not part of the checkpoint authorization.

Integration tests cover all four mappings, reference markup/template parity, alternate
mathematical configurations, 1/3/9-step sequences, reordered steps, stable identities,
invalid data, stale callbacks, workspace retention and explicit completion. Existing
interaction tests exercise the real structured entry for all five numerical configurations,
including immutable submissions, delayed feedback, preview/movement timing, retry and reset.
These controlled hook/reducer tests and static rendering do not establish native browser,
physical touch, focus, VoiceOver, forced-colors or complete accessibility acceptance.
GE-003.3's targeted owner acceptance is recorded below; broader device/accessibility
verification remains outstanding.

Math/Transformer content, the reference JSON, GE-003.1 validation rules, dependencies,
platform routes and interface styling are unchanged. No AI, adaptation or new activity
families are implemented. The GE-003.1 record below describes its earlier isolated stage.

## Structured Explore equivalence review — GE-003.3

Recorded December 18, 2026. The project owner reports **nine passed, zero failed,
zero pending** in the targeted manual browser equivalence review. Reported coverage
includes Movement, horizontal and vertical challenges, incorrect-answer animation
and retry, both conceptual discoveries, the remaining component challenges,
constant-speed animation, reset, workspace-state retention, eight-step completion
and unchanged Math/Transformer entry behavior. The owner did not supply individual
case titles or a device/browser matrix; these are coverage areas, not a reconstructed
numbered checklist. Do not combine this count with earlier overlapping QA totals.

Fresh automated verification passed **2,068 tests across 68 files** and the production
build. Automated evidence includes exact static reference-markup/template parity,
all 161 numerical submissions producing 259 endpoints, invalid-data rejection,
configurable ordering/length, stable identity, stale callbacks, zero geometry,
reset/retry, playback interruption and reduced-motion contracts. Controlled hook/reducer
tests are not native browser or assistive-technology tests.

The source review found no blocking mathematical or architectural findings within
GE-D01–GE-D12. The reference document is validated before rendering; only four trusted
families can mount through the production entry. Existing deterministic mathematics,
visualization primitives, interaction/playback hooks and the 4.0-unit/second policy
remain authoritative. The legacy composition stays unexposed. Math/Transformer content,
routes, styling, dependencies and the approved reference data remain unchanged.

The nine owner-reported checks establish targeted reference-experience acceptance,
not comprehensive accessibility certification or educational effectiveness for other
validated lessons. Broader physical iPhone/iPad regression, native focus/accessibility
coverage, VoiceOver, forced-colors, system reduced-motion verification, formal contrast
and accessibility acceptance, and the touch-only non-dragging alternative remain
outstanding where previously documented. Unchanged Transformer entry behavior does
not establish final acceptance of its pending scientific/visual refinements.

The reviewed 19-file scope is authorized for a local checkpoint after whitespace,
documentation-link and staged-content verification. GE-004 work, new activity families,
dependencies, AI APIs and adaptation are not authorized by this save operation.

## External Explore candidate preview — GE-004.2

The externally generated nine-step candidate is stored separately as
[`vectors-beginner-v1.json`](../content/explore/linear-algebra/vectors-beginner-v1.json),
ID `linear-algebra/vectors-beginner-v1`, revision 1. Its supplied JSON was preserved
verbatim and passed the unchanged structural/mathematical validator without correction.
It remains an experimental lesson; GE-004.3 records the owner's visual and functional
approval below. It does not replace the approved eight-step reference, establish
adaptive/AI capabilities or imply comprehensive educational certification.

`astro.config.mjs` injects `src/dev/explore-preview.astro` at `/_dev/explore-preview/`
only when Astro's command is `dev`. The page reuses `BaseLayout` and
`StructuredExploreLesson`; no activity components, mathematical engines, styling,
curriculum renderer or workspace functionality were changed. It supplies Explore
content only; the public Math/Transformer workspaces remain unchanged. The page is
outside `src/pages`, has no published navigation link and is not registered for
`build`, `preview` or `sync`. Keep the candidate isolated from production imports.

Independent fixtures verify the nine-step order, endpoint data and template wording,
all 210 numerical submissions producing 308 individual endpoints, fixed/null/zero
behavior, immutable submissions, delayed feedback, retries/reset, stale completion
guards, shared mathematical speed, simultaneous geometry and explicit completion.
Fresh verification passed 2,309 tests across 70 files and the production build.
Build-artifact inspection found only the approved HTML routes, with no experimental
route or candidate/preview markers anywhere in the output. Development HTTP checks
returned 200 for both URLs: the preview presents 0/9 and the public lesson remains 0/8.

During GE-004.2, browser automation was unavailable because its access host was offline. Static React
rendering and controlled mathematical/reducer tests do not establish native animation,
dragging, focus, touch, reduced-motion or assistive-technology acceptance for this
candidate. GE-004.3 records the owner's subsequent preview review; comprehensive
physical-device, educational and accessibility verification remains separate. Existing
accessibility limitations remain open. No manual mathematical/content corrections,
new dependencies, new activity families or AI APIs were required.

### GE-004.3 — final review and local checkpoint

Recorded December 22, 2026: the project owner reports satisfactory visual appearance
and functionality after reviewing the experimental nine-step preview. This is
owner-reported preview approval, not comprehensive educational or accessibility
certification. No new test count, device matrix or assistive-technology coverage is
inferred from that report.

Final source review found no blocking findings. The candidate still matches the
supplied JSON verbatim, all nine steps pass the unchanged validator, and the approved
reference remains unchanged. No new mathematical or interaction components were
required. Public Math/Transformer functionality, dependencies and API infrastructure
are unchanged. The dev-only route remains absent from published navigation and
production output, including candidate data markers.

Fresh verification passed **2,309 tests across 70 files**, the production build and
production-artifact exclusion checks. The six-file local checkpoint preserves this
engineering demonstration and owner approval; it does not authorize publication,
new activity families, integrated AI services or GE-005 implementation. Broader
physical-device/accessibility acceptance and educational effectiveness remain open.

## Structured Explore specification — GE-003.1

Implemented as an isolated validation boundary on `feature/generative-explore`, starting
from preservation checkpoint `9946e8587273264a05288dc4e491e23a93f5d55c`.
`src/lib/activities/exploreLessonSpec.ts` defines schema version 1 through the existing
`astro/zod` runtime. It supports Movement, displacement prediction, position/displacement
discovery and equivalent-vector discovery. Learning objectives and references are metadata.
Lessons contain 1–32 ordered steps, up to 32 objectives, 1,000-character text fields and
at most 64 KiB of serialized UTF-8 data, with depth/node limits. These are bounded proof-of-concept
implementation choices. The reference lesson alone requires the approved eight-step order.

`src/content/explore/linear-algebra/vectors.json` records actual production coordinates,
questions, hints, notation and template/preset identities. It is outside the existing MDX
collection and has no production import. Regression fixtures compare it with the active
configuration, rendered prose and plane constants. Preset geometry currently mirrors the
production constants under regression coverage; consolidation belongs to later renderer
integration. Existing precision, bounds, choices and timing policies remain trusted code.

`validateExploreLesson(unknown)` returns a frozen, cloned lesson or field-addressed
structural/mathematical issues. It rejects non-JSON values, accessors, cycles, unsupported
fields/IDs, duplicate identities and invalid references. Mathematical validation reuses
`initialDisplacementValues`, `displacementPrediction`, `displacementBetween`,
`componentConstructionScene`, both discovery scene functions, `mathToSvg`,
`constrainMovementPoint` and `mathematicalMovementDuration`. Correct answers are derived
from endpoints. Every permitted numerical prediction is checked, including incorrect
endpoints and coordinate-difference corners. Numerical/discovery parameters use integer
coordinates; Movement start/target points must lie on the existing bounded tenth-unit
lattice, which is connected by the existing keyboard increments. Movement tolerance stays
in its existing mathematical module. Unsupported precision is rejected explicitly.

Trusted explanation templates derive numbers, directions and comparison vectors from
validated geometry. They preserve the reference wording, with precise zero/singular/sign
handling for supported alternatives. Return explanations require an earlier single-pair
reference with exactly swapped endpoints. Equivalent discoveries require three distinct
starting positions and identical displacement components. Numerical prediction accepts
one or three pairs with template-compatible editable/fixed components and notation.
The reference has 161 permitted submissions producing 259 individual endpoints, verified
against independently written expectations. No generated answer key participates.

Validation establishes supported structure and mathematical consistency, not educational
approval, prose quality or universal label readability. Plain-text questions/hints need
curriculum review. Template text is a parity contract; the future renderer must preserve
the existing emphasis, mathematical colors, controls and animation lifecycle. Active
Explore, Math and Transformer renderers, progression and shared mathematics are unchanged.
There is no structured renderer, adaptation, AI interface or new dependency in this stage.
Existing native-device/accessibility acceptance limitations remain open.

## Transformer refinement — Task 06.3

Implemented for owner visual review. The approved **production Explore and Math** are
now the authoritative presentation reference. This supersedes Task 06.2's standalone
Transformer typography, color application, repeated controls and optional-depth layout.
Its pure dataset, deterministic generation, native workspace composition and indexed
inspection remain preserved. Explore and Math source and behavior are unchanged.

The page develops one idea: a real coordinate vector can represent information as well
as displacement. Token lookup introduces the selected six-component vector; bars inspect
the same ordered values; a heatmap connects these to higher dimensions. All examples
stay inside Lesson 01's ordered/signed components, equality and real coordinate spaces.
The three themes are linked subsections, not independent experiments or learning modes.

`VectorTransformerWorkspace` imports the existing `VectorMathWorkspace.css` and uses
its actual textbook, introduction, equation, figure/action and disclosure classes.
Native token/component/dimension buttons are the existing `ExploreChoiceTile` component.
Only data-table, SVG and indexed-field presentation remains local; no new shared
framework or global harmonization is introduced. Existing Close/Back/Escape and retained
state behavior are unchanged.

One token selector controls lookup, bars and the **single selected-token heatmap**.
The heatmap no longer repeats three token buttons/rows. At six dimensions, component
buttons already provide the accessible alternative to clicking bars/cells; the redundant
indexed field is omitted. At 32/128/768 dimensions, the exact indexed field and Previous/Next
controls expose every cell. Signed scalar outputs, neutral zero outlines, selected
underlining and live announcements remain. The Maths, The Science and About the Data
each appear once as native Math-style disclosures. Synthetic provenance is stated
once in the introduction, with generation details in About the Data.

Pink prominence came from applying `--math-violet` to positive entries throughout the
lookup table, vector notation, bars and heatmap; `--math-magenta` was not used there.
Principal vector notation and bars now use existing learner blue. Violet positive and
slate negative remain a meaningful signed-heatmap distinction only, with the same
numeric legend/opacity scale. No palette tokens, scientific data or calculations change.

Targeted tests cover exact data, signed geometry, every heatmap coordinate, shared
selection/inspection, input validation, state retention and existing Explore/Math
composition. SSR checks verify reuse of production classes/components and removal of
duplicate controls. Native responsive rendering, contrast, keyboard focus, touch,
VoiceOver and forced-colors acceptance still require browser/device review. No visual
approval or formal accessibility compliance is claimed by this implementation record.
Task 06.3 targeted verification passed: **57 tests across five files**, production build,
tracked/untracked whitespace and changed-document local links. The full suite was not
rerun for this refinement. Browser automation was unavailable.

## Transformer workspace — Task 06.2

Initial implementation record (presentation superseded by Task 06.3 above): one continuous scientific page with three connected
themes, using Lovable `f1d1664e83295679819721be1f615f971993bd4d` (`TransformerLab.tsx`
and `Study.tsx`) for scientific presentation. This record supersedes historical empty or
pending-Transformer implementation statements below; it does not certify browser parity,
accessibility acceptance or whole-lesson mastery. Explore and Math remain frozen.

`VectorTransformerWorkspace` fills an optional `LearningWorkspace.transformer` slot,
passed through the existing lesson coordinator. Native dialogs, Close/Back/Escape,
focus containment/restoration and mounted-state retention are unchanged. No new routes,
framework, dependency, reward, persistence or model execution are introduced.

One lesson-local selection owns the token ID, dimension and inspected component indices.
Choosing a token anywhere synchronizes all three themes. The six-dimensional table,
column-vector equation, signed bars and heatmap share the approved cat/dog/tree data
and component selection. Larger heatmaps retain a separate valid component index;
dimension changes reset out-of-range indices. Hidden, closed, detached and document-hidden
references reject interaction callbacks. No playback or asynchronous update is introduced.

`src/lib/math/syntheticEmbeddings.ts` separates readonly teaching data, keyed lookup,
dimension validation, deterministic generation, sign/formatting, magnitude opacity and
row-major layout from rendering. IDs 12, 18 and 25 are vocabulary keys, never array offsets
or inputs to numerical generation. Six dimensions uses the exact approved vectors.
Dimensions 32, 128 and 768 use separate token/dimension seeds and unsigned integer
arithmetic, yielding reproducible tenths in [−1,1]. These are independent illustrative
vectors, not extensions of the six-component embedding or trained-model measurements.

Scientific scope: initial token lookup, signed scalar components and higher-dimensional
real representations. The prose distinguishes learned embedding tables from our synthetic
data and initial token embeddings from later contextual representations. Coordinate meanings
are not inferred. A heatmap is a numerical arrangement, not a geometric projection; higher
dimensions retain geometric meaning. No similarity, attention operation or later mathematics
is taught. Background for learned embeddings: [the original Transformer paper, §3.4](https://arxiv.org/html/1706.03762v7#S3.SS4).

Native token/component/dimension buttons supplement pointer selection. The indexed number
field and Previous/Next controls expose every coordinate, including all 768 components.
Empty, fractional and out-of-range input preserves the last valid selection and displays
an associated error; blur restores the valid index. Exact signed values and sign words
supplement color. Violet means positive, slate negative, outlined neutral zero; cell
opacity and numerical legend share the same absolute-magnitude scale. Dense cells are
an overview, with numerical inspection as the usable alternative. Table/equation overflow
is local; reading and heatmap rows scroll naturally vertically.

Automated coverage checks the approved data, all generated coordinates/dimensions,
immutability, non-prefix generation, signed geometry, cell coverage, notation, shared
selection, safe indices, hidden callback rejection and retained dialog content. SSR and
controlled-hook tests do **not** establish native browser interaction or screen-reader
behavior. Owner visual review, desktop/iPhone/iPad responsive and touch QA, keyboard focus,
Close/Back/Escape/reopen, zoom, forced colors, VoiceOver and formal graphical/text contrast
acceptance remain outstanding. Reduced-motion behavior introduces no new animation;
existing Explore/Math system-preference QA is still pending. The existing unexplained
Safari Console error and dependency security maintenance are separate outstanding work.

Task 06.2 verification: **1,823 tests across 65 files**, production build, tracked and
untracked whitespace checks and changed-document local links passed. The local lesson
returned HTTP 200 with all three scientific themes server-rendered. Browser automation
was unavailable; these results do not imply rendered visual or native interaction QA.

## Math workspace — Task 05

Task 05 authorizes Lesson 01 Math and supersedes the exact-six-section constraint.
One continuous, naturally ordered textbook develops positions/displacement, coordinate
differences, signed components, pair/column notation, equality/translation invariance,
reversal, zero, real values and higher-dimensional representations. It retains the
approved scope: no general vector operations, norms or later-lesson activities.
The owner’s subsequent simplification anchors the narrative in the two Explore discoveries,
not every Explore challenge. Each worked result is presented once. Essential definitions
remain visible; optional details contain concise reasoning. There is no assessment, game
progression, reward or completion gate.

`VectorMathWorkspace` is lesson content in a new optional `LearningWorkspace.math` slot.
The existing coordinator passes this slot through without changing any Explore reducer,
activity, timing or progression. Math stays mounted on Close/Back/Escape, preserving its
figure state. The existing native dialogs retain focus containment/restoration; no routes
or global navigation change. Transformer implementation is now described in Task 06.2 above.

Only two principal figures are used. `PositionMathFigure` composes the existing pure
`positionDisplacementScene`/`PositionDisplacementFigure`: editable A/B, live finish-minus-start
calculation and swapped positions. Coincident endpoints are explored by moving A/B together.
`EquivalentMathFigure` extends `equivalentDisplacementScene`/`EquivalentDisplacementFigure`
with optional components/starting positions. It begins with the exact Step 7 representatives;
one timeline moves them together. Editing B1 changes all three vectors; moving A3 translates
only that representative without changing its components. Both figures have visible Replay
and Reset buttons. Reset restores the complete original example and cancels capture/playback.
The owner removed numeric panels and extra example presets; the unused input parser was
removed while its independent mathematical scene tests were retained in the scene suite.
Existing no-argument Explore geometry and presentation remain unchanged.

Dragging uses `useCoordinateDrag`'s native SVG pointermove path, capture and coordinate
transforms; local arrow-key handles provide keyboard alternatives to dragging.
First-figure positions use half-unit steps within −5…5; second-figure components and editable
third start use half-unit steps within −3…3. Every endpoint fits the existing equal-scale
[−6,6]² plane. These bounds/steps are explicit interface policies, not mathematical restrictions.
There are no coordinate-entry fields. The first figure has one live difference calculation;
the second has one pair/column equation. Static duplicate calculations have been removed.

Replay composes the existing `useExploreReveal`/`useAnimationPlayback` adapters: no new clock
or controller, constant 4.0 units/second and linear interpolation. Geometry is complete on SSR
and at rest. Editing/reset cancels replay and capture; closing, hidden/inert ancestors,
document visibility and reduced motion settle replay to the full result without automatic
resume. Essential understanding never depends on watching animation.

The owner approved Math and the Explore Step 4 text refinement. This checkpoint preserves
Explore geometry, controls, animation speed and all eight progression steps; Step 4 changes
only the approved prose/subtitle. Transformer was unimplemented at the Task 05 checkpoint.

Final automated verification passed: **1,800 tests across 63 files** and the production
build. Coverage includes both mathematical families, live geometry, translation/reversal,
zero/fractional values, Reset/Replay, keyboard contracts, lifecycle cancellation, both proofs,
notation, SSR content and the eight-step Explore regression suite.

Automated mathematical/SSR/mocked interaction
coverage and the verification report do not certify native hydration, Safari touch/capture,
keyboard focus, actual labels/typography, zoom, forced colors, VoiceOver or system reduced
motion. Check those on desktop/iPad/iPhone, including Close/reopen during replay/drag and
Math↔Explore switching. Formal contrast/WCAG acceptance and the existing Movement touch-only
non-dragging alternative remain outstanding. Historical status statements below describe
earlier checkpoints, not the current Math implementation.

## Explore v2.2 final checkpoint

The owner approved the complete eight-step Explore experience, including both
conceptual discoveries, the simplified Step 8 and constant speed at **4.0 mathematical
units/second**. Its approved design/functionality are frozen; this checkpoint adds no
visual refinements, Math/Transformer content, dependencies, XP or persistent progress.
The [curriculum amendments](lesson-01-handover-v2.2.md#owner-approved-explore-amendments)
record the final implementation authority; broader original Step 8 content is historical.

Review confirms exactly six challenges and two discoveries, one lesson-local numerical
problem family, explicit Continue and Explore-only completion after Step 8. The shared
speed derives duration from actual vector length (or displayed-to-selected preview
distance), uses linear interpolation and one timeline for simultaneous movements.
Mathematical scenes, coordinate transforms, primitives, dragging and existing playback
remain reusable. Superseded exercises and richer mathematical scenes are retained.

Final regression verification: **1,785 tests across 61 files passed**, and the production
build passed. Automated coverage includes authored coordinates, all permitted numerical
predictions, incorrect consequences, fixed/null/zero components, equal scaling, preview
retargeting, captured submissions, feedback, retry/reset, cancellation, reduced-motion
contracts, eight-step ordering and explicit final completion. SSR and mocked React/browser
lifecycle tests are distinguished from actual browser/device acceptance. Staged whitespace
and frozen application-source checks are required immediately before the authorized save.

### Outstanding verification

Owner visual/function approval does not certify these remaining requirements:

- Current eight-step regression on physical iPhone/iPad Safari, including touch,
  numerical selection, rapid retargeting, submitted movement, Replay, state preservation,
  reset, completion and portrait/landscape/restricted-height layouts.
- Native browser keyboard/focus behavior, Escape/Close and focus restoration,
  background/hidden-workspace interruption, no automatic resume and actual Strict Mode
  lifecycle cleanup. Mocked contracts do not replace these checks.
- System reduced-motion behavior, text enlargement/zoom, VoiceOver and forced colors.
- A touch-only non-dragging alternative for Movement; physical keyboard arrows are
  available, but the approved interface has no visible directional-button panel.
- Formal text/graphical contrast and comprehensive WCAG 2.2 AA acceptance. The documented
  small colored hover-text contrast estimates remain a known limitation requiring review.

Earlier manual check counts belong to their original versions/scopes and are not
combined into acceptance of this current lesson. Math and Transformer remain empty;
completion of Explore does not imply completion of the full three-workspace lesson.
Earlier sections below retain historical implementation/approval boundaries wherever
superseded by this final record.


## Conceptual discoveries — Task 04.3 (December 15, 2026)

All eight v2.2 Explore steps are now implemented. Steps 4 and 8 replace their active
v2.1 presentations without removing retained mathematical libraries or superseded
challenges. The owner accepted the six challenges and both discoveries. Task 04.3’s
current pacing uses constant mathematical speed (4.0 units/second) and linear
interpolation in Steps 2–8. Durations derive from actual submitted distance or the
displayed-to-selected preview distance. Step 4 times its geometric reveals by distance
and retains its independent 1040ms reading hold (about 4092.776ms total). The new pacing
has passed owner visual review; all other interactions remain frozen. Explore completion after explicit Step 8 Continue
certifies this sequence only, never Math/Transformer completion or mathematical mastery.

Step 4 uses A=(−2,3), B=(1,1): direct point motion, directed AB arrow, teal (3,0) /
violet (0,−2) coordinate guides, then ordered pair (3,−2). Guides describe coordinate
differences rather than a travelled path. The owner rejected the initial multi-topic
Step 8 presentation. Its approved replacement uses one simultaneous movement of the
three familiar (−2,3) representatives from Step 7, all in blue, on one plane. One
ordered-pair/column equation and two short paragraphs explain the same free vector
independently of starting position. Final arrows and endpoints remain visible.
The pure `equivalentDisplacementScene` shares familiar geometry with the retained
`componentsConceptScene`; the richer renderer and reversal/zero/fractional tests remain
available for future Math development, without publishing those examples in Explore.

The existing two pure scene functions and rendering families remain independent of
Explore assessment/progression. They reuse CartesianPlane, PointMarker, VectorArrow,
adaptive labels, coordinate transforms and KaTeX HTML/MathML. No Math controls, new
activity engine or additional animation system is introduced. Essential concise prose
is always available in the main reading column; figures/equations remain centered.

Automatic playback uses the existing adapters with a 100ms frame cap. Shared speed
keeps Step 4’s main displacement and Step 8’s three simultaneous displacements at
about 901.388ms. Numerical examples of length 3 take 750ms; length 2 takes 500ms.
Fixed-duration movement standards are historical. See the [current animation standard](visualization-animation-architecture.md#approved-animation-pacing--task-043-final-refinement).
The rejected 18000ms sequence is no longer active. Minimal Replay
repeats presentation only, without changing progress. Hidden/closed/inert workspaces,
document visibility, reduced motion and unavailable animation APIs settle to complete
static geometry; interruptions do not resume automatically. Zero vectors render as
points, without directional arrowheads. Animations never publish frame values through
live status regions. Natural scrolling remains available for explanations.

Automated mathematical, SSR and mocked lifecycle tests cover examples, notation,
colors, simultaneous motion, replay, cleanup and completion; retained mathematical
coverage also checks fractions and zero outside Explore. These do not
verify browser hydration/Strict Mode, actual font/label layout, native focus,
physical touch, system reduced motion, VoiceOver or forced-colors rendering. Those
checks, the touch-only non-dragging Movement alternative, formal contrast and full
accessibility acceptance remain pending. Math and Transformer remain empty.

The Task 04.1/04.2 sections below record earlier implementation boundaries; their
pending-discovery statements are historical and superseded by this section.


## Shared animated previews — Task 04.2

Final timing refinement: preview changes from 350ms smoothstep to 1200ms linear
progress, matching the existing Check movement exactly. Check duration, interpolation
and implementation remain unchanged, as does the 100ms frame cap. The owner reports
19/19 Task 04.2 visual acceptance checks passed before this timing-only refinement;
the owner subsequently accepted the final timing.


Steps 2, 3, 5, 6 and 7 opt into the same nominal 1200ms linear arrow preview using the shared
playback adapter.
Retarget from the last displayed displacement while keeping the blue point stationary.
Check captures the selected numbers rather than an intermediate frame; only the
subsequent point movement leads to feedback. Reset cancels both phases. Reduced motion
and visibility interruptions provide a static endpoint without automatic resumption.
Step 7 applies one interpolated vector to all three representative arrows; its initial
points stay stationary until Check, then one submitted-movement timeline moves all
three points. Controls, colors, mathematical examples and the [−8,8]² plane are preserved.
Owner-reported acceptance: all 10 Step 2–3 animation checks passed before this extension.
That scoped approval does not certify the new column/multi-point states. During
two-component retargeting, label obstacles conservatively cover the swept arrow area,
not just the old/new boundary arrows. This changes presentation offsets only. See [visualization/animation architecture](visualization-animation-architecture.md)
for interpolation, cleanup and mocked-test limitations; native visual QA remains pending.

## Historical Task 04.2 challenge boundary

All six v2.2 challenges are implemented; the two discoveries (Steps 4 and 8) retain
v2.1 content and remain visibly labelled, including the completion boundary. Do not
claim revised v2.2 lesson completion. Task 04.1's reviewed Steps 2–3 and Movement
are preserved. Math and Transformer remain empty.

Steps 5–7 add only authored configurations to the same `GroupBChallenge`, reducer,
component controls, exact prediction calculation, renderer and `useExploreReveal`:

| Step | Initial / target positions | Correct displacement |
| --- | --- | --- |
| 5 | (−2,0) → (1,2) | (3,2) |
| 6 | (1,2) → (−2,0) | (−3,−2) |
| 7 | (−3,1)→(−5,4); (0,2)→(−2,5); (2,−3)→(0,0) | (−2,3) for every pair |

Both entries are editable, null remains unanswered, and the same −3…3 selector now
uses column-vector notation (horizontal above vertical). A complete draft previews
every arrow while points stay at their starting positions. Check captures one
immutable vector with all endpoint results. One 1200ms/100ms-cap playback timeline
moves every point simultaneously; feedback follows settlement, including incorrect
predictions. Zero displacement is static with no invented direction. Retry restores
initial point positions and retains both selections; reset clears both entries.
Run/stage/attempt guards, hidden/document interruptions and reduced-motion behavior
remain shared with Task 04.1. No independent activities or playback states are added.

All 49 component pairs per challenge fit the existing [−8,8]² equal-scale domain.
Step 7 has 147 individual endpoints. Its three arrows retain learner blue; targets
stay orange, with teal/violet component guides and slate initial-position references.
B3 itself marks origin O; no duplicate neutral origin dot is painted over that target.
All fixed markers precede all arrows, then all moving points, retaining visible target
rings and arrowheads. Endpoint coordinates are included in accessible SVG descriptions
and a submitted-result list for all three points. Green/red remain evaluation only.
Filled component slots and the selected number retain full opacity while natively
disabled, preserving readability without unlocking editing or changing Check styling.

Dense multi-point labels reuse the existing pure label placer. An optional list of
additional SVG-unit gaps extends its search after the original candidates; defaults
and single-point behavior are unchanged. Axis-coincident labels receive priority;
mathematical positions, marker radii, arrows and scaling are never moved for layout.
All permitted predictions are checked for equal-scale endpoints, frame-synchronous
motion and label clearance. These automated/mocked checks do not replace native
browser/font, physical iPhone/iPad, focus, VoiceOver, forced-colors or system-motion QA.
The existing touch-only Movement alternative and hover text-contrast limitations remain.

## Task 04.1 foundation — December 15, 2026

The following section records the earlier incremental boundary. Task 04.2 above
supersedes its Steps 5–7 pending-status statements; all valid foundation decisions remain.

The complete [Consolidated Curriculum, UX/UI & Engineering Handover v2.2](lesson-01-handover-v2.2.md)
is the current educational/coordination authority. It supersedes conflicting v2.1
requirements. One lesson, one core concept, one principal problem family, multiple
meaningful variations. Lovable remains the interface authority; the six approved
mathematical colors extend only mathematical objects. The source attachment SHA-256 is
`e0ec654c5983271fefa184a7a99445561e3cd0c5358c603dd4439c123879d47d`.
The complete handover is retained with Markdown hard breaks normalized; its source
body wording is retained, with subsequent owner-approved amendments annotated and
the superseded Step 8 outline collapsed as historical reference. The attachment SHA
identifies the original source, not the annotated Markdown file. Earlier sources remain historical.

Task 04.1 confirms the handover's proposed −3…3 integer selector, complete-draft
previews and provisional fixed [−8,8]² plane. The owner's explicit Check-based
Movement policy overrides §10's older automatic-completion/directional-control wording.
No visible Movement directional panel is restored; its touch-only non-dragging
alternative remains outstanding.

| Step | Current implementation |
| --- | --- |
| 1 | Preserved owner-approved Movement, (1,1)→(5,4), explicit Check |
| 2 | v2.2 horizontal displacement: (−1,3)→(2,3), editable x, fixed y=0 |
| 3 | v2.2 vertical displacement: (2,4)→(2,2), fixed x=0, editable y |
| 4–8 | Temporarily retained v2.1 experiences, visibly labelled; revised content pending |
| Math / Transformer | Empty; approved six-/three-section content remains pending |

`displacementActivity.ts` supplies two immutable authored configurations, a readonly
array of point/target pairs, fixed/editable component settings and exact prediction
geometry. Multiple-pair data is prepared without authoring revised Step 7. The existing
`vectorComponents` reducer accepts optional configuration; its unconfigured behavior
and old exercises remain intact. `GroupBChallenge` composes both new steps using the
existing controls, feedback and playback. Superseded arrow-selection components/tests
remain preserved; only lesson composition selects the replacement activities.

Null is unanswered; a fixed zero is a noninteractive labelled value. Complete drafts
preview their actual blue arrow and teal/violet coordinate guides, with no correctness
evaluation and no movement of the blue point. Check captures immutable mathematical
geometry; one existing 1200ms timeline moves the point along the actual submitted
displacement. Only then is feedback displayed. Zero displacement settles statically.
Retry retains values and restores initial positions; reset restores the unanswered
editable value. Fixed values cannot be changed through either controls or reducer actions.
Hidden/closed/interrupted and reduced-motion behavior reuses `useExploreReveal` and the
existing playback adapter, settling to the same static result without auto-resume.

The 456² SVG uses origin (228,228) and scale 25.5 on both axes: [−8,8] maps to
[24,432] in SVG units. All seven horizontal endpoints and seven vertical endpoints,
including (2,7), remain visible without mathematical clamping or adaptive zoom. Labels
reserve axes, point markers and whole submitted arrows; mathematical coordinates do
not change to resolve label collisions. Natural scrolling and native button controls
remain available. Native browser, iPhone/iPad, VoiceOver, forced-colors, system motion,
text enlargement and formal accessibility QA remain pending; mocked tests do not certify them.

The coordinator still has eight slots, but only the first three follow v2.2. A notice
labels retained v2.1 content from Step 4 onward, including the legacy completion view;
this is not completion of the revised v2.2 lesson. Changed step IDs are lesson-local;
no persisted progress or URL-fragment mappings depend on the superseded IDs.
Checkpoint `29ff7d6b90e09dc63bc512500695763f4b85b7a4` preserves the full pre-v2.2
implementation, palette work and pending QA. No revised Steps 4–8, Math, Transformer,
XP, persistent progress or general activity engine are implemented by Task 04.1.

## Historical v2.1 implementation and decisions

The sections below record the earlier requirements, implementation and scoped checks.
Their conflicting curriculum/authority/status statements are superseded by v2.2 and
the Task 04.1 implementation boundary above; they do not authorize revised content.

## Current Group B implementation — Task 03

The approved curriculum and consolidated handover remain unchanged. Group A source and
its approved visual refinements are preserved. Step 4 now continues to Step 5; Step 8
requires explicit Continue to display the prepared completion view at 8/8. Its new
Explore scope avoids claiming that Math or Transformer is complete. Back to lesson
uses native dialog close; close/reopen retains the current activity or completion view.
Completion is not a ninth learning step, and no new lesson is started.

The lesson-local `vectorComponents` module owns typed drafts, immutable submissions,
exact validation, retry/reset and run/stage/attempt guards for three authored challenges:

- Step 5: A=(1,1), B=(5,4), signed integer choices −6…6, two stacked slots and one
  numerical selector. Null remains unanswered; zero is an explicit input. No geometry
  changes during draft entry. Check constructs the actual submitted horizontal and
  vertical changes and resultant, then evaluates. The fixed domain [−6,8]² contains
  all 169 endpoints in [−5,7]² with one-unit margin; viewBox 456², origin (200,256),
  scale 28 on both axes. Nothing is clamped, clipped or zoomed during prediction.
  Guides are coordinate differences, not an actual travelled path. Zero-component
  stages are skipped; zero displacement uses a static result. Retry keeps both values.
- Step 6: exact multi-selection among (−4,0), (4,0), (0,−4), (−2,0), with the ordered-pair
  convention explained before selection. All arrows share one origin/scale. Arrow/tip
  selection and equivalent native toggle buttons use the same draft. Selected arrows
  reveal after Check before evaluation. Exactly (−4,0) and (−2,0) are correct; feedback
  explains that they satisfy one condition while remaining unequal vectors.
- Step 7: required reference (3,−2) remains dashed and separate from the learner's
  submitted displacement. Start (−3,3), four approved destinations and direct point/native
  button selection share one draft. Check reveals the actual start-to-selection vector,
  including wrong endpoints. Ordered-pair/column notation is rendered with KaTeX/MathML.

`GroupBActivities` composes the existing shared layout, action bar, feedback, numerical
controls and visualization primitives. `useExploreReveal` is a small local composition
of the existing playback adapter, not a new animation engine: 1200ms component reveal,
700ms selection/destination reveal and 8000ms discovery, with the existing 100ms frame cap.
Timings are provisional pending device review. Hidden/inert/closed panels, document hiding,
reduced motion, unavailable APIs and effect replay settle to the same static result,
without automatic resumption or educational progression. Submitted geometry is independent
of the clock; controls lock during animation and evaluation follows completion. Reset,
retry and late-event guards prevent stale frames from evaluating another submission.

Step 8 uses the concise Lovable concept layout and one animated plane. The pure
`componentConstructionScene` reuses `vectorConstructionScene` and translates mathematical
segments. `componentsConceptScene` connects (3,−2), component guides, notation, equivalent
translated arrows, (−2,0), a brief zero vector and a complete summary. The stateless
renderers in `GroupBFigures` contain no lesson progression/playback state and form the
second shared Math visualization foundation; this does not implement the Math workspace.

All Task 02 pending QA requirements below are preserved. Group B additionally needs owner
visual review, native point/arrow keyboard selection, responsive layout, completion/focus,
physical touch and system reduced-motion testing. Automated retained-hook/DOM mocks do
not establish React hydration, native capture, browser observer scheduling, actual Strict
Mode or assistive-technology acceptance. No formal accessibility acceptance is claimed.

## Current Group A implementation — Task 02

The following records the saved Group A checkpoint. Its former 4/8 boundary return is
superseded by Task 03’s transition to Step 5; the Task 02 QA record remains pending.

The owner’s subsequent Movement correction supersedes the earlier automatic-completion
instruction: retain (1,1)→(5,4), show Check from the beginning, evaluate only on Check,
then show correct/incorrect Lovable feedback. Correct enables explicit Continue; edits
clear feedback and Start over restores the initial state. Direct mouse/touch/pen dragging
and scoped physical arrow keys share the existing mathematical position. The visible
four-button panel and its spacing are absent; keyboard interaction is the non-dragging
alternative. Touch-only non-dragging and assistive-technology verification remain limitations.

`VectorExploreSequence` now declares eight ordered step records and registers four
implemented interfaces. Mathematical validation stays inside activity reducers. Each
successful challenge contributes one step; the unassessed discovery reports readiness
on entry (independent of animation completion) and contributes the fourth step. Continue
advances only to a registered implemented interface. At the Group A boundary it uses
native dialog close to return to the lesson at 4/8, not lesson completion. No placeholders,
XP, persistent progress or unfinished step interfaces are mounted. Closing/reopening
preserves the currently mounted activity; advancing unmounts the prior step for cleanup.

`DiscoverDisplacementActivity` reuses one presentation/animation lifecycle for steps 2
and 3. Its pure `displacementPrediction` reducer captures frozen submitted endpoints:
A=(1,1), B=(5,4), with A→B, B→A and O→B alternatives. The origin alternative really ends
at B; it is not the former translated-copy distractor. Both correct and wrong arrows
reveal over nominally 700ms before evaluation. Wrong geometry remains until Try again,
which retains the selection. Run/stage/attempt guards reject stale callbacks. Reset
clears only the current question. Reduced motion or interruption presents the submitted
final geometry without automatic resumption. No additional point-dragging task is embedded
in these arrow questions.
Their read-only planes allow normal touch scrolling/zoom gestures; only Movement's
draggable field retains its existing touch-action policy.

Step 4 preserves the concise Lovable concept composition and approved explanatory text.
`positionDisplacementScene(start,end,u)` supplies mathematical geometry independent of
SVG and Explore state. `PositionDisplacementFigure` renders the shared plane, markers,
arrows, adaptive labels and KaTeX/MathML AB/BA notation without playback or lesson controls.
The Explore wrapper uses the existing playback adapter with a nominal 5200ms timeline:
movement (0–0.3), outward-arrow reveal (0.3–0.55), notation hold (0.55–0.7), reversal
(0.7–0.95), then hold. Interrupted/reduced-motion scenes settle to the complete reversal
with a dashed outward reference; no continuous frame announcements are made. This is
the first reusable visualization foundation for Math, not Math workspace implementation.

Movement uses bounds [0,6] × [0,5] with a 456×456 grid-free viewBox, origin (48,384)
and equal scale 60. The 46-unit pointer hit radius fits inside the viewBox at all bounds.
The existing inclusive 0.3-unit destination tolerance and tenths quantization are retained.
Prediction/discovery planes retain [−6,6]², viewBox 456×456, origin (228,228), scale 34.
Legacy journey banks, pure scenes and valid engineering tests remain available, but their
superseded journeys are no longer in the active lesson sequence.

The missing standalone references remain documented limitations and, as confirmed by
the owner, do not block Group A. Browser automation is unavailable in this environment;
mocked interaction tests do not establish native browser/physical-device/AT behavior.

### Task 02 Group A checkpoint verification

The owner approved the current visual presentation and interaction refinements and
authorized saving Group A on December 14, 2026. The checkpoint includes the four
experiences above, eight-step coordination, shared arrow previews and the reusable
displacement visualization foundation. Every tile shares one mathematical frame and
the current journey's initial/destination roles; the neutral origin is rendered above
the shaft, clear of the candidate arrowheads. Group B, Math and Transformer are not implemented.

Final verification passed: **1,040 automated tests across 52 files**, production build,
and tracked/untracked whitespace checks. Source hashes matched the tested state before
save preparation; subsequent changes align these existing guides only. Mocked lifecycle
and interaction tests are not physical-device acceptance or proof of native browser behavior.

The following remain **pending QA**, not verified by owner visual approval or unit tests:

- Physical iPhone and iPad Safari testing.
- Native browser interaction and focus behavior, including close/reopen, interruption,
  keyboard movement, reset and the 4/8 boundary return.
- VoiceOver.
- Forced-colors rendering.
- System reduced-motion behavior.
- A touch-only non-dragging alternative (not implemented); physical keyboard input remains available.
- Formal accessibility acceptance.

Historical browser/device results below belong to their dated earlier checkpoints;
they do not certify the revised Group A implementation. No complete Lesson 01 acceptance
is claimed, and this checkpoint does not authorize Group B implementation.

## Approved specifications

The complete [Consolidated UX/UI & Engineering Handover v1.0](ux-ui-engineering-handover-v1.0.md)
is preserved from the owner's attachment, dated December 14, 2026. Its status is
“Approved educational and visual design; ready for engineering planning.” It covers
Explore, Math and Transformer; its prototypes are design references, not verified
production implementations. No application implementation is authorized by this alignment.

The complete [Chapter 01 — Vectors: Complete Curriculum & Learning Design Specification v1.0](chapter-01-vectors-curriculum-v1.0.md)
is also preserved, dated December 14, 2026, from Department 02 — Mathematics & Curriculum.
Its chapter structure/order and Lesson 01 curriculum v2.1 are approved. Lessons 02–10
are explicitly preliminary; implementation requires separate authorization.

Both copies retain their complete source wording. Markdown hard breaks use backslashes
instead of trailing spaces; no requirements or examples in either source were rewritten.
Original attachment SHA-256 values:

- Consolidated handover: `5e87519a183d3fdbe47a2ed9fcdfc6e89d12f164baab43512adceff8955e929d`.
- Chapter curriculum: `b00b0f80b0041ea5e43cb11b0fb6e4696435c2dd7b0808b36cdf71f47e9696e3`.

| Reference | Source/approval verification | Location or status |
| --- | --- | --- |
| Consolidated Curriculum, UX/UI & Engineering Handover v2.2 | Current authority with final owner-approved Explore amendments, simplified Step 8 and frozen 4.0-unit speed | [Complete source](lesson-01-handover-v2.2.md) |
| Linear Algebra Curriculum & Learning Design Framework v1.0 | Owner identifies it as approved; distinct full source still missing | Proposed: `linear-algebra-curriculum-v1.0.md`; no placeholder created |
| Chapter 01 — Vectors: Complete Curriculum & Learning Design Specification v1.0 | Complete source inspected; approved chapter structure and Lesson 01; preliminary Lessons 02–10 | [Full chapter](chapter-01-vectors-curriculum-v1.0.md) |
| Lesson 01 — What Is a Vector? Curriculum v2.1 | Approved content present in chapter §5; no duplicate curriculum file needed | [Chapter §5](chapter-01-vectors-curriculum-v1.0.md#5-lesson-01--what-is-a-vector), subject to primary consolidated handover |
| Consolidated UX/UI & Engineering Handover v1.0 | Complete source inspected; explicitly approved for engineering planning | [Primary Lesson 01 reference](ux-ui-engineering-handover-v1.0.md) |

The previously supplied directory `~/Projects/transformer-math-lab/approved-specifications/`
is still absent when checked. Both available sources arrived as attachments and are
preserved here. Do not infer that the chapter replaces the distinct Linear Algebra
framework; do not reconstruct missing sources from its related content.

The consolidated handover additionally references:

- “Lesson 01 — Approved Curriculum & UX/UI Handover v2.1.” That separately titled
  original remains unsupplied; the chapter now provides an explicitly approved v2.1
  curriculum section. This is a source-provenance gap, not missing Lesson 01 content.
- “Codex — Visual Design System Specification v1.0.” The standalone document remains
  missing. Its approved technical values available in consolidated §§3–4 are incorporated
  into the [design system](design-system.md#approved-technical-visual-requirements).
- Department 03 approved Explore, Math and Transformer interactive prototypes. These
  source artifacts remain unavailable; prototype parity is unverified.

### Authority and scope

The owner explicitly designates **Consolidated UX/UI & Engineering Handover v1.0 as
Lesson 01's main authority**. It takes precedence over conflicting chapter-level details.
The chapter is supporting educational context; it does not replace approved software
architecture or visual identity. Curriculum v2.1 supersedes earlier conflicting educational
plans. Lovable revision `56279b4885ca392578db5875b97988efc2115a1e` remains the authoritative
visual reference, with approved Department 03 prototypes supplying interaction references
when available. Mathematical correctness and accessibility remain engineering requirements.

This resolves the chapter/consolidated example differences for implementation planning:

| Difference | Primary Lesson 01 requirement |
| --- | --- |
| Chapter §5.3 offers cat ID 42 and alternative synthetic embeddings | Use the consolidated §7.2 dataset: cat/dog/tree IDs 12/18/25 and their exact authored embeddings, consistently across the scientific sections |
| Chapter §5.3 offers illustrative dimensions 2, 4, 8, 16 | Use consolidated §7.4 dimensions 6, 32, 128, 768; preserve the six-dimensional dataset, with independently defined deterministic synthetic data at larger sizes |
| Chapter uses Course → Chapter → Lesson → Workspace | Map Course to existing Subject and Chapter to Topic; preserve all existing routes and the three workspaces |

The chapter's alternative illustrative examples remain intact in its source copy for
traceability; they are not competing active requirements. No owner decision is still
needed about which of these datasets/dimensionalities governs Lesson 01.

Complete and validate What Is a Vector? across Explore, Math and Transformer before
beginning detailed development of Lesson 02. The approved ten-lesson order is a chapter
map, not authorization to implement the preliminary lesson details or all reusable
capabilities listed in chapter §17. Challenge counts for later lessons depend on their
educational purpose; Lesson 01's exact eight-step requirement is not a universal template.
XP, rewards, persistent progress and mastery infrastructure remain separately authorized
future product decisions, not current work.

Older sixteen-step, five-activity/13-experience plans, handwritten/Brilliant layouts and
Stage 3 palette requirements are superseded where incompatible. Preserve valid
mathematical/lifecycle decisions, historical verification and the saved engineering.
Neither design approval nor this documentation alignment authorizes application changes.

## Approved Lesson 01 target — pending implementation

| Workspace | Approved educational structure | Implementation status |
| --- | --- | --- |
| Explore | Exactly eight sequential steps: six challenges and two animated conceptual discoveries | v2.2 Steps 1–3 implemented; Steps 4–8 temporarily retain v2.1; integrated native/physical QA pending |
| Math | One continuous mathematical page with six sections and two shared visualization families originating in Explore | Empty workspace; content and shared families pending |
| Transformer | One continuous scientific learning page with three connected sections | Empty workspace; scientific content pending |

Keep Homepage → Subject → Topic → Lesson → Explore / Math / Transformer. Math sections
and Transformer sections are parts of continuous pages, not new tabs or routes.
Reuse Astro, React, TypeScript, MDX, SVG and KaTeX and the tested mathematical,
visualization, playback, interaction and exercise foundations. Visualizations originating
in Explore should support deeper Math explanations without duplicating calculations.
Do not introduce a registry or new framework to record this requirement.

The eight steps, section definitions, familiar examples, two visualization families and
scientific dataset are now specified in consolidated §§5–7. They are approved requirements,
not missing content and not existing application behavior. Chapter §5 agrees on the
main Explore/Math structure; the authority rules above resolve its illustrative Transformer
differences. Remaining external sources are still needed for complete source/prototype
verification. The current 5/13 counter must not be relabeled 5/8 without implementing
and verifying the new step lifecycle. Both conceptual
discoveries count as learning steps; the eighth completes Explore without a ninth lesson step.

## Implementation gaps and proposed sequence

The following is a planning recommendation for owner review, not implementation authorization.
The saved migration remains intact. Full requirements live in the preserved handover;
this table records the relevant engineering gaps without duplicating its lesson text.

| Approved Explore step | Existing capability and remaining work |
| --- | --- |
| 1 — Movement | Reuse `MovementActivity`, pure movement reducer, pointer and keyboard hooks. Current endpoints (−2.5,−1)→(2.5,1) and bounds differ from approved (1,1)→(5,4); adapt parameters safely. Directional buttons are retained infrastructure, not currently mounted. |
| 2 — Identify the displacement | Reuse immutable arrow submission and reveal lifecycle. Bind to the familiar A/B journey. The approved origin distractor is O→B; the saved origin option is a translated copy of the journey vector, so it cannot be reused unchanged. |
| 3 — Reverse the movement | Reuse ordered-endpoint validation, reversal geometry and post-Check reveal; bind to the same familiar endpoints. |
| 4 — A vector describes a displacement | Compose the first central animation from existing displacement/reversal geometry and adaptive labels. The saved three-translated-arrow concept is not this approved discovery. |
| 5 — Horizontal and vertical components | Reuse prepared controlled number tiles/component slots. Add activity-owned draft/submitted values, exact predicted endpoint and horizontal/vertical consequence animation; this challenge is not currently mounted. |
| 6 — Signed and zero components | New focused multi-selection behavior using shared arrows, primitives and native accessible controls; distinguish satisfying a directional condition from vector equality. |
| 7 — Predict the destination | New direct destination selection with accessible controls; animate the selected destination's implied displacement, including wrong answers, separately from the required reference vector. |
| 8 — Two numbers. One vector. | Compose the second central animation using existing component/displacement geometry and notation; do not add another assessment. |

Reuse `LearningWorkspace`, `ExploreActivityLayout`, `ExploreActionBar`, controlled
`ExploreInputs` and the prepared `ExploreCompletion`. The lesson-local coordinator
must count eight steps, preserve appropriate activity state and verify completion only
after the approved sequence; the shared shell should not own mathematical validation.
Retain pure functions in `src/lib/math/`, SVG primitives, playback, coordinate dragging,
scoped keys and applicable regression tests. Retained laboratories are capabilities,
not permission to publish out-of-scope norm, scaling or other lesson content.

Proposed incremental delivery order:

1. Explore Group A, steps 1–4: approve the explicit eight-step lifecycle, adapt familiar
   geometry and controls, then compose discovery 1. Preserve one mathematical state,
   immutable submissions and interruption guards; verify before proceeding.
2. Explore Group B, steps 5–8: numerical prediction, multi-selection, destination prediction
   and discovery 2; connect accurate eight-step completion without XP infrastructure.
3. Math: one continuous six-section page, extending the two Explore discovery families;
   optional guided variations and depth disclosures are not assessed progression.
4. Transformer: one continuous three-section page; synthetic token/ID/embedding examples,
   synchronized component inspection and deterministic synthetic heatmaps as authored.
5. Integrated verification: pure mathematical/validation tests, state/lifecycle regressions,
   production build, whitespace, then browser/physical-device/keyboard/reduced-motion
   and accessibility checks. Mocked tests do not establish native integration.

Remaining decisions for later increments: the selectable Step 5 numerical range and
how every resulting endpoint remains visible at equal scale; prototype-specific details
when the missing artifacts are available. The latest owner correction resolves Step 1:
explicit Check, physical arrows and dragging, with no visible directional buttons.
Do not carry forward the rejected Stage 4 −6…6 selector/domain/timing policies by assumption.

General vector addition/subtraction, scalar multiplication, linear combinations, formal
norm calculations, path independence, unit-vector normalization, formal vector spaces,
dot products, cosine similarity, matrix multiplication, attention and softmax remain
outside Lesson 01 (consolidated §8). Introductory
coordinate differences, reversal and the specified translation-invariance proof are
permitted. Keep Transformer data explicitly synthetic, with no inferred coordinate meanings,
real-model claims, inference, model downloads or research infrastructure.

## Historical saved presentation — Lovable Explore migration

The approved reference revision is `56279b4885ca392578db5875b97988efc2115a1e`.
The saved migration provides a compact header, legacy 5/13 progress,
question/hint, centered canvas, reset/answer controls and fixed bottom feedback/actions.
It supersedes the older typography, 460px canvas and 200px action sizing below.
See [design system](design-system.md#stage-3--explore-presentation) for exact values.

The existing sequence and authoritative mathematical state are unchanged. Check still
captures immutable selected-arrow geometry; both correct and incorrect answers animate
their own endpoints before evaluation. The optional native Why? disclosure contains
the existing contextual explanation, not newly generated content. Retry/reset remove
outdated feedback. Closing/reopening retains mounted activity and disclosure state.

The owner corrected the concept design to match Lovable's “A vector is a move, not
a place.” example: short heading/intro, one automatically drawn plane showing three
equal translated vectors, a short conclusion and fixed Continue. No example selectors,
reset or playback controls are displayed. `FreeVectorConceptFigure` separates the
mathematical rendering from the Explore wrapper. The earlier journey data, scene
function and `DisplacementConceptFigure` remain available for future curriculum work;
they do not constrain this design-reference presentation. Math remains empty.

`ExploreChoiceTile` and `ExploreResetButton` are used now. Controlled numerical tiles,
column-vector slots and completion presentation are prepared for future authored
activities, not mounted as substitute curriculum. Completion requires an explicit full
count; the current final Continue still closes Explore at 5/13. XP is unassigned,
shown as `— XP`; there are no awards, persistent progress or completion claims.

At checkpoint `3445d64704d7be3e41f61b3203e04301800b8c03`, 1,027 automated tests across
49 files passed, as did the production build and whitespace checks. These are the saved
verification baseline, not a new test run for this documentation change. Pure mathematics, SSR and mocked lifecycle
contracts do not verify native browser layout, disclosure, focus, touch, Strict Mode or
assistive technology. Browser automation is unavailable; this migration awaits owner
desktop/tablet/mobile, keyboard, reduced-motion and workspace lifecycle review. Existing
accessibility limitations below remain open. No old manual results are reapplied here.

## Historical Group 1 implementation — December 11, 2026

This section records the pre-Lovable Group 1 checkpoint, including the then-approved
December 11 handover and original-palette correction. Its palette, layout, manual concept
controls and 13-experience target are superseded by the current presentation and approved
v2.1 target above. The mathematical/lifecycle work is retained; no rejected Stage 4 code
was restored. Historical descriptions and verification records below must not be read as
current curriculum requirements or evidence that v2.1 is implemented.

Explore now connects five experiences: unchanged Movement; horizontal displacement
(1,2)→(5,2); vertical displacement (−2,−2)→(−2,3); diagonal displacement
(−2,2)→(2,−1); and returning along that diagonal from B to A. These cover all four
quadrants and movement across both axes. Group 1 asks for geometric recognition,
not numerical component calculations. Legacy A2/A3/A4 mathematical banks remain
preserved with tests but are not registered or the current curriculum specification.

Two existing mounted owners implement this sequence: Movement and Discover displacement.
The latter owns four journeys and its concept stage. Check freezes the selected arrow
and its evaluation. Both correct and incorrect arrows reveal their own ordered endpoints
for nominally 700 ms, then present feedback. Incorrect geometry remains until explicit
Try again; the selection is retained. Challenge, run, stage and attempt guards reject
obsolete actions. Reset restarts the four displacement journeys while retaining Movement;
closing/reopening retains mounted state. Reduced motion or reveal interruption settles
to the same submitted final geometry, without resuming automatically.

The shared Cartesian plane has fixed bounds [−6,6] on both axes, equal scaling, unit
squares/ticks and numerical labels every two units to avoid origin-label collisions.
The canvas is at most 28.75rem (460px at the default root size). Primary actions share
12.5rem width (200px), including Movement. The flat Start over text-and-arrow control
sits near the answer controls, and a named minimal Close icon has a 44px target.
Question typography is a restrained 16–18px; answer tiles are compact and rectangular. Original colors, Geist typography, natural scrolling,
keyboard alternatives and the existing scientific identity are retained.

Understanding displacement follows the fifth experience. One central scene reuses
all four journeys, including reversal; a pure timeline-to-scene function drives labels,
a moving point and arrows. Playback is optional, with Play/Pause/Replay and four native
manual example controls. Reduced motion presents complete static examples. Hidden-panel
and document interruptions use the retained adapter's pause-without-auto-resume policy.
The mathematical scene and illustrations can later support Math without introducing a
content registry or implementing Math now.

Progress counts assessed experiences against the approved 13-experience lesson:
Movement contributes one and the four journeys contribute four. Concept exploration
adds no extra assessment. Its final Continue closes Explore through the native dialog,
restores lesson-entry focus via the existing workspace lifecycle, and preserves 5/13.
It does not mark the lesson complete or expose Group 2. Math/Transformer remain empty.

Automated verification after the flat visual refinement: 992 tests across 46 files and production build passed. Tests
combine pure mathematics, SSR and mocked hook/lifecycle contracts; they are not actual
browser, native touch, focus, Strict Mode or assistive-technology certification.
Current browser automation is unavailable. Desktop/iPad/iPhone layout, label readability,
keyboard/touch interaction, reset/interruption, reduced motion and final return/focus
need owner review. Existing VoiceOver, formal contrast/WCAG and touch-only non-dragging
alternative limitations remain open; historical browser results do not verify this change.

## Historical Stage 3 baseline

Status: Task 016 Stage 3 implemented and reviewed for a local development checkpoint.
The structural reset and lesson entry remain implemented. Explore contains Movement and
Discover displacement (three challenges followed by an integrated visual concept explanation).
Math and Transformer remain empty.
The owner's approved handwritten design guides the architecture. Permanent workflow:
**Think → Design → Build → Verify.** Do not independently invent layouts, features or content.

## Navigation

Transformer Math Lab → Subject → Topic → Lesson → Explore / Math / Transformer.

- `/`: Transformer Math Lab, linking to Linear Algebra.
- `/learn/linear-algebra/`: subject, linking to Vectors.
- `/learn/linear-algebra/topics/vectors/`: topic, linking to What Is a Vector?
- `/learn/linear-algebra/vectors/`: lesson with three workspace entry rows.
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

- **Explore:** compact header/progress and all eight steps described above. Physical
  arrow keys provide an alternative to Movement dragging; Group B has equivalent
  native selection controls. Explicit Continue after discovery 2 shows Explore complete
  at 8/8, then Back to lesson closes the workspace. The shared layout supports Previous,
  but the current sequence does not supply it. Native/physical QA remains pending.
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
Small screens, landscape orientation, enlarged text and activity-specific controls
may require scrolling; never clip content or disable that necessary access.

`ExploreActivityLayout.tsx` provides presentation for an instruction, visualization,
optional controls, shared feedback and bottom navigation. The primary action is
horizontally centered. The reusable layout retains optional Previous support, but the
approved Task 016 sequence does not supply that control.
The activity owner supplies a **Check** callback for a challenge or **Continue** for
a short visual/animated explanation. Navigation remains independent of mathematical
validation. No answer or correctness requirement is imposed by the layout.

Short visual explanations may appear between interactions; detailed mathematical
explanations belong in Math. All activity types participate in the same lesson
sequence and progress system, rather than maintaining separate explanation/challenge
progress. Movement and Discover displacement are connected. The lesson-local sequence
foundation below supplies progress without exposing the remaining unfinished activities.

`ActivityFeedback.tsx` presents unanswered, correct and incorrect states. Activities
own the contextual messages and validation; the component owns status wording, colors
and a polite, atomic status region. Explore uses compact status text in `ExploreActionBar`
with authored contextual messages in an optional native Why? disclosure. The fixed bar's
measured clearance keeps growing feedback reachable; the standalone feedback component
retains its reserved space. Neither announces changing position values or moves focus.
Both correctness states include visible words, not just color.

## Movement activity implementation

`VectorLessonWorkspaces.tsx` registers `MovementActivity` and `DiscoverDisplacementActivity` with the lesson-local
`VectorExploreSequence`; it introduces no universal activity framework or cross-island messaging. Local state
holds one point and a submitted feedback flag. Dragging, arrow keys and reset use
the pure reducer in `src/lib/activities/movement.ts`. Any edit clears feedback; only
Check evaluates, with unlimited attempts. Close/re-entry keeps the same mounted activity.
Hidden ancestors cancel capture, and late hidden pointer updates are ignored.

The field has two PointMarkers, no grid/axes/arrows/notation, and a ring distinguishing
the stationary destination beyond color. Internal Euclidean coordinates are bounded to
[0,6] × [0,5], quantized to tenths for pointer/keyboard synchronization and rendered
with equal scale. Check accepts center distance ≤ 0.3 units (18 SVG units), plus an
eight-ulp input-scale allowance for decimal boundary arithmetic. No coordinates or
formula are shown to learners. Feedback is announced only on Check, not continuous
movement. The shared hook now binds movement directly on the SVG; React retains the
other pointer lifecycle handlers and Movement retains its hit-area filter. See the
[native movement binding contract](visualization-animation-architecture.md#native-svg-movement-binding-task-01532).
The owner's iPhone experiments reproduced a dependency on native listener registration;
the internal Safari/WebKit cause remains unknown. Subsequent owner-reported acceptance
confirms that the native binding resolves the touchscreen dragging defect on the tested
iPhone and iPad. See the [Task 015.3 verification record](#task-0153-verification-record)
for the completed desktop, keyboard and visual checks and the approved limitations.

Movement uses the shared activity layout. Its 456 × 456 SVG viewBox and
coordinate transformation retain equal scaling. Presentation width is now limited
by available width, the 360px diagram maximum and `max(18rem, 40dvh)` (with a `vh`
fallback). The square CSS viewport letterboxes the original geometry using
`xMidYMid meet`, preserving equal scaling. Start over sits near the answer controls;
D016-10 removes the permanent
directional panel and its spacing. Short viewports may scroll naturally. The bounds,
tolerance, pointer capture and hidden-workspace cancellation are retained.

## Approved interaction methods

Use four complementary methods across future mathematical activities:

1. Direct manipulation with mouse, touch or pen.
2. Physical keyboard controls scoped to the active activity.
3. Touchable directional controls using native accessible buttons.
4. Numerical coordinate entry, available for future approved activity composition.

Movement now uses direct manipulation and physical arrows only, as selected by the
owner for D016-10; no disclosure or alternate button panel is added. Reusable
DirectionalControls and its tests remain available for other environments. No
CoordinateInput or new activity is introduced. The earlier Task 017 scheduling is
historical; v2.1 input requirements now come from the consolidated handover above. All input
methods update one authoritative mathematical state; rendering
and feedback derive from it. Numerical entry must eventually use the same validated
updates rather than a second coordinate state.

`DirectionalControls` is stateless: `onMove(displacement)`, configurable positive finite
`step` (default 1 mathematical unit), optional group label and description ID. The pure
`src/lib/interaction/directional.ts` maps directions/keys to signed Cartesian displacements.
The parent applies its bounds and quantization. Choose a step compatible with that policy:
Movement configures keyboard movement at 0.1 units, retaining its existing tenths.
Its reducer's `translate` action adds the displacement to the latest state, then uses the
same validated constraint function. Batched/repeated actions do not use a stale position.

`useDirectionalKeyboard` attaches one listener to the containing dialog, or to the
standalone activity when no dialog exists. It never listens on document/window. Existing
initial dialog/heading focus therefore enables arrows as soon as Explore opens. Arrows
also work while a directional button is focused. Text/editable controls, other native or
ARIA interactive controls, modified/composing/already-handled keys, nested dialogs,
closed/hidden/inert activities and background documents are excluded. Check, Start over
and Close keep their normal keyboard behavior. Tab, Shift–Tab, Enter, Space and Escape
are not intercepted. The optional `keyboardTargetRef` allows arrows on the activity's
explicitly configured focusable mathematical object without intercepting other controls.
Movement uses its existing blue-point SVG group (`tabIndex=0`), with a local visible
focus indicator and relative destination description. The field uses group semantics
so that its focusable point is represented as an interactive descendant. The broad
activity wrapper has no tabindex. The hook changes no focus and cleans up its listener on unmount;
only handled movement arrows prevent scrolling. Reopening retains position.

The parent cancels active dragging before directional updates. Buttons use one native
click activation per move (including touch and Enter/Space), without custom hold timers.
Physical key repeat supplies repeated displacements. The destination's relative position
remains available as non-live descriptive text for assistive technology.

## Task 016 Stage 2: lesson-local sequence foundation

Historical checkpoint description: the five-owner sequence and denominator below
precede the saved two-owner, 5/13 Group 1 implementation. Neither defines the approved
v2.1 eight-step curriculum. Retain the separation of activity state and progression,
guarded callbacks and lifecycle cleanup; do not infer new educational rules from it.

`src/lib/activities/vectorExploreSequence.ts` defines the approved order: Movement,
Discover displacement, Describe displacement, Different paths, same displacement,
Back to the beginning. It reuses the four displacement activities' IDs/titles without
copying challenge data. The pure reducer owns only an active index, current submission
readiness and a restart identity. Earlier activities form a completed prefix. Current
readiness adds one to that count; editing/reset can remove that current contribution.
Progress always uses the five-activity denominator, regardless of registered interfaces.

Activities retain their mathematical state and validation. The explicit local contract
is `onCompletionChange(completed)` and optional `onContinue()`. Movement derives its
report from checked feedback; reaching the destination alone is not completion. An edit
or Start over reports false. Completion never automatically advances. A separate Continue
requires current success and an implemented next interface (or the final completed activity).
Movement without a usable Continue retains its existing Check behavior, including standalone use.

`VectorExploreSequence.tsx` renders through the existing `LearningWorkspace`. The shell's
optional `exploreProgress` prop is presentation only; no lesson logic lives in the shared
shell. Only the active activity interface is mounted. Close/re-entry preserves its key
and local state; forward advancement replaces it, allowing interaction cleanup. Activity
identity guards reject stale completion/advance callbacks, and a run identity also rejects
callbacks retained before a final lesson restart. There is no backward control, selection
menu, storage or global progression store. Reset belongs to the current activity.

The coordinator guards advancement in hidden/closed workspaces and background documents.
After a usable transition/restart it focuses the existing Explore workspace heading
without scrolling; the broad activity group has no tabindex or focus outline. Initial
entry/exit focus remains owned by the workspace. Existing hidden-parent drag cancellation and native
pointer infrastructure are unchanged. Final completion requires successful completion and
explicit advancement through all five activities; restart then remounts Movement with a
fresh identity and zero progress.

At the Stage 2 checkpoint only Movement was registered; its successful check did not
expose an unavailable Continue or lesson completion. Stage 3 connects the first real
displacement interface below. The other interfaces remain unregistered.
Lightweight test-only interfaces exercise the full sequence and restart. These controlled
hook/lifecycle tests do not establish native browser focus, touch or React DOM scheduling.

## Task 016 Stage 2 verification record

The project owner reports the following manual verification history. These scopes overlap;
do not sum them into a cumulative acceptance result or treat the targeted checks as
completion of the earlier broader checklists.

| Manual verification stage | Passed | Pending |
| --- | --- | --- |
| Stage 2 | 25/32 | 7 |
| Stage 2.1 | 23/24 | 1 |
| Stage 2.2 final targeted verification | 10/10 | 0 |

The final targeted verification had zero failed checks. It confirmed no unwanted focus
rectangles across navigation pages/workspaces, clean mouse/touch interaction, preserved
Tab navigation with distinguishable keyboard cues, physical arrows, mouse/touchscreen
dragging, reset/validation/progress, Escape/closing/reopening/focus restoration, and
desktop/mobile/zoom usability. These are owner-reported browser results, distinct from
automated tests and not a claim of complete Task 016 acceptance.

Outstanding at the Stage 2 checkpoint (Stage 3 updates below):

- A touch-only non-dragging alternative remains outstanding for T016-07.
- Forced-colors rendering, VoiceOver and formal accessibility compliance remain unverified.
- Complete five-activity progression/restart is verified using test fixtures, not completed
  learner-facing activities.
- All four displacement activity interfaces remain unimplemented; only Movement is connected.
- AI tutor functionality remains outside Task 016.

## Task 016 Stage 3: Discover displacement

EDU016-A1 reuses A1-C1, A1-C2 and A1-C3 from `vectorDisplacementActivities`, covering
LO-01 (initial/final positions) and LO-02 (directed change). No coordinates or expected
answers are duplicated in the React component. `discoverDisplacement.ts` separates one
mathematical position from educational challenge index, stage, selection and feedback.
Under D016-12 the stages are move → arrived (correct feedback) → identify → explain.
Continue opens identification only after successful destination validation, and advances
from an explanation to the next challenge only when one exists. D016-13 separates arrow
selection from Check; submission gives immediate feedback. D016-14 adds an unassessed
concept step after explicit Continue from the third correct answer. There is no timed
advancement or separate activity-completion screen.

The field uses domain [-1,6] × [-1,5], uniform scale 45, SVG origin (97.5,270), and a
420 × 360 viewBox. It shows a light grid with no axes/numerical labels. Starting reference
A remains fixed; B is an outlined destination; the blue point alone moves. Position
updates clamp and snap to 0.1 units. Check uses Euclidean tolerance 0.3 plus an eight-ulp
input-scale allowance. A successful check establishes B exactly; tolerant pointer positions
never become displacement endpoints. Movement's own parameters remain unchanged.

The three keyboard/touch-accessible arrow buttons appear only after the learner continues
from correct destination feedback. The exact endpoint and A/B context remain visible. All
alternatives share a cropped, equally scaled view: A→B, B→A, and a translated origin arrow.
Correct positions are deterministically varied (second, third, first). Ordered endpoints
are validated, not just components or option IDs. The question explicitly concerns the
actual journey endpoints. Origin feedback acknowledges that its arrow represents the
same free vector; it fails this particular endpoint-connection task. Incorrect choices
preserve the scene without revealing the answer. Checked correct choices retain the
tiles as locked context and immediately show feedback, the displacement explanation
and a growing arrow in the same question screen.

Continue advances exactly one educational step, guarded by challenge/run/stage identities.
The third correct arrow answer reports completion through the existing sequence callback
(2/5 progress); its explanation remains in correct feedback with the arrow visible.
Continue then opens the integrated “What is displacement?” explanation without losing
that 2/5 progress. There is no extra completion screen or false lesson completion.
Start over returns to A1-C1 and invalidates only this activity's completion,
retaining Movement's completed prefix (1/5). Close/re-entry preserves mounted state.

CartesianPlane, PointMarker, VectorArrow, shared coordinate transforms, useCoordinateDrag
and useDirectionalKeyboard remain the engineering foundation. The existing playback
adapter and pure displacementReveal supply feedback animation; no new pointer,
playback or journey infrastructure is introduced. Only the blue point
can start a drag; hidden/inert/closed/background activities reject input and release
capture. Point keyboard focus has a local size cue without an outline. Stage changes
focus relevant native controls or the existing workspace heading; containers gain no Tab stop.
The activity layout may omit its primary action at the concept explanation while the
next activity remains unimplemented; it adds no navigation logic.

Responsive sizing and natural overflow use the existing workspace conventions. Arrow
options use visual direction/endpoint geometry and explicit accessible names, not color
alone. No numerical component exercise, magnitude, angle or proof is introduced.
Owner-reported Stage 3 browser checks are recorded in the closing record below; earlier
manual records above describe earlier checkpoints. T016-04, T016-07 (viewport specification and touch-only non-dragging
alternative), T016-08, forced-colors/VoiceOver verification and formal accessibility
compliance remain pending. The other three displacement interfaces are not implemented;
AI tutor functionality remains outside Task 016.

### D016-12 — continuous educational flow

Internal activity boundaries organize code, not separate learner-facing introductions
or summaries. Consecutive questions use short contextual instructions. A valid Check
always renders explicit Correct/Incorrect feedback. An incorrect check leaves the
current question available for revision; a successful destination check establishes B
exactly, explains initial/final positions and replaces Check with Continue. Continue
never advances without success. D016-12 originally submitted tile answers on selection;
D016-13 now requires selection followed by Check. Wrong submissions permit retries and
correct submissions integrate the displacement explanation and A → B notation immediately.
No extra explanation button or confirmation screen is introduced. D016-14 subsequently
adds a required concept explanation in the continuous lesson after the assessed questions;
this is mathematical content, not a separate activity-completion summary.

Normal transitions are forward-only. Inspection found no automatic backward transition
in either reducer: the sequence increments its active index and retains earlier completed
activities; the activity increments its challenge index. Close/re-entry keeps the same
mounted component/key. Start over is the intentional exception: its approved meaning is
still restart the current activity at A1-C1, not reset only the current question. Changing
that control to a current-question reset requires owner approval; it has not been done.
Stage identities additionally reject a stale arrival Continue after the arrow was answered
in the same challenge, alongside the existing challenge and run guards.

Movement stays unchanged. Its journey is (-2.5,-1) → (2.5,1), unlike approved A1-C1's
(1,2) → (5,2). Reusing the actual Movement journey as the first arrow question could remove
the repeated movement task, but would require an approved amendment to the first challenge
and a handoff of the validated journey's exact endpoints. Current Movement completion uses
a tolerance and does not establish its exact destination; this would also need an explicit
endpoint policy. No journey handoff, challenge substitution, count change or objective
change is implemented. The current amendment is limited to contextual wording and flow.

Stage 3 interaction coverage uses pure reducers, server-rendered output and controlled
hook/browser mocks. It does not establish physical-device behavior or native React DOM
focus/Strict Mode behavior. The scoped owner-reported Stage 3 browser results below
complement this coverage without establishing comprehensive accessibility compliance.

### D016-13 — animation-driven mathematical feedback

For the actual-endpoint arrow question, tiles select an answer without evaluating it.
Check validates the selected arrow's ordered endpoints. Empty submissions receive a
selection hint; incorrect submissions retain Check, the question and its mathematical
context. Changing selection clears outdated feedback. A correct Check immediately
shows Correct, the explanation and Continue where a next question is implemented.
The tiles remain visible but disabled; no further submission is accepted. Final A1
completion still depends on the third correct answer, never on an animation frame.
D016-14 preserves that screen until explicit Continue enters its concept explanation.

The existing displacementReveal calculates P(u)=A+u(B−A), 0≤u≤1, entirely in mathematical
coordinates. VectorArrow begins at A with displacement u(B−A); at u=0 it renders a
directionless point, and at u=1 it reaches the exact prescribed B. Equal coordinate
scaling, authored endpoints and the mathematical interaction state are unchanged.
useAnimationPlayback provides a nominal 700 ms linear reveal with the existing explicit
100 ms frame cap. The first RAF establishes its baseline; capped long frames can extend
wall-clock duration. There is no additional easing, clock, CSS animation or playback state.

The stable playback container ref is attached to the activity root. A committed correct
answer starts once per challenge/run. Ordinary frame rerenders do not restart it.
Reset and usable Continue cancel/reset playback; obsolete events cannot reset a later
scene. The shared hook owns RAF cancellation, generation guards and unmount cleanup.
The activity removes its local visibility and motion-preference listeners/observer on
cleanup; disposed callbacks are inert. Effect reconnection settles to the final scene
rather than replaying a previously acknowledged answer.

This automatic feedback has no replay/resume controls. On hidden/closed/inert workspace
or hidden document interruption, the activity seeks to the final scene; reopening keeps
the correct state and final arrow without resuming motion. This authored static fallback
uses the adapter's existing seek API; the generic adapter still pauses and preserves
position by default. Initial/dynamic reduced motion also seeks to the final scene, as
does unavailable animation support. Removing reduced motion does not auto-resume.
Continue remains available during the reveal: animation never gates educational progress.
Feedback uses the existing polite status region; frame positions are not announced.

Automated coverage combines pure scene/controller composition, controlled activity/hook
boundaries and the retained playback adapter tests. Actual hydration, Strict Mode,
visibility timing, smoothness and physical-device behavior require browser verification.
The closing record below distinguishes owner-reported checks from automated verification;
actual React DOM/Strict Mode integration is not established by the mocked tests.

### D016-14 — integrated visual concept explanation

After the three approved assessed challenges, Continue from the final successful-answer
screen opens “What is displacement?” inside A1. `DisplacementConceptExplanation.tsx`
presents the approved introduction, directed-change explanation, arrow representation
and notation d-vector = directed AB using the existing KaTeX HTML/MathML conventions.
The initial and final positions are labeled A and B. CartesianPlane, PointMarker and
VectorArrow render the same uniformly scaled geometry as the discovery questions.

Three native, pressed-state visual tiles select horizontal, vertical or combined
illustrations using A1-C1/C2/C3 directly. Only the local example index changes; endpoints
and displacement are derived, not independently stored or copied. All examples render
statically, including for reduced motion. Switching updates the main diagram and a
short polite contextual description. There is no Check, correctness feedback, tile
completion requirement, extra challenge or change to the five-activity denominator.

The activity reducer guards entry behind the third correct answer and explicit Continue.
Final feedback/animation is retained until that action. The concept remains complete
at 2/5; selecting examples or closing/reopening does not invalidate progress. There is
no route back to assessed questions except the approved Start over, which restarts
A1-C1 and retains Movement's completed prefix at 1/5. Continue at the concept boundary
is supplied only by the existing coordinator when Describe displacement has a usable
implementation; it is absent in Stage 3. No unfinished activity or completion screen
is shown. Focus uses the existing workspace heading at this content transition.
The directional hook's optional enabled flag (true by default) suppresses mathematical
key handling during the static concept step, leaving native arrow-key scrolling intact;
reset reenables the existing movement controls without rebinding duplicate listeners.

The concept replaces the previously required takeaway with substantive integrated
mathematical content. It does not restore an optional explanation mode, introduce
Previous controls, or accumulate previous questions in the view. Responsive SVG sizing,
flat tiles, non-outline focus styling and natural accessibility scrolling are retained.
Automated coverage uses pure transitions, SSR and controlled local-state/hook boundaries;
the closing record below supplies scoped owner-reported layout/notation/interaction
verification. Assistive-technology and comprehensive accessibility review remain pending.

Explore concept explanations establish the conceptual foundation for corresponding
future Math sections. Math will revisit concepts in the same logical order, developing
precise definitions, progressive notation, step-by-step derivations, interactive
mathematical illustrations, worked examples, and formal reasoning/proofs where appropriate.
Math remains a scrolling interactive mathematical textbook; Explore remains single-screen
and sequential. Reuse mathematical and visualization foundations where suitable. No Math
content, shared explanation schema, cross-workspace registry or other infrastructure is
implemented by this decision.

## Task 016 Stage 3 closing verification record

Recorded December 10, 2026 for the approved local development checkpoint. Stage 3
implements Discover displacement only: A1-C1/C2/C3 and the integrated concept explanation,
following Movement. It includes D016-12 continuous flow, D016-13 mathematical feedback
animation, D016-14 integrated concept explanations and Explore-to-Math continuity,
D016-15 textbook prose/typography, and D016-16 adaptive SVG label placement. D016-09,
D016-10, revised D016-11, and T016-01/02/03/05/06 are preserved. No new interpretation of
the educational specification is introduced. The project owner reports Department 02
confirmation that D016-16 is consistent with that specification; E016-01 through E016-08
remain unchanged and no additional educational changes are required.

Owner-reported manual verification (overlapping rounds; do not sum them):

| Verification | Passed | Failed | Pending |
| --- | ---: | ---: | ---: |
| Initial Stage 3 manual verification | 21 | 0 | 2 |
| Final D016-15 targeted verification | 11 | 0 | 0 |
| D016-16 final targeted verification | 12 | 0 | 0 |

D016-15 resolved the earlier pending notation-readability and mouse/touchscreen
interaction checks. The owner subsequently identified the vertical A-label overlap;
D016-16 corrected it. The owner reports that the final D016-16 checks confirmed correct
geometry and notation, satisfactory label readability, stable animation, satisfactory
responsive behavior, and unchanged interactions/progression. These are owner-reported
browser results, not browser tests independently performed by Codex. They do not establish
universal collision-free rendering or formal accessibility compliance.

Final Codex engineering verification: **933 automated tests passed across 45 files**;
`npm run build` passed (four pages plus the existing /learn/ redirect); `git diff --check`
and separate whitespace checks of all ten untracked files passed before staging. The
complete source/test review found no new blocking defect, unrelated scope change,
dependency change, diagnostic code or generated artifact. Approved A1 inputs remain
(1,2)→(5,2), (3,1)→(3,4), (1,1)→(4,3), giving exact displacements (4,0), (0,3), (3,2).
Movement, the mathematical engine, coordinate/pointer foundations, playback controller
and adapter remain unchanged. The build is not a standalone TypeScript type-check;
no separate type-check command or new tooling is claimed.

The checkpoint includes source, tests and existing documentation only. Progress stops
at 2/5 without exposing the next interface or marking the lesson complete. Outstanding:

- T016-04, T016-07 (including touch-only non-dragging alternatives and the final supported
  viewport specification), and T016-08 remain pending.
- Formal accessibility, VoiceOver and forced-colors verification remain unestablished;
  actual React DOM/Strict Mode and broader browser-based integration coverage remain debt.
- The complete five-activity learner-facing experience is unfinished. Describe
  displacement, path comparison and return-journey interfaces remain unimplemented;
  full progression/restart tests use fixtures for those later activities.
- Math and Transformer remain intentionally empty. AI tutor functionality is outside
  Task 016; no shared explanation registry or speculative infrastructure is introduced.
- Label placement uses conservative text/geometry envelopes and deterministic fallbacks
  for crowded or oversized cases. Retained unpublished visualization consumers still
  need scene-specific integration and physical-browser checks.
- The previously documented unrelated Safari Console SyntaxError remains unresolved.

These previously deferred requirements do not imply complete Task 016 acceptance and
are not reclassified as new checkpoint blockers. Stage 4 is not started. The owner has
authorized a local commit only; this closing work performs no remote Git operations.

## Engineering boundaries

Preserve pure mathematics, coordinate transformations, rendering primitives, playback,
pointer interactions and generic exercise infrastructure. Retained laboratories and
animations are library components, not automatically published curriculum. The vector
construction renderer accepts mathematical parameters rather than a fixed lesson example.
General displacement/reveal/translation-bound calculations live in `src/lib/math/displacement.ts`;
obsolete variation banks and former lesson-specific reducers were removed during the reset.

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
hydration, event ordering, physical touch, VoiceOver or Strict Mode scheduling. The scoped
manual results below complement those tests; they are not comprehensive browser or
accessibility certification. New curriculum requires a separate approved
Plan → Design → Engineer → Build → Review → Test → Save cycle, with owner approval
before implementation or saving.

## Task 015.3 verification record

The project owner reports **62/62 manual checks passed for the Task 015.3 baseline**:

| Manual verification | Result |
| --- | --- |
| Physical iPhone | 14/14 passed |
| Physical iPad | 14/14 passed |
| MacBook Safari desktop regression | 14/14 passed |
| Keyboard accessibility | 11/11 passed |
| Visual accessibility and browser zoom | 9/9 passed |
| **Total** | **62/62 passed** |

Physical touchscreen acceptance was performed without diagnostic scripts or Web
Inspector. The native SVG `pointermove` binding resolves the reported defect on the
tested devices. The exact internal Safari/WebKit mechanism remains unknown. The shared
coordinate drag controller, coordinate conversion and authoritative mathematical state
are preserved; no empty diagnostic listener or alternate touch implementation is used.
These historical results are separate from the Task 016 record above and must not be
combined with it. Outstanding accessibility verification remains explicitly listed there.

Approved verification boundaries:

- VoiceOver testing is explicitly deferred by the project owner. Keyboard and visual
  checks do not establish assistive-technology behavior.
- DraggableVector and VectorLaboratory are retained library components, not mounted in
  the active lesson or exposed by current preview routes. Their physical browser tests
  are deferred until educational integration; Movement acceptance does not certify them.
- Formal rendered-interface contrast measurements and comprehensive WCAG 2.2 AA
  verification remain outstanding. Existing source-level palette calculations and the
  visual/zoom checks do not establish full compliance.
- Mocked lifecycle tests remain distinct from real React DOM/Strict Mode integration.
  Browser-based integration automation and broader browser/device coverage remain
  technical debt, not completed by these scoped manual checks.

The previously reported Safari Console SyntaxError remains unattributed and is a
separate unresolved investigation; it is not claimed to be fixed by these controls.
