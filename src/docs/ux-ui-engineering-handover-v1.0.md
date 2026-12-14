# Transformer Math Lab
## Lesson 01 — What Is a Vector?
### Consolidated UX/UI & Engineering Handover v1.0

**Date:** December 14, 2026\
**From:** 03 — UX/UI & Learning Experience\
**To:** 04 — Software Architecture & Engineering\
**Status:** Approved educational and visual design; ready for engineering planning.

---

## 1. Authoritative references

The project owner has approved the complete educational and visual design of Lesson 01 across all three learning workspaces.

Use the following authoritative references:

1. Lesson 01 — Approved Curriculum & UX/UI Handover v2.1.
2. Lovable visual design, revision `56279b4885ca392578db5875b97988efc2115a1e`.
3. Codex — Visual Design System Specification v1.0.
4. Department 03 — Approved Explore, Math and Transformer interactive prototypes.

Lovable preview:

https://lovable.dev/preview/odi6JKlfPMQHasS2E9WXI1ckUPWll8Js

Curriculum v2.1 determines educational content. Lovable determines visual identity. The approved Department 03 prototypes establish the intended learning interactions and presentation.

The prototypes are design references, not production source code.

Where historical Lovable educational content conflicts with Curriculum v2.1, the approved curriculum takes precedence.

---

## 2. Educational philosophy

Each lesson focuses on one principal mathematical concept through three connected perspectives:

- **Explore — Discover the intuition.**
- **Math — Understand the mathematics.**
- **Transformer — Explore its application.**

These are not three independent courses.

The transition between workspaces must feel natural. Learners should recognize familiar mathematical objects, visualizations, coordinates and notation as their understanding develops.

Avoid overwhelming learners with unfamiliar visualizations, excessive controls, unnecessary terminology or too much mathematical information at once.

Preserve:

- Discovery before definition.
- Visual continuity.
- Progressive mathematical disclosure.
- Meaningful direct manipulation.
- Mathematical rigor.
- Authentic scientific applications.
- Reusable mathematical visualizations.

---

## 3. Approved visual identity

Preserve the Lovable design system. Do not return to earlier standalone design systems or application layouts.

### 3.1 Color palette

The original OKLCH declarations are authoritative.

| Role | OKLCH |
|---|---|
| Background | `oklch(0.985 0.002 247)` |
| Foreground | `oklch(0.18 0.02 260)` |
| Primary action | `oklch(0.18 0.02 260)` |
| Card/control | `oklch(0.965 0.005 250)` |
| Muted surface | `oklch(0.955 0.006 250)` |
| Muted text | `oklch(0.45 0.02 257)` |
| Hover surface | `oklch(0.94 0.008 250)` |
| Learner blue | `oklch(0.55 0.21 262)` |
| Target orange | `oklch(0.55 0.19 55)` |
| Success | `oklch(0.62 0.15 152)` |
| Destructive | `oklch(0.52 0.21 15)` |
| Correct feedback | `oklch(0.95 0.05 152)` |
| Incorrect feedback | `oklch(0.95 0.04 15)` |
| Border/grid | `oklch(0.91 0.008 255)` |

Reuse established application tokens. Do not introduce redundant palette definitions.

### 3.2 Typography

- Main font: Inter.
- Numerical font: JetBrains Mono.
- Retain the existing accessible mathematical typesetting infrastructure.
- Main body: nominal 16px.
- Explore question: 18px/28px, weight 500.
- Explore hint: 14px/20px.
- Math and Transformer section headings: 24px/32px, weight 600.
- Primary actions: 16px/24px, weight 500.

### 3.3 Layout

| Element | Approved reference |
|---|---|
| Platform content maximum | 768px |
| Explore content maximum | 640px |
| Experiment column maximum | 460px |
| Standard mathematical plane maximum | 360px |
| Math content maximum | 640px |
| Transformer content maximum | 720px |
| Primary action minimum height | 48px |
| Standard control radius | 4px |
| Progress indicator thickness | 4px |
| Main responsive breakpoint | 640px |

Preserve the original platform navigation, workspace presentation, spacious layout, feedback areas and conceptual explanation presentation.

