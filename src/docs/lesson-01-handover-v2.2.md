# Transformer Math Lab
## Lesson 01 — What Is a Vector?
### Consolidated Curriculum, UX/UI & Engineering Handover v2.2

**Date:** December 15, 2026\
**From:** 02 — Mathematics & Curriculum and 03 — UX/UI & Learning Experience\
**To:** 04 — Software Architecture & Engineering\
**Status:** Approved source handover with the owner-approved amendments below. Explore and Math implementation and visual review accepted; Task 06.2 Transformer implementation awaits owner visual/browser acceptance.

---

## Owner Task 06.2 implementation record

Subsequent Task 06.3 makes the approved production Explore/Math presentation authoritative
for Transformer. One connected scientific narrative reuses its exact styles/components.
Principal vector notation and signed bars are blue; violet-positive/slate-negative is
retained for heatmaps/legends. One selected-token heatmap replaces duplicate token rows;
exact component inspection and all approved data/dimensions are preserved. See the
[refinement record](learning-architecture.md#transformer-refinement--task-063).
This supersedes conflicting presentation choices below; visual acceptance remains pending.

The Transformer workspace now implements the three scientific themes and approved synthetic
dataset in §19, with dimensions 6/32/128/768, one shared token choice, signed component
inspection and independent deterministic larger examples. Scientific presentation follows
Lovable `f1d1664e83295679819721be1f615f971993bd4d`; its provisional data and scientific
claims do not override this curriculum. Explore and Math are unchanged. See the
[implementation and pending QA record](learning-architecture.md#transformer-workspace--task-062).
This is implementation status, not owner visual approval or accessibility acceptance.

---

## Owner Task 05 amendment — Math narrative

The owner authorizes Math as a continuous interactive textbook organized naturally by
the mathematical narrative, **not forced into exactly six sections**. This supersedes
the section-count requirements in §§14, 17, 23 and the summary below; the approved
mathematical scope and two principal shared visualization families remain in force.
Begin with familiar Explore examples and develop positions/displacement, coordinate
differences, signed components, pair/column notation, reversal, equality, zero and general
real-valued/higher-dimensional representations. Do not introduce the excluded later topics.
Task 05, its final writing and the Explore Step 4 text refinement are owner-approved; Transformer was pending at that checkpoint. Earlier
pending-Math status statements are checkpoint history. See the
[current implementation and QA record](learning-architecture.md#math-workspace--task-05).

---

## Owner-approved Explore amendments

This final owner approval supersedes conflicting original handover wording below.
The original broader Step 8 outline is retained in a collapsed historical section;
it is not an outstanding Explore implementation requirement.

- Freeze the approved eight-step Explore design and functionality. Further visual
  refinements or educational changes require subsequent owner authorization.
- Movement retains (1,1)→(5,4), dragging and physical arrow keys. Check is visible
  and initially disabled, enables after an actual position change, and evaluates
  only on submission. Correct feedback enables Continue; Start over restores the
  initial state. No visible directional-button panel or automatic evaluation.
  The touch-only non-dragging alternative remains an outstanding accessibility task.
- Numerical Steps 2, 3, 5, 6 and 7 share one configured displacement activity,
  integers −3…3, fixed equal-scale [−8,8]² bounds, and unanswered values distinct
  from zero. Complete drafts preview while points remain stationary. Check captures
  an immutable vector and animates its actual consequences, including incorrect
  answers. Feedback follows movement; retry retains selections; reset clears them.
- Step 8 follows the simplified definition in §10 below: one concept, one plane,
  three simultaneous equivalent blue vectors, one equation and concise prose.
  Separate reversal, zero-vector, fractional and other generalization sequences
  are excluded from this Explore presentation. Their reusable engineering remains
  retained for possible future Math use; Math itself is not implemented.
- Mathematical movement uses the single shared speed **4.0 units/second**, with
  `durationMs = 1000 × Math.hypot(dx, dy) / speed` and linear interpolation.
  Retargets measure from the currently displayed vector; Check measures the captured
  submitted displacement. Step 7 has one shared timeline for all three points.
  Step 4 geometric reveals use this speed and preserve a separate 1040ms reading hold.
  Zero movement is static; reduced-motion and interruption policies remain in force.
- Explicit Continue after Step 8 completes **Explore 8/8**, not the pending Math and
  Transformer workspaces or whole-lesson mastery. No XP, rewards or persistence.
- The owner accepts the complete experience and final pacing. Native/physical-device,
  VoiceOver, forced-colors, system reduced-motion and formal accessibility verification
  remain distinct from that approval and from mocked automated tests. See the
  [final engineering and QA record](learning-architecture.md#explore-v22-final-checkpoint).

---

# 1. Authoritative project references

Use the following references:

1. Linear Algebra Curriculum & Learning Design Framework v1.0.
2. Lesson 01 — Curriculum Refinement v2.2.
3. Approved Lovable visual design.
4. Codex — Visual Design System Specification v1.0.
5. Approved Lovable six-color mathematical palette.
6. Department 03 interactive design prototypes and subsequent refinements.

Lovable preview:

https://lovable.dev/preview/odi6JKlfPMQHasS2E9WXI1ckUPWll8Js

The Lovable `/palette` page establishes the mathematical color conventions.

Curriculum v2.2 supersedes Curriculum v2.1 wherever educational requirements conflict.

The new six-color mathematical palette supersedes previous mathematical color conventions.

Previous prototypes remain useful design references only where they are consistent with these updated requirements.

Do not treat standalone prototype code as production-ready application code.

---

# 2. Product vision

Transformer Math Lab is an original interactive educational and research platform for mathematics, Transformers and mechanistic interpretability.

**Tagline:** Learn for fun.

**Philosophy:**

Simple interface. Beautiful mathematics. Engaging interactions. Serious understanding.

The platform combines:

- Game-based mathematical discovery.
- University-level mathematical understanding.
- Authentic scientific applications.
- Interactive mathematical visualizations.
- Reusable mathematical and scientific components.

The project is developed by a solo developer. Engineering decisions must remain realistic, maintainable and proportionate to the project's needs.

---

# 3. Curriculum architecture

Preserve the following hierarchy:

**Course → Chapter → Lesson → Learning Workspace**

Every lesson contains three connected learning workspaces:

### Explore — Discover

Develop mathematical intuition through short, interactive challenges and animated conceptual explanations.

### Math — Understand

Develop rigorous mathematical understanding through an interactive textbook containing definitions, notation, examples, derivations, properties, proofs and generalizations.

### Transformer — Investigate

Explore authentic applications of the mathematical concept in Transformers and mechanistic interpretability.

These are not three independent courses. They represent three connected levels of understanding of the same mathematical concept.

---

# 4. Approved educational principles

## P01 — One lesson, one core concept

Each lesson concentrates on one clearly defined mathematical concept.

Avoid unnecessary mathematical overload.

## P02 — Discovery before definition

Introduce mathematical ideas through experience before presenting their formal definitions.

## P03 — Visual continuity

Reuse and deepen the mathematical visualizations from Explore in Math.

Learners should recognize familiar objects, coordinates, colors and notation.

## P04 — Authentic applications

Introduce genuine mathematical applications in Transformer.

Do not force artificial connections to advanced AI concepts.

## P05 — Reusable components

Reuse mathematical engines, visualization components, animations and interaction patterns throughout the curriculum.

## P06 — One principal problem family

Develop each Explore lesson through meaningful variations of one principal mathematical problem.

## P07 — Mathematical progression before interaction complexity

Increase mathematical difficulty before increasing interface complexity.

The learner should focus on mathematics rather than repeatedly learning new controls.

## P08 — From concrete to abstract

Progress naturally from geometric intuition toward numerical representation, generalization and rigorous mathematical reasoning.

Apply these principles to future lessons throughout the Linear Algebra curriculum.

---

# 5. Approved visual identity

Lovable remains the authoritative visual design reference.

Preserve:

- Homepage and subject layouts.
- Course and lesson navigation.
- Three-workspace presentation.
- Original typography.
- Original interface colors.
- Original spacing and layout philosophy.
- Near-black primary buttons.
- Compact numerical controls.
- Thin blue progress indicators.
- Start over controls.
- Full-width bottom feedback areas.
- Why? expandable explanations.
- Conceptual explanation presentation.
- Lesson completion presentation.

Do not return to previous application layouts or older standalone design systems.

The approved extended mathematical palette enriches mathematical objects without changing the surrounding interface.

**Minimal interface. Colorful mathematics.**

Brilliant screenshots are educational and interaction inspiration only.

Do not copy Brilliant's branding, interface, characters, reward system or exact educational content.

---

# 6. Lovable visual design specifications

Use the exact source design tokens established by the Codex visual inspection.

## Typography

- Main font: Inter.
- Numerical font: JetBrains Mono.
- Retain the existing mathematical typesetting infrastructure.
- Explore question: 18px/28px, weight 500.
- Explore instructions: 14px/20px.
- Mathematical section headings: approximately 24px/32px.
- Primary actions: approximately 16px, weight 500.

## Layout references

| Element | Specification |
|---|---|
| Platform content maximum | 768px |
| Explore content maximum | 640px |
| Experiment column maximum | 460px |
| Standard Cartesian plane maximum | 360px |
| Math content maximum | 640px |
| Transformer content maximum | 720px |
| Primary action minimum height | 48px |
| Standard control radius | 4px |
| Progress indicator thickness | 4px |
| Main responsive breakpoint | 640px |

These values are established visual references. Preserve existing responsive and accessibility improvements where appropriate.

Do not sacrifice mathematical readability or accessibility to reproduce an exact dimension.

---

# 7. Approved mathematical color palette

Use the six mathematical colors established in Lovable.

| Color | OKLCH | HEX | Mathematical role |
|---|---|---|---|
| Blue | 0.55 0.21 262 | #2366E9 | Learner vector, primary vector |
| Orange | 0.55 0.19 55 | #C04500 | Target, second vector |
| Teal | 0.52 0.10 190 | #007B76 | Horizontal components, vector w |
| Violet | 0.52 0.19 300 | #7C44C3 | Vertical components, results, positive values |
| Magenta | 0.55 0.21 340 | #BA2997 | Reversed vectors |
| Slate | 0.50 0.03 257 | #596475 | Helpers, translated copies, negative values |

The original OKLCH source declarations are authoritative.

## Usage rules

### One object, one color

A mathematical object retains its color across:

- The visualization.
- Mathematical notation.
- Mathematical symbols in explanations.
- Corresponding answer controls.

### Never color alone

Use additional mathematical distinctions:

- Vector labels.
- Written numerical signs.
- Dashed reversed vectors.
- Thin and faded translated copies.
- Clear arrowheads.
- Distinct target shapes.

### Color mathematics, not ordinary sentences

Keep ordinary explanatory text in the established interface foreground and muted text colors.

### Feedback colors

Green and red are reserved for correct and incorrect feedback.

Do not use these colors as ordinary mathematical vector identities.

### Purposeful color usage

Do not use all six colors in every visualization.

Introduce a color only when it communicates a meaningful mathematical distinction.

### Scientific visualizations

For signed bars, embedding components and heatmaps:

- Violet represents positive values.
- Slate represents negative values.
- Neutral represents zero.
- Color intensity represents numerical magnitude.
- Numerical signs and values must remain accessible.

This replaces the previous blue-orange signed-value convention in Transformer.

The `/palette` preview is a visual reference, not additional lesson content.

---

# 8. Mathematical visualization foundation

Preserve reusable Cartesian visualization infrastructure.

Standard configuration:

- Mathematical domain: −6 to 6 on both axes where appropriate.
- Equal mathematical scaling on both axes.
- Positive x direction: right.
- Positive y direction: up.
- Grid interval: one mathematical unit.
- Visible coordinate axes.
- Visible origin.
- Readable signed coordinate labels.
- Subtle grid lines.
- Clearly labeled mathematical objects.
- Accurate arrow endpoints.

Existing standard SVG reference:

- ViewBox: `0 0 456 456`.
- Origin: `(228, 228)`.
- Scale: 34 SVG units per mathematical unit.

Coordinate transformations:

`svgX = 228 + 34 × x`

`svgY = 228 − 34 × y`

The simple introductory Movement activity may retain its approved grid-free presentation.

For predictions extending beyond the standard coordinate domain, ensure the mathematical result remains accurately visible or explicitly represented.

Never silently clip or change a submitted displacement.

Preserve:

- Responsive visualization sizing.
- Mouse and touchscreen support.
- Keyboard alternatives.
- Adaptive labels.
- Accessible interaction targets.
- Reduced-motion alternatives.
- Explicit zero-vector handling.

Component guides describe coordinate differences, not an actual traveled path.

---

# 9. Lesson 01 — What Is a Vector?

## Principal mathematical concept

A coordinate vector is an ordered collection of numbers that can describe a displacement independently of the starting position.

## Principal Explore problem family

Find the displacement that moves one or more points from their initial positions to their targets.

The mathematical difficulty increases throughout the lesson while the principal visualization and numerical interaction remain familiar.

---

# 10. Explore — Complete Curriculum v2.2

Explore contains exactly eight learning steps:

- Six interactive challenges.
- Two conceptual discoveries.

## Group A — Discovering displacement

### Step 1 — Movement

**Purpose:** Experience changing position.

Initial position:

`(1, 1)`

Target:

`(5, 4)`

Question:

“Move the blue point to the orange target.”

Interaction:

- Drag the blue point.
- Preserve physical keyboard arrow keys.
- Preserve accessible directional controls.
- Complete when the point reaches the target.

Preserve the existing successful Movement implementation wherever appropriate.

Do not unnecessarily complicate this introductory experience.

---

### Step 2 — Horizontal displacement

**Purpose:** Introduce positive horizontal change and zero vertical change.

Initial position:

`(−1, 3)`

Target:

`(2, 3)`

Correct displacement:

`(3, 0)`

Question:

“Complete the horizontal component to move the point to its target.”

The horizontal component is unknown.

The vertical component is fixed at zero.

Use the shared numerical selector.

Display the submitted displacement graphically.

On Check, move the point according to the actual selected component.

---

### Step 3 — Vertical displacement

**Purpose:** Introduce negative vertical change and zero horizontal change.

Initial position:

`(2, 4)`

Target:

`(2, 2)`

Correct displacement:

`(0, −2)`

Question:

“Complete the vertical component to move the point to its target.”

The horizontal component is fixed at zero.

The vertical component is unknown.

Reuse exactly the same numerical interaction introduced in Step 2.

Do not introduce a new interaction mechanism.

---

### Step 4 — Conceptual discovery

## A vector describes a displacement.

Use one central animated scientific visualization.

Connect the learner's preceding experiences:

1. Direct movement.
2. Horizontal displacement.
3. Vertical displacement.
4. Initial and final positions.
5. Directed displacement arrows.
6. Combined horizontal and vertical change.
7. Ordered-pair notation.

Suggested main example:

`(3, −2)`

Demonstrate the displacement from `(−2, 3)` to `(1, 1)`.

Use mathematical colors consistently:

- Blue: displacement vector.
- Orange: target.
- Teal: horizontal component.
- Violet: vertical component.
- Slate: supporting geometry.

Suggested explanation:

“A displacement vector describes a change of position. Its first component describes horizontal change, and its second component describes vertical change. Together, these two numbers describe one displacement.”

The explanation should be concise and understandable without interaction.

Use a beautiful mathematical animation with minimal optional controls, such as Replay.

No assessment or Check button.

Use Continue.

This becomes central visualization 1 in Math.

---

## Group B — Generalizing displacement

### Step 5 — Both components

**Purpose:** Describe a general two-dimensional displacement.

Initial position:

`(−2, 0)`

Target:

`(1, 2)`

Correct displacement:

`(3, 2)`

Question:

“Complete both components to move the point to its target.”

Both components are unknown.

Reuse the same numerical selector.

Connect the familiar ordered-pair notation to column-vector notation.

The top entry represents horizontal change.

The bottom entry represents vertical change.

Use teal and violet where appropriate to connect the numerical components with their geometric meanings.

---

### Step 6 — Signed components and reversal

**Purpose:** Discover that reversing a displacement reverses the signs of its components.

Initial position:

`(1, 2)`

Target:

`(−2, 0)`

Correct displacement:

`(−3, −2)`

Question:

“Find the vector that moves the point back to its original position.”

Reuse the previous mathematical example with reversed initial and final positions.

Preserve the same numerical controls.

Demonstrate the submitted displacement.

Connect `(3, 2)` with `(−3, −2)`.

When explicitly comparing a vector with its reverse, use magenta and a dashed arrow for the reversed vector.

Do not introduce formal scalar multiplication.

---

### Step 7 — One vector, multiple points

**Purpose:** Discover that a free vector is independent of the starting position of its representative arrow.

Use the following three points and corresponding targets:

| Initial position | Target |
|---|---|
| `(−3, 1)` | `(−5, 4)` |
| `(0, 2)` | `(−2, 5)` |
| `(2, −3)` | `(0, 0)` |

Correct displacement:

`(−2, 3)`

Question:

“Find one vector that moves all three points to their targets.”

Reuse the same two-component numerical selector.

Do not introduce separate controls for each point.

One submitted vector controls all three points.

All three points must move simultaneously according to the same numerical displacement.

For incorrect submissions, animate all three actual resulting positions.

Keep the targets visible.

The learner must understand that changing the starting position does not change the components of a free vector.

---

### Step 8 — Conceptual discovery

## Two numbers. One vector.

**Current owner-approved presentation — implemented and frozen.**

Central concept: identical displacement components represent the same free vector,
independently of starting position.

Reuse exactly the three familiar representatives from Step 7:

| Initial position | Target | Displacement |
| --- | --- | --- |
| (−3,1) | (−5,4) | (−2,3) |
| (0,2) | (−2,5) | (−2,3) |
| (2,−3) | (0,0) | (−2,3) |

Use a short introduction, exactly one central Cartesian plane, one coherent automatic
animation moving all three points simultaneously, one equation and a short conclusion.
All equivalent arrows use the same blue. Preserve orange targets, point labels and
accurate equal-axis scaling. Keep the final geometry visible.

The single equation connects ordered-pair and column-vector notation:

\[
\vec v=(-2,3)=\begin{pmatrix}-2\\3\end{pmatrix}.
\]

Optional Replay repeats the same animation. Continue is explicit and completes
Explore; there is no assessment or Check button. Essential understanding remains
available in prose and a complete reduced-motion/static figure.

Do not add independent reversal, zero-vector, fractional-component or generalization
animations to this Explore step. Preserve their reusable mathematical implementations
for future Math development without publishing that workspace now.

<details>
<summary>Superseded original Step 8 outline — historical reference only</summary>

Use one central animated scientific visualization.

Connect all the mathematical ideas developed in Explore:

- Horizontal components.
- Vertical components.
- Positive components.
- Negative components.
- Zero components.
- Ordered pairs.
- Column vectors.
- Reversal.
- Equivalent vectors.
- The zero vector.
- Numerical generalization beyond grid counting.

Begin with familiar examples from the preceding challenges.

Use the three equivalent displacements from Step 7 to demonstrate identical vector components at different starting positions.

The main vector may be blue, with thin and faded slate representatives when explaining vector equality.

Use magenta and dashed styling when explicitly comparing a vector with its reverse.

Use teal and violet component guides and matching mathematical notation.

Briefly demonstrate the zero vector without an arbitrary directional arrow.

Show that vector components need not be integers.

For example, `(1.5, −0.5)` is a valid displacement vector.

Explain that larger numerical displacements can be described without drawing or counting every grid square.

Suggested explanation:

“Two real numbers describe a two-dimensional vector. Their signs describe the direction of change along each axis. Arrows with identical components represent the same free vector, regardless of where they start.”

Use concise text, meaningful animation and minimal optional interaction.

Do not turn this explanation into another assessment or complicated simulator.

The eighth step completes Explore.


</details>

---

# 11. Shared numerical interaction

The central refinement in Curriculum v2.2 is consistent interaction throughout the numerical challenges.

Steps 2, 3, 5, 6 and 7 should reuse one principal numerical input component.

Preserve:

- Familiar mathematical input slots.
- A clearly indicated active component.
- Signed numerical choices.
- Explicit zero values.
- Start over.
- Check.
- Constructive feedback.
- Retry.
- Continue.

An unanswered component must be visually and mathematically distinct from a component whose value is zero.

Fixed components must not be editable.

The notation progresses from ordered pairs to column vectors, without introducing an unrelated numerical interaction.

A compact selector from −3 to 3 has been proposed for these particular challenges because all required answers are within that range.

The production input range should be confirmed during engineering planning and design review.

Do not introduce a general mathematical keyboard or other input infrastructure unless justified and approved.

---

# 12. Proposed live displacement preview

The latest design refinement, inspired by the supplied Brilliant examples, adds immediate geometric previews.

When the learner selects numerical components:

- Preview the corresponding displacement arrow.
- Keep the initial points in their original positions.
- Keep all target positions visible.
- Update the preview when a component changes.
- Use the same preview behavior for one or multiple points.
- Do not prematurely evaluate correctness.

If only one unknown component has been entered, the interface must clearly indicate that the prediction is incomplete. Any partial geometric preview must not falsely imply that an unanswered component is a confirmed zero.

When Check is pressed:

1. Evaluate the submitted vector.
2. Animate the points according to that vector.
3. Display their actual resulting positions.
4. Present correct or incorrect feedback.
5. Offer an explanation through Why?
6. Allow Continue or a meaningful retry.

The animation must work for incorrect predictions as well as correct predictions.

Never automatically move incorrectly predicted points to their correct targets.

For Step 7, all three points move simultaneously with identical displacement.

The live-preview refinement should be confirmed in the final design review before production implementation.

---

# 13. Explore feedback

Preserve the original Lovable full-width bottom feedback area.

## Neutral state

- No correctness evaluation before Check.
- Primary Check button.
- Disabled Check while required components are unanswered.

## Correct state

- Soft green feedback background.
- Correct status.
- Why? explanation.
- Dark Continue button.

## Incorrect state

- Soft red feedback background.
- Constructive incorrect-answer message.
- Why? explanation.
- Actual mathematical consequence remains understandable.
- Meaningful retry opportunity.

Preserve selected numerical values when retrying, where appropriate.

Restore the initial mathematical positions when preparing a new attempt.

Do not punish incorrect predictions.

Do not introduce unapproved lives, streaks, rewards or other gamification systems.

The eight-step completion presentation must reflect the actual completed sequence.

---

# 14. Math — Continuous interactive textbook

Preserve the approved Math workspace as one continuous vertically scrolling mathematical textbook.

Math is not another game.

Do not recreate the six Explore challenges.

Preserve all six mathematical sections while using only two principal interactive visualization families.

## Learning continuity

The learner must recognize the same mathematical visualizations from Explore.

Reuse:

- Familiar examples.
- Familiar coordinates.
- Familiar arrows.
- Familiar colors.
- Familiar notation.
- The same mathematical visualization environment.

Introduce deeper mathematical knowledge progressively.

The learner should never feel that entering Math means starting an unfamiliar lesson again.

Use the teaching pattern:

**Observe → Interact → Understand → Formalize → Generalize.**

Reveal one meaningful mathematical property at a time.

Avoid displaying every variation, control, proof and definition simultaneously.

---

# 15. Math — Central visualization 1

## A vector describes a displacement.

Reuse and deepen Explore Step 4.

Begin with the familiar horizontal and vertical displacement examples.

Develop the visualization through guided mathematical variations:

1. Familiar direct movement.
2. Horizontal displacement `(3, 0)`.
3. Vertical displacement `(0, −2)`.
4. Combined displacement `(3, −2)`.
5. Initial and final positions.
6. Directed displacement arrows.
7. Coordinate differences.
8. Interactive endpoint manipulation.
9. Reversal.
10. Coincident endpoints.
11. Zero displacement.

Connect geometry with the general mathematical definition:

`AB = (xB − xA, yB − yA)`

Use proper directed-arrow notation in the mathematical interface.

Allow learners to manipulate mathematical endpoints and observe live coordinate calculations.

Use the approved extended mathematical palette.

Provide guided animations and contextually relevant controls.

Do not display all controls simultaneously.

---

# 16. Math — Central visualization 2

## Two numbers. One vector.

Reuse and deepen Explore Step 8.

Begin with the familiar displacement examples and the three simultaneous displacements from Step 7.

Progressively reveal:

- Horizontal and vertical components.
- Signed components.
- Ordered pairs.
- Column-vector notation.
- All combinations of component signs.
- Horizontal-only vectors.
- Vertical-only vectors.
- Zero components.
- Zero vectors.
- Reversal.
- Equivalent free vectors.
- Translation invariance.
- Fractional and general real-valued components.
- Higher-dimensional numerical representations.

Provide meaningful direct manipulation.

Allow learners to change a vector endpoint and observe the resulting components.

Allow learners to translate an equivalent vector while preserving its components.

Do not create a separate simulator for each mathematical property.

For higher dimensions, extend the numerical representation rather than pretending that ordinary two-dimensional geometry can represent every dimension faithfully.

Use violet, teal, magenta and slate consistently with the approved palette.

---

# 17. Math — Six approved mathematical sections

## Section 1 — Scalars and vectors

Introduce:

- Real scalars.
- Ordered coordinate vectors.
- Component order.
- Numerical representations.

Explain that displacement is one interpretation of vectors, not their universal meaning.

Connect this explanation to familiar numerical changes from Explore.

No separate interactive laboratory is necessary.

## Section 2 — Position and displacement

Distinguish positions from displacement vectors.

Use central visualization 1.

Introduce the general coordinate-difference definition.

Include horizontal, vertical and combined worked examples from Curriculum v2.2.

## Section 3 — Components and notation

Use central visualization 2.

Explain:

- Horizontal and vertical components.
- Positive and negative components.
- Zero components.
- Ordered-pair notation.
- Column-vector notation.
- General real-valued components.

Preserve mathematically valid previously approved worked examples where they support the revised curriculum.

Prioritize continuity with the new Explore examples.

## Section 4 — Equality of vectors

Define equality component by component.

Two coordinate vectors of the same dimension are equal if and only if all their corresponding components are equal.

Begin with the familiar three simultaneous displacements from Explore Step 7.

Use central visualization 2 to demonstrate equivalent vectors at different starting positions.

Prove translation invariance by shifting both endpoints horizontally by s and vertically by t:

`(xB + s) − (xA + s) = xB − xA`

`(yB + t) − (yA + t) = yB − yA`

The common coordinate shifts cancel.

Do not require prior understanding of general vector addition.

## Section 5 — Zero vector and reversal

Define the zero vector using coincident endpoints.

Explain that the zero vector has zero magnitude and no uniquely defined direction.

Derive reversal by interchanging initial and final coordinates.

Use the familiar Curriculum v2.2 example:

`(3, 2) → (−3, −2)`

Reuse the two central visualizations.

Do not create additional independent laboratories.

## Section 6 — Beyond two dimensions

Introduce:

- ℝ².
- ℝⁿ.
- Ordered n-tuples.
- Vector dimensionality.
- Indexed components.
- General real-valued coordinates.
- Limitations of ordinary geometric representations.

Generalize the numerical representation developed in the second visualization.

Establish the natural transition to Transformer.

---

# 18. Math — Presentation requirements

Preserve the original Lovable textbook philosophy.

Use:

- One continuous vertical page.
- Familiar mathematical visualizations.
- Essential explanations visible by default.
- Formal definitions.
- Mathematical notation.
- Worked examples.
- Derivations.
- Properties.
- Proofs.
- Generalizations.
- Expandable mathematical depth where appropriate.

Detailed reasoning can be progressively disclosed to reduce cognitive overload.

The learner must understand the main mathematical narrative without operating every control or completing every guided variation.

Do not create mandatory assessment progression in Math.

The guided mathematical variations are optional investigations.

Contextual links may return the learner to a relevant state of one of the two existing visualizations.

The previously approved complete Math textbook remains the structural reference. Its examples, conceptual animations and mathematical colors require alignment with Curriculum v2.2.

---

# 19. Transformer — Scientific workspace

Preserve the previously approved three-section Transformer design.

Use the same Lovable visual identity and continuous scientific page structure.

The learner finishes Math understanding vectors as ordered collections of real numbers.

Transformer begins with this familiar numerical representation and introduces a new interpretation: information representation in language models.

## Section 1 — From tokens to vectors

Introduce:

- Tokens.
- Token identifiers.
- Initial embedding vectors.
- Embedding lookup.

Use progressive visualization:

**Token → Token ID → Embedding vector**

Preserve the previously approved illustrative dataset:

| Token | Illustrative ID | Illustrative embedding |
|---|---|---|
| cat | 12 | `(0.8, −0.4, 0.2, 0.6, −0.3, 0)` |
| dog | 18 | `(−0.2, 0.7, −0.6, 0.1, 0, 0.4)` |
| tree | 25 | `(0.3, 0, 0.9, −0.5, 0.2, −0.7)` |

These identifiers and vectors are entirely synthetic educational examples.

They are not actual measurements from trained language models.

The token identifier identifies a vocabulary entry. It does not arithmetically determine the embedding values.

## Section 2 — Inside a representation

Reuse the same illustrative embeddings.

Allow the learner to:

- Select a token.
- Inspect its numerical representation.
- Select an individual component.
- Observe its index.
- Observe its numerical value and sign.
- Identify the corresponding coordinate in the vector.

Use signed component bars.

Update the mathematical colors:

- Violet: positive.
- Slate: negative.
- Neutral: zero.

Maintain synchronized token selection across the scientific sections.

Do not assign unsupported semantic meanings to individual embedding coordinates.

Explain that interpreting real model representations requires scientific evidence.

## Section 3 — From two dimensions to thousands

Progress from individual numerical components to heatmaps.

Preserve the approved illustrative dimensionalities:

- 6.
- 32.
- 128.
- 768.

At six dimensions, use exactly the same values as the preceding embedding and component inspector.

Larger examples use independently defined deterministic synthetic vectors.

Clearly explain that switching dimensions does not simulate a trained model expanding an existing embedding.

Heatmap requirements:

- Violet for positive values.
- Slate for negative values.
- Neutral for zero.
- Color intensity represents magnitude.
- Readable numerical legend.
- Individual coordinate inspection.
- Accessible numerical alternatives.
- Written signs and values where appropriate.

Explain the distinction between mathematical dimensionality and the two-dimensional visual arrangement of a heatmap.

Actual model dimensions depend on model architecture.

No real model inference or external model downloads are necessary for this introductory lesson.

---

# 20. Connection between workspaces

The three workspaces must form one coherent mathematical learning experience.

## Explore → Math

The learner recognizes the same two conceptual visualizations.

Math progressively reveals the coordinate calculations, formal definitions, properties, proofs and generalizations behind the familiar experiences.

## Math → Transformer

The learner recognizes the familiar ordered numerical representation.

Transformer demonstrates how this mathematical object can represent information in a language model.

Avoid unnecessary discontinuities in:

- Mathematical examples.
- Colors.
- Notation.
- Terminology.
- Visualization behavior.

**Discover in Explore. Understand in Math. Apply in Transformer.**

---

# 21. Curriculum boundaries

Do not introduce the following as additional lesson topics:

- General vector addition.
- General vector subtraction.
- Scalar multiplication.
- Linear combinations.
- Formal norm calculations.
- Path independence.
- Unit-vector normalization.
- Formal vector spaces.
- Dot products.
- Cosine similarity.
- Matrix multiplication.
- Attention mechanisms.
- Softmax.

These belong to later lessons.

Coordinate differences, reversal and translation-invariance reasoning remain appropriate within the introductory vector lesson.

The Lovable palette examples involving addition and subtraction establish visual conventions only. They do not authorize introducing those mathematical concepts into Lesson 01.

The next mathematical lesson is Vector Addition.

Do not initiate its development before completing and reviewing Lesson 01.

---

# 22. Reusable engineering principles

Department 04 should prioritize existing reusable functionality.

Potential reusable component responsibilities include:

- Cartesian coordinate visualization.
- Mathematical point rendering.
- Vector arrow rendering.
- Component guides.
- Numerical component selection.
- Point displacement animation.
- Multiple-point displacement.
- Mathematical notation.
- Feedback presentation.
- Conceptual visualization states.
- Interactive textbook disclosures.
- Signed component bars.
- Numerical heatmaps.

These are functional responsibilities, not authorization to introduce new architectural abstractions.

Inspect the repository before deciding whether existing components should be reused, extended or refactored.

Prefer simple, deterministic mathematical computation.

Avoid unnecessary dependencies and speculative engineering.

Do not directly copy prototype implementations without engineering review.

Preserve previously approved architecture and satisfactory existing functionality.

---

# 23. Engineering review and acceptance criteria

## Mathematical correctness

Verify:

- All approved challenge coordinates.
- All correct displacements.
- Negative components.
- Fixed zero components.
- Unanswered input states.
- Reversed displacements.
- Zero-vector behavior.
- Multiple simultaneous displacements.
- Actual incorrect prediction outcomes.
- Fractional mathematical components.
- Equal Cartesian scaling.
- Accurate mathematical notation.
- Translation invariance.
- Scientific data consistency.

## Explore

Verify:

- Exactly eight learning steps.
- Six challenges and two conceptual discoveries.
- One principal mathematical problem family.
- Consistent numerical interaction.
- Meaningful prediction previews if approved.
- Correct and incorrect displacement animations.
- Reliable retry and reset behavior.
- Accurate lesson completion.

## Math

Verify:

- All six mathematical sections.
- One continuous textbook.
- Two principal interactive visualization families.
- Progressive mathematical explanations.
- Familiar examples from Explore.
- Accurate calculations and proofs.
- No recreated Explore assessments.
- No unnecessary independent simulators.

## Transformer

Verify:

- Three connected scientific sections.
- Consistent synthetic embeddings.
- Correct token-identifier explanation.
- Synchronized token selection.
- Accurate signed bars and heatmaps.
- Violet-slate signed-value convention.
- Accessible component inspection.
- Explicit synthetic-data labeling.
- No unsupported scientific interpretations.

## Visual and accessibility verification

Verify:

- Lovable visual identity.
- Mathematical color consistency.
- Text and graphical contrast.
- Mathematical labels and signs.
- Responsive desktop and mobile layouts.
- iPad portrait and landscape layouts.
- Mouse and touchscreen interaction.
- Physical keyboard support.
- Focus management.
- Accessible numerical controls.
- Screen-reader behavior.
- Reduced-motion alternatives.
- Expanded feedback behavior.
- Animation interruption and lifecycle behavior.

Automated tests and a successful production build do not replace browser and physical-device verification.

The palette's reported contrast measurements have not been independently verified within Department 03.

Lovable's palette preview was reportedly reviewed on a laptop-size screen. Phone, iPad and dark-mode verification remain outstanding.

Dark-mode implementation is not authorized by this handover.

---

# 24. Repository and development coordination

GitHub remains the authoritative project source and version history.

Codex in VS Code is responsible for:

- Repository inspection.
- Implementation.
- Debugging.
- Automated testing.
- Technical verification.

Department 04 is responsible for engineering coordination and implementation planning.

Historical reports describe existing Lovable migration work and an older Explore progression.

The current repository and working tree must be inspected before making implementation decisions.

Do not assume historical inspection reports remain current.

Do not discard, overwrite or revert existing work without explicit approval.

Preserve previously approved checkpoints and satisfactory functionality.

Record important approved decisions in the existing shared project documentation without introducing unnecessary documentation overhead.

---

# 25. Approval status and remaining work

## Approved

- Project educational philosophy.
- Curriculum architecture.
- Curriculum v2.2.
- Eight educational principles.
- Eight-step Explore curriculum.
- Six-section Math curriculum.
- Two central Math visualization families.
- Three-section Transformer curriculum.
- Original Lovable visual identity.
- Complete six-color mathematical palette.
- Previously approved Transformer interaction design.

## Requires final design alignment or confirmation

- Immediate numerical displacement previews.
- Compact numerical selector range.
- Complete revised Explore visual behavior using the extended palette.
- Alignment of the complete Math textbook with Curriculum v2.2.
- Updated Transformer signed-value colors.

## Not yet verified

- Production implementation.
- Current repository state.
- Mathematical edge-case behavior.
- Browser rendering.
- Mobile and iPad interaction.
- Accessibility.
- Production tests.

Do not describe proposed or prototype functionality as completed production features.

---

# 26. Requested next action for Department 04

Adopt this consolidated handover as the current coordination reference.

Before implementation:

1. Inspect the current repository and working tree through Codex.
2. Compare the existing implementation with Curriculum v2.2.
3. Inspect existing Lovable design tokens and mathematical palette support.
4. Identify reusable mathematical and interface components.
5. Identify implementation gaps and unresolved design details.
6. Prepare a concise engineering plan.
7. Coordinate outstanding design confirmations with Department 03.
8. Present the implementation sequence for project-owner approval.

Do not unnecessarily redesign approved functionality.

Work on one task at a time.

This handover does not authorize implementation, architectural changes, new dependencies, repository modifications, commits, pushes or merges.

Preserve the professional development lifecycle:

**Plan → Design → Engineer → Build → Review → Test → Save.**

Complete Lesson 01 across Explore, Math and Transformer before developing subsequent lessons.

The completed lesson should establish the reusable educational, visual and engineering reference standard for Transformer Math Lab.

---

**Simple interface. Beautiful mathematics. Engaging interactions. Serious understanding.**

**Learn for fun.**