Retain existing accessibility improvements, including larger interaction targets, keyboard support, adaptive labels and responsive bottom clearance.

Do not sacrifice mathematical correctness or accessibility merely to reproduce an exact prototype dimension.

---

## 4. Mathematical visualization foundation

Preserve the existing reusable Cartesian visualization infrastructure.

Standard Cartesian configuration:

- Domain: −6 to 6 on both axes.
- SVG viewBox: `0 0 456 456`.
- SVG origin: `(228, 228)`.
- Scale: 34 SVG units per mathematical unit.
- Positive x direction: right.
- Positive y direction: up.
- Equal mathematical scaling on both axes.
- Grid interval: one mathematical unit.
- Numeric labels: primarily even integers.
- Thin grid lines.
- Clearly distinguish axes from grid lines.
- Stable and readable mathematical labels.

Coordinate transformation:

`svgX = 228 + 34 × x`

`svgY = 228 − 34 × y`

The simple Movement activity may retain its existing grid-free presentation.

Mathematical requirements:

- Arrow tips must correspond to the correct mathematical endpoints.
- Equivalent vectors must have identical corresponding components.
- Zero vectors must not receive arbitrary directional arrows.
- Component guides represent coordinate differences, not actual traveled paths.
- Mathematical geometry must remain correct during interaction and animation.
- Prevent clipping, ambiguous hit targets and unreadable overlapping labels.
- Preserve reduced-motion alternatives.
- Provide accessible alternatives to pointer-only interactions.

Use the existing deterministic mathematical calculations wherever appropriate.

---

## 5. Explore — Approved learning experience

Explore contains exactly eight learning steps:

- Six challenges.
- Two conceptual discoveries.

Preserve the Lovable player layout:

Close / Explore / progression area\
Thin blue progress indicator\
Left-aligned question\
Short muted hint\
Centered mathematical visualization\
Relevant answer controls\
Start over\
Full-width bottom feedback and action area

Do not implement new XP or reward infrastructure.

### Step 1 — Movement

**Purpose:** Experience changing position.

Question:

“Move the blue point to the destination.”

Initial position: `(1, 1)`\
Destination: `(5, 4)`

Interaction:

- Drag the blue point.
- Preserve keyboard and directional-control alternatives.
- Complete when the point reaches the destination.
- Keep the interaction simple.

Preserve satisfactory existing Movement functionality wherever appropriate.

### Step 2 — Identify the displacement

**Purpose:** Recognize directed change.

A = `(1, 1)`\
B = `(5, 4)`

Question:

“Which arrow represents the change from A to B?”

Options:

- A → B
- B → A
- O → B

Correct answer: A → B.

Use compact arrow-selection tiles consistent with the accepted Lovable-style prototype.

Show the actual selected displacement after Check.

The question refers to the arrow connecting the specified endpoints. Do not imply that equivalent free vectors cannot be translated.

### Step 3 — Reverse the movement

**Purpose:** Understand why direction matters.

Initial position: B = `(5, 4)`\
Final position: A = `(1, 1)`

Question:

“Which arrow brings you from B back to A?”

Correct answer: B → A.

Use plausible alternative arrows and the same interaction pattern as Step 2.

Demonstrate the submitted displacement after Check.

Reversing the endpoints reverses the direction while preserving length. Formal coordinate subtraction is not required here.

### Step 4 — Conceptual discovery

**A vector describes a displacement.**

Use one central animated Cartesian illustration containing the familiar points A and B.

The conceptual animation connects:

1. Movement from A to B.
2. Initial and final positions.
3. The directed displacement arrow.
4. Mathematical arrow notation.
5. Reversal of the displacement.

Suggested explanation:

“A displacement vector describes the change from an initial position to a final position. The arrow shows the direction of the change, and its length shows how far apart the positions are. Reversing the movement reverses the arrow.”

No assessment, numerical answer controls or Check button.

Use Continue.

This visualization becomes the foundation of the first central Math visualization.

### Step 5 — Horizontal and vertical components

**Purpose:** Connect geometric displacement with numerical components.

A = `(1, 1)`\
B = `(5, 4)`

Question:

“How much must the point move horizontally and vertically?”

Correct answer:

- Horizontal: 4.
- Vertical: 3.

Reuse the Lovable numerical selector and stacked component slots, clearly identifying their meaning.

Preserve the distinction between an unanswered component and a zero component.

Interaction sequence:

Predict → Check → Animate → Understand.

For both correct and incorrect submissions:

- Demonstrate the actual submitted coordinate changes.
- Display the resulting position.
- Compare it with the destination.
- Preserve the submitted values for meaningful correction.
- Never silently replace an incorrect prediction with the correct answer.

Any selectable prediction extending beyond the standard coordinate domain must remain mathematically visible or otherwise explicitly represented without silently clipping its result.

### Step 6 — Signed and zero components

**Purpose:** Understand signs and zero.

Question:

“Which vectors describe movement to the left without moving up or down?”

Clarify that the distance moved is unrestricted.

Options:

- `(−4, 0)`
- `(4, 0)`
- `(0, −4)`
- `(−2, 0)`

Correct answers: `(−4, 0)` and `(−2, 0)`.

Introduce the ordered-pair convention before requiring its interpretation.

Use direct multi-selection of the mathematical arrows where practical.

Provide equivalent accessible selection controls.

Both correct vectors satisfy the directional condition, but they are not equal because their horizontal components differ.

### Step 7 — Predict the destination

**Purpose:** Apply a vector from a different starting position.

Reference vector: `(3, −2)`\
Starting position: `(−3, 3)`

Destination options:

- `(0, 1)`
- `(3, −1)`
- `(−3, 1)`
- `(0, 3)`

Correct destination: `(0, 1)`.

Use direct selection of destination points on the Cartesian plane.

Connect the familiar ordered pair to column-vector notation.

After Check, animate the displacement associated with the selected destination, including incorrect predictions.

Clearly distinguish the required reference vector from the learner's submitted displacement.

### Step 8 — Conceptual discovery

**Two numbers. One vector.**

Use one central animated scientific visualization.

Main example: `(3, −2)`.

The animation connects:

1. Geometric displacement.
2. Horizontal and vertical component guides.
3. Positive, negative and zero components.
4. Ordered-pair notation.
5. Column-vector notation.
6. Equivalent translated arrows.
7. A brief zero-vector example.

Suggested explanation:

“A vector in two dimensions has two components: horizontal change and vertical change. We can write these components as an ordered pair or a column vector. Arrows with the same components represent the same free vector, even when they start at different positions.”

No assessment.

This visualization becomes the foundation of the second central Math visualization.

The eighth step completes Explore. A ninth learning step is not required.

### Explore feedback

Preserve the Lovable full-width bottom feedback area.

Correct:

- Soft green background.
- Correct status.
- Why? disclosure.
- Dark Continue button.

Incorrect:

- Soft red background.
- Constructive incorrect status.
- Why? disclosure.
- Meaningful retry opportunity.

Animate the mathematical consequence before presenting the final evaluation where appropriate.

Do not punish incorrect predictions or introduce unapproved progression mechanics.

### Explore completion

Reuse the Lovable completion presentation.

The completed sequence contains eight learning steps.

Do not present unearned XP, unimplemented persistent progression or inaccurate completion claims.

The next mathematical lesson is Vector Addition, but its implementation is outside this handover.

---

## 6. Math — Approved interactive textbook

Math is one continuous, vertically scrolling university-level mathematical learning page.

It must not become another game-based learning experience.

Preserve all six approved sections while using only two principal interactive visualization families.

### 6.1 Essential learning continuity

The learner must recognize both central visualizations from Explore.

Reuse:

- The same initial mathematical examples.
- Familiar coordinates.
- The same mathematical colors.
- The same Cartesian presentation.
- Familiar arrows and component guides.
- Existing notation.

Begin with what the learner already understands. Gradually reveal deeper mathematical relationships.

Use the following teaching pattern:

**Observe → Interact → Understand → Formalize → Generalize.**

Do not display every mathematical variation and control simultaneously.

Use progressive animated explanations, direct manipulation and small contextual navigation controls.

These variations are optional mathematical investigations, not assessed challenges or required progression steps.

### 6.2 Central visualization 1

**A vector describes a displacement.**

Extend Explore conceptual discovery 1.

Start with A = `(1, 1)` and B = `(5, 4)`.

Guided mathematical variations:

1. Familiar movement.
2. Reveal the directed displacement arrow.
3. Reveal initial and final coordinates.
4. Reveal horizontal and vertical coordinate differences.
5. Investigate changing endpoints with live calculations.
6. Reverse the displacement.
7. Bring the endpoints together and investigate zero displacement.

The figure should progressively connect geometry with:

`AB = (xB − xA, yB − yA)`

Use proper directed-arrow notation in the interface.

The familiar calculation gives `(4, 3)`.

Reversal gives `(−4, −3)`.

Coincident endpoints give `(0, 0)`.

Allow direct endpoint manipulation and accessible equivalent controls where useful.

### 6.3 Central visualization 2

**Two numbers. One vector.**

Extend Explore conceptual discovery 2.

Begin with the familiar vector `(3, −2)`.

Progressively reveal:

- Horizontal and vertical components.
- Component guides.
- Ordered-pair notation.
- Column-vector notation.
- Live component values.
- Positive and negative component combinations.
- Horizontal-only vectors.
- Vertical-only vectors.
- The zero vector.
- Equivalent translated arrows.
- Translation invariance.
- Numerical generalization beyond two dimensions.

Include representative sign variations:

| Case | Example |
|---|---|
| Positive horizontal and vertical | `(3, 2)` |
| Negative horizontal, positive vertical | `(−3, 2)` |
| Negative horizontal and vertical | `(−3, −2)` |
| Positive horizontal, negative vertical | `(3, −2)` |
| Horizontal only | `(−3, 0)` |
| Vertical only | `(0, 3)` |
| Zero vector | `(0, 0)` |

Allow learners to manipulate a vector endpoint and observe its changing components.

Allow learners to translate an equivalent vector while preserving its components.

Do not present higher-dimensional coordinates as additional directions on an ordinary Cartesian plane.

Transition the numerical representation into a higher-dimensional column or component sequence.

### 6.4 Six mathematical sections

#### Section 1 — Scalars and vectors

Introduce real scalars and coordinate vectors.

Connect the explanation to familiar numbers from Explore.

Explain that displacement is one interpretation of vectors, not their universal meaning.

Introduce general numerical representations.

No separate interactive laboratory is necessary.

#### Section 2 — Position and displacement

Use central visualization 1.

Distinguish points from displacement vectors.

Define the displacement using coordinate differences.

Include the familiar calculation:

A = `(1, 1)`\
B = `(5, 4)`\
Displacement = `(5 − 1, 4 − 1) = (4, 3)`

#### Section 3 — Components and notation

Use central visualization 2.

Explain component order, signs, zero components, ordered pairs and column vectors.

Preserve the five approved worked examples:

- `(1, 1)` → `(5, 4)` gives `(4, 3)`.
- `(3, 2)` → `(−1, 5)` gives `(−4, 3)`.
- `(2, 4)` → `(2, 1)` gives `(0, −3)`.
- `(−2, −1)` → `(1, 2)` gives `(3, 3)`.
- `(3, 2)` → `(3, 2)` gives `(0, 0)`.

Connect these examples to the existing visualization rather than creating new simulators.

#### Section 4 — Equality of vectors

Define equality component by component.

Two coordinate vectors of the same dimension are equal if and only if all corresponding components are equal.

Reuse the second central visualization to demonstrate equivalent vectors at different positions.

Prove translation invariance by shifting both endpoints horizontally by s and vertically by t:

`(xB + s) − (xA + s) = xB − xA`

`(yB + t) − (yA + t) = yB − yA`

The common coordinate shifts cancel.

Do not require prior understanding of general vector addition.

#### Section 5 — Zero vector and reversal

Reuse the two central visualizations.

Define the zero vector through coincident endpoints.

Explain that the zero vector has zero magnitude and no uniquely defined direction.

Derive reversal by interchanging the coordinate differences.

For the familiar displacement `(4, 3)`, the reversed displacement is `(−4, −3)`.

Do not introduce a separate laboratory.

#### Section 6 — Beyond two dimensions

Introduce:

- ℝ².
- ℝⁿ.
- Ordered n-tuples.
- Vector dimensionality.
- Indexed components.
- Limitations of ordinary geometric arrow representations.

Extend the numerical representation from the second conceptual visualization.

Establish the transition into Transformer.

### 6.5 Mathematical presentation

Preserve the original Lovable continuous study layout and expandable depth disclosures.

Use:

- Essential explanations visible by default.
- Formal definitions.
- Mathematical notation.
- Worked examples.
- Properties.
- Derivations.
- Proofs.
- Generalizations.

Detailed reasoning and additional examples may use expandable disclosures to manage cognitive load.

The learner must be able to understand the main mathematical narrative without operating every control or completing every guided variation.

Do not fragment the page into excessive cards or independent experiments.

Contextual links may return learners to a relevant state of one of the two existing visualizations.

---

## 7. Transformer — Approved scientific workspace

Transformer is one continuous scientific learning page containing three connected sections.

Adapt Lovable's existing scientific visual language to this continuous structure rather than retaining its historical separate-experiment curriculum.

### 7.1 Learning continuity

Begin with the numerical representation established in Math.

A vector remains an ordered collection of real numbers. Its interpretation changes from geometric displacement to numerical information representation.

### 7.2 Section 1 — From tokens to vectors

Introduce:

- Tokens.
- Token identifiers.
- Initial embedding vectors.
- Embedding lookup.

Use a progressive visual explanation:

**Token → Token ID → Embedding vector**

Allow the learner to select a token and reveal its identifier and embedding.

Approved illustrative dataset:

| Token | Illustrative ID | Illustrative embedding |
|---|---|---|
| cat | 12 | `(0.8, −0.4, 0.2, 0.6, −0.3, 0)` |
| dog | 18 | `(−0.2, 0.7, −0.6, 0.1, 0, 0.4)` |
| tree | 25 | `(0.3, 0, 0.9, −0.5, 0.2, −0.7)` |

These identifiers and vectors are entirely synthetic educational data.

Clearly label them as illustrative.

Explain that the identifier selects a vocabulary entry. It is not an embedding coordinate and does not arithmetically determine the embedding values.

### 7.3 Section 2 — Inside a representation

Reuse the same illustrative six-dimensional vectors.

Represent signed components with a bar chart.

- Positive values extend above zero.
- Negative values extend below zero.
- Zero values have an explicit neutral representation.
- Use blue, orange and neutral colors consistently.
- Include numeric values and indexed component labels.

Allow learners to:

- Select a token.
- Select an individual component.
- Inspect its index and numerical value.
- Observe its sign.
- Identify the same coordinate in the numerical vector.

Maintain synchronized token selection across the scientific sections.

Do not assign unsupported semantic meanings to individual embedding coordinates.

Explain that interpreting real model representations requires scientific evidence.

### 7.4 Section 3 — From two dimensions to thousands

Transition from individual numerical components to a component heatmap.

Use illustrative dimensionalities:

- 6.
- 32.
- 128.
- 768.

At six dimensions, preserve the exact same values from the preceding embedding and bar-chart example.

For larger dimensions, use independently defined, deterministic synthetic vectors.

Clearly explain that switching dimensions does not simulate a trained model expanding an existing embedding.

Heatmap requirements:

- Blue: positive.
- Orange: negative.
- Neutral: zero.
- Color intensity represents numerical magnitude within the illustrative range.
- Include a readable numerical legend.
- Allow individual coordinate inspection.
- Provide accessible numerical alternatives to color-only information.
- Ensure large heatmaps remain usable on touchscreens and with keyboards.

Distinguish mathematical representation dimensionality from the two-dimensional arrangement of the heatmap.

Explain that actual model dimensions depend on model architecture.

### 7.5 Scientific presentation

Preserve Lovable's minimal scientific layout, typography, controls and expandable explanation components.

Use a visible illustrative-data label.

Keep scientific details concise and progressively available.

Do not turn Transformer into another quiz.

No real model inference, external model downloads or new research infrastructure are required for this introductory lesson.

---

## 8. Curriculum boundaries

Do not introduce:

- General vector addition and subtraction.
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

The introductory displacement calculations, reversal derivation and translation-invariance proof do not constitute full lessons on vector operations.

Do not reproduce historical Lovable experiments involving mathematical concepts outside the approved lesson scope.

---

## 9. Engineering coordination

Department 04 is responsible for inspecting the existing repository, identifying reusable components and preparing a practical engineering plan.

Preserve:

- Approved architecture.
- Existing satisfactory functionality.
- Deterministic mathematical computation.
- Existing accessibility improvements.
- Responsive behavior.
- Existing testing infrastructure.
- Maintainability.

The Codex inspection reported an existing Lovable migration branch containing modified and untracked application files.

The current working tree must be inspected before any implementation decision. Do not assume the previous report still describes the exact current state.

Do not discard, overwrite or revert existing work without explicit approval.

The historical Explore progression must be reconciled with the approved eight-step curriculum.

The previous sixteen-step lesson design is superseded.

Do not directly copy standalone prototype code into the application without engineering review.

Prefer reuse and incremental adaptation over unnecessary rewrites.

The implementation plan should be realistic for a solo developer.

---

## 10. Review and acceptance criteria

### Explore

- Exactly eight approved learning steps.
- Six challenges and two conceptual discoveries.
- Correct mathematical answer evaluation.
- Actual submitted consequences animated after Check.
- Correct and incorrect numerical predictions handled accurately.
- Appropriate direct mathematical selection.
- Reliable retry and reset behavior.
- Accurate completion state.

### Math

- All six approved mathematical sections.
- One continuous textbook layout.
- Two principal interactive visualization families reused from Explore.
- Guided mathematical variations.
- Natural transition from familiar intuition to rigorous mathematics.
- Correct definitions, examples, notation and proofs.
- No recreated Explore assessments.
- No unnecessary independent simulators.

### Transformer

- Three connected scientific sections.
- Consistent numerical examples.
- Correct distinction between identifiers and embeddings.
- Accessible component inspection.
- Accurate signed bar charts and heatmaps.
- Explicit synthetic-data labeling.
- No unsupported semantic interpretations.
- No mathematical operations outside the approved curriculum.

### Overall

- Lovable visual identity preserved.
- Mathematical correctness.
- Desktop, tablet and mobile responsiveness.
- Mouse, touchscreen and keyboard interaction.
- Reduced-motion support.
- Accessible feedback and mathematical representations.
- No unapproved progression infrastructure.
- No regressions in existing functionality.

Automated tests and a successful production build are necessary but do not replace browser and physical-device verification.

---

## 11. Production verification outstanding

The approved prototypes establish the intended learning experience. They are not verified production implementations.

Outstanding engineering and QA considerations include:

- Exact Lovable rendered proportions.
- Font loading and fallback behavior.
- Mathematical notation accessibility.
- Overlapping endpoint interaction.
- Incorrect predictions outside the standard coordinate domain.
- Animation interruption and lifecycle behavior.
- Pointer and keyboard focus management.
- Mobile and iPad interaction.
- Short landscape viewports.
- Expanded feedback scrolling.
- Heatmap contrast and coordinate accessibility.
- Screen-reader behavior.

Resolve these through engineering review and testing without unnecessarily redesigning the approved learning experience.

---

## 12. Authorization and next task

The project owner has approved the educational and visual designs of Explore, Math and Transformer.

Department 03 has completed the design handover.

Department 04 should now:

1. Adopt the consolidated handover.
2. Inspect the current repository and existing migration work.
3. Identify reusable functionality and actual implementation gaps.
4. Prepare a concise engineering plan.
5. Present the proposed implementation sequence for project-owner approval.

Do not initiate implementation, introduce dependencies, authorize architectural changes, commit, push or merge without explicit project-owner approval.

Work on one task at a time.

Preserve the development lifecycle:

**Plan → Design → Engineer → Build → Review → Test → Save.**

The completed lesson should establish the reusable educational, visual and engineering reference standard for Transformer Math Lab.

---

**Simple interface. Beautiful mathematics. Engaging interactions. Serious understanding.**

**Learn for fun.**
