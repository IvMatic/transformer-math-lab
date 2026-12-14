# Transformer Math Lab

# Chapter 01 — Vectors

## Complete Curriculum & Learning Design Specification

**Document version:** 1.0\
**Date:** December 14, 2026\
**Department:** 02 — Mathematics & Curriculum\
**Audience:** Software Architecture & Engineering / Codex\
**Tagline:** Learn for fun.

**Status:**

- Chapter structure: Approved.
- Lesson 01 curriculum: Approved, version 2.1.
- Lessons 02–10: Preliminary educational specifications.
- Implementation authorization: Separate approval required.

---

# 1. Project Vision

Transformer Math Lab is an original interactive educational and research platform for mathematics, Transformers, mechanistic interpretability, and efficient inference algorithms.

Our philosophy is:

**Simple interface. Beautiful mathematics. Engaging interactions. Serious understanding.**

The platform combines game-based mathematical discovery with university-level mathematical rigor and authentic applications in modern artificial intelligence.

---

# 2. Curriculum Architecture

The platform follows this hierarchy:

**Course → Chapter → Lesson → Learning Workspace**

For example:

- Course: Linear Algebra
- Chapter: Vectors
- Lesson: What Is a Vector?
- Workspaces: Explore, Math, Transformer

Every lesson focuses on one primary mathematical concept and contains three complementary learning workspaces.

## 2.1 Explore — Discover the intuition

Explore is a game-based mathematical learning experience.

The recommended learning sequence is:

1. A small group of interactive mathematical challenges.
2. A conceptual discovery supported by one central animated visualization.
3. New challenges that deepen the mathematical understanding.
4. A final conceptual discovery.
5. Lesson completion.

A typical introductory lesson may contain six challenges and two conceptual explanations.

However, the number of challenges must depend on educational purpose rather than follow a rigid template.

### Challenge interaction model

For numerical prediction challenges:

**Predict → Check → Animate → Understand**

Requirements:

- Learners submit mathematical predictions before animation begins.
- Correct predictions demonstrate their actual mathematical consequences.
- Incorrect predictions also demonstrate their actual mathematical consequences.
- Animations must not silently correct incorrect submissions.
- Feedback should explain mathematical mistakes.
- Learners can retry without punishment.

### Conceptual explanation philosophy

**One concept. One beautiful visualization. Clear mathematical understanding.**

Conceptual explanations must:

- Connect the preceding mathematical challenges.
- Use concise mathematical text.
- Prefer one coherent central visualization.
- Use meaningful, restrained animations.
- Require minimal or no interaction.
- Remain understandable without user interaction.
- Avoid unnecessary buttons, selectors and independent simulations.
- Avoid additional assessment questions.

Explore should eventually support XP, learning progression and completion rewards.

Gamification infrastructure requires separate product authorization.

## 2.2 Math — Understand the mathematics

Math is one continuous, vertically scrolling interactive mathematics textbook.

It extends the discoveries introduced in Explore.

Depending on the lesson, Math includes:

- Formal mathematical definitions.
- Mathematical notation.
- Algebraic and geometric interpretations.
- Worked examples.
- Mathematical properties.
- Derivations.
- Proofs.
- Generalizations.
- Meaningful scientific interactions.

### Visual continuity

Math should reuse the central conceptual visualizations introduced in Explore.

Extend these visualizations when additional mathematical interaction is educationally useful.

Do not recreate the Explore challenges inside Math.

Do not create a separate interactive visualization for every mathematical section unless there is a compelling educational reason.

The objective is:

**Mathematical depth without visual complexity.**

## 2.3 Transformer — Explore its application

Transformer connects the mathematical concept of the current lesson to authentic applications in:

- Transformer architectures.
- Language-model representations.
- Mechanistic interpretability.
- Numerical linear algebra.
- Efficient inference.
- Reproducible computational experiments.

Applications must remain focused on the mathematical concept of the lesson.

Do not force advanced AI concepts into introductory lessons.

Clearly distinguish:

- Illustrative educational examples.
- Actual model representations.
- Established mathematical results.
- Empirical observations.
- Scientific hypotheses.
- Causal interpretability evidence.

---

# 3. Core Educational and Engineering Principles

## P01 — One Lesson, One Core Concept

Every lesson focuses on one primary mathematical concept.

Avoid unnecessary cognitive overload.

## P02 — Discovery Before Definition

Learners experience mathematical relationships through interaction before encountering formal definitions.

## P03 — Visual Continuity

Visualizations introduced in Explore should be reused and mathematically deepened in Math and, where appropriate, Transformer.

## P04 — Authentic Applications

Transformer applications must demonstrate genuine mathematical relationships.

Avoid artificial connections.

## P05 — Reusable Components

Prefer reusable mathematical computations, visualization primitives and learning interactions.

Prioritize:

- Mathematical correctness.
- Deterministic computation.
- Accessibility.
- Responsive design.
- Maintainability.
- Clear separation between mathematical data and visual representation.

Do not introduce premature abstractions.

---

# 4. Chapter 01 — Vectors

## Chapter objective

Guide learners from elementary geometric vector intuition to the mathematical understanding of higher-dimensional numerical representations used in Transformer architectures.

## Approved lesson sequence

| Lesson | Title | Core mathematical concept |
|---|---|---|
| 01 | What Is a Vector? | Vector representation |
| 02 | Vector Addition | Combining vectors |
| 03 | Vector Subtraction | Differences between vectors |
| 04 | Scalar Multiplication | Scaling vectors |
| 05 | Linear Combinations | Combining scaled vectors |
| 06 | Vector Magnitude | Euclidean length |
| 07 | Vector Norms | Generalized vector size |
| 08 | Unit Vectors | Direction and normalization |
| 09 | Distance Between Vectors | Separation between vectors |
| 10 | Vectors in Higher Dimensions | Generalization to real coordinate spaces |

Each lesson builds upon the mathematical knowledge established in preceding lessons.

---

# 5. Lesson 01 — What Is a Vector?

**Status:** Approved curriculum v2.1.

**Development priority:** Current reference lesson.

## Core concept

A coordinate vector is a mathematical object represented by an ordered collection of numbers.

Displacement provides an intuitive geometric interpretation of a vector.

Vectors do not universally represent physical movement.

## Learning objectives

After completing the lesson, learners should understand:

- Position and displacement.
- Directed geometric change.
- Horizontal and vertical components.
- Positive, negative and zero components.
- Ordered pairs.
- Column vectors.
- Equality of coordinate vectors.
- The zero vector.
- Introduction to higher-dimensional representations.
- Vectors as numerical representations in language models.

## 5.1 Explore

Exactly eight learning steps:

Six challenges and two conceptual discoveries.

### Group A — Discovering vectors

#### Step 1 — Challenge: Movement

Educational purpose:

Experience changing position.

Learner question:

“Move the blue point to the destination.”

Initial position:

A = (1, 1)

Destination:

B = (5, 4)

Expected answer:

Reach the destination.

Mathematical discovery:

Movement changes position.

Connection:

How can we represent the change that occurred?

Preserve the simplicity of the existing Movement experience wherever appropriate.

#### Step 2 — Challenge: Identify the displacement

Educational purpose:

Recognize directed change.

Initial position:

A = (1, 1)

Final position:

B = (5, 4)

Learner question:

“Which arrow represents the change from A to B?”

Answer options:

- A → B
- B → A
- O → B

Correct answer:

A → B

Mathematical discovery:

A displacement arrow represents a directed change between positions.

The question refers to the arrow connecting the actual initial and final positions.

Do not imply that equivalent free vectors cannot be translated.

Connection:

What happens when the movement is reversed?

#### Step 3 — Challenge: Reverse the movement

Educational purpose:

Understand why direction matters.

Initial position:

B = (5, 4)

Final position:

A = (1, 1)

Learner question:

“Which arrow brings you from B back to A?”

Correct answer:

B → A

Mathematical discovery:

Reversing the endpoints reverses the displacement while preserving its length.

Do not require formal vector subtraction or numerical component calculations.

Connection:

Combine movement, position and direction into one conceptual explanation.

#### Step 4 — Conceptual discovery: A vector describes a displacement

Use one central animated Cartesian visualization containing the familiar points A and B.

The visualization connects:

- Movement.
- Initial position.
- Final position.
- Directed displacement.
- Arrow notation.
- Reversal.

Suggested animation sequence:

1. The point moves from A to B.
2. The initial position remains visible.
3. The displacement arrow appears.
4. Mathematical arrow notation appears.
5. Reversal demonstrates the opposite displacement.

The final visualization must remain understandable without interaction.

Suggested learner-facing text:

“A displacement vector describes the change from an initial position to a final position. The arrow shows the direction of the change, and its length shows how far apart the positions are. Reversing the movement reverses the arrow.”

Minimal optional interaction.

No assessment question.

Transition:

“How can we describe this arrow using numbers?”

### Group B — Describing vectors with numbers

#### Step 5 — Challenge: Horizontal and vertical components

Educational purpose:

Connect geometric displacement with numerical components.

Initial position:

A = (1, 1)

Final position:

B = (5, 4)

Learner question:

“How much must the point move horizontally and vertically?”

Correct answer:

- Horizontal change: +4
- Vertical change: +3

Mathematical discovery:

Two numerical components describe a two-dimensional displacement.

Connection:

What happens when movement goes left or down?

Preserve continuity with the example from Group A.

#### Step 6 — Challenge: Signed and zero components

Educational purpose:

Understand negative components and zero components.

Introduce the ordered-pair convention:

The first component represents horizontal change.

The second component represents vertical change.

Learner question:

“Which vectors describe movement to the left without moving up or down?”

Answer options:

- (−4, 0)
- (4, 0)
- (0, −4)
- (−2, 0)

Correct answers:

- (−4, 0)
- (−2, 0)

The distance moved is unrestricted.

Mathematical discovery:

Negative horizontal components describe movement left.

Negative vertical components describe movement down.

A zero component means no change along its corresponding axis.

The two correct vectors satisfy the same directional condition but are not equal.

Connection:

Apply signed components to predict a new destination.

#### Step 7 — Challenge: Predict the destination

Educational purpose:

Apply the same vector independently of its starting position.

Reference displacement:

v = (3, −2)

New starting position:

A = (−3, 3)

Learner question:

“Apply the same vector from the new starting position. Where will you arrive?”

Destination options:

- (0, 1)
- (3, −1)
- (−3, 1)
- (0, 3)

Correct destination:

(0, 1)

Mathematical discovery:

A free displacement vector describes the same change independently of the position of its representative arrow.

Introduce column-vector notation by connecting it with the familiar ordered pair.

After Check, demonstrate the displacement associated with the selected destination.

Do not silently correct incorrect destination predictions.

Connection:

Consolidate geometry, components, notation and vector equality.

#### Step 8 — Conceptual discovery: Two numbers. One vector.

Use one central animated scientific visualization.

Connect:

- Geometric displacement arrows.
- Horizontal component.
- Vertical component.
- Positive components.
- Negative components.
- Zero components.
- Ordered pairs.
- Column vectors.
- Equivalent vectors.

Suggested main example:

v = (3, −2)

Show two equivalent arrows with different starting positions.

Suggested animation sequence:

1. Reveal the displacement arrow.
2. Reveal horizontal and vertical component guides.
3. Reveal signed numerical values.
4. Connect these values to the ordered pair.
5. Connect the ordered pair to column-vector notation.
6. Translate or reveal an equivalent arrow.
7. Demonstrate that its components remain unchanged.

Include a brief zero-vector example.

Suggested learner-facing text:

“A vector in two dimensions has two components: horizontal change and vertical change. We can write these components as an ordered pair or a column vector. Arrows with the same components represent the same free vector, even when they start at different positions.”

Minimal optional interaction.

No assessment question.

This step completes Explore.

A ninth step is not required under the approved curriculum.

## 5.2 Math

One continuous, vertically scrolling mathematical learning page.

Exactly six approved mathematical sections, supported by the two central conceptual visualizations from Explore.

Do not recreate the six Explore challenges.

### Section 1 — Scalars and vectors

Introduce:

- Scalars in the real-valued mathematical setting.
- Coordinate vectors.
- Numerical quantities.
- Geometric interpretation.
- General numerical representation.

A scalar is a single real number in our introductory setting.

A coordinate vector in two dimensions is an ordered pair of real numbers.

Explain that displacement is one interpretation of vectors, not their universal meaning.

No separate interactive visualization is required.

### Section 2 — Position and displacement

Reuse central Explore visualization 1:

**A vector describes a displacement.**

Introduce:

- Points.
- Initial and final positions.
- Directed displacement.
- Position versus displacement.
- Cartesian coordinates.

Given:

A = (x_A, y_A)

B = (x_B, y_B)

Define the displacement:

AB = (x_B − x_A, y_B − y_A)

Here AB denotes the directed displacement from A to B.

Worked example:

A = (1, 1)

B = (5, 4)

AB = (5 − 1, 4 − 1)

AB = (4, 3)

Extend the visualization with endpoint coordinates and meaningful mathematical interaction where appropriate.

### Section 3 — Components and notation

Reuse central Explore visualization 2:

**Two numbers. One vector.**

Introduce:

- Horizontal and vertical components.
- Signed components.
- Zero components.
- Ordered-pair notation.
- Column-vector notation.
- Component order.
- Coordinate calculations.

Define:

Δx = x_B − x_A

Δy = y_B − y_A

The displacement vector is represented by (Δx, Δy), or equivalently by a column containing Δx and Δy.

Worked examples:

| Initial position | Final position | Displacement |
|---|---|---|
| (1, 1) | (5, 4) | (4, 3) |
| (3, 2) | (−1, 5) | (−4, 3) |
| (2, 4) | (2, 1) | (0, −3) |
| (−2, −1) | (1, 2) | (3, 3) |
| (3, 2) | (3, 2) | (0, 0) |

Extend the central visualization to support mathematical experimentation with components and endpoints.

### Section 4 — Equality of vectors

Two coordinate vectors of the same dimension are equal if and only if all corresponding components are equal.

For two-dimensional vectors:

u = v if and only if u₁ = v₁ and u₂ = v₂.

Develop the mathematical relationships established in central visualization 2.

Prove translation invariance.

Shift both endpoints horizontally by s and vertically by t.

The new horizontal component is:

(x_B + s) − (x_A + s) = x_B − x_A

The new vertical component is:

(y_B + t) − (y_A + t) = y_B − y_A

Therefore, translating both endpoints by the same amounts preserves the displacement vector.

Do not require prior understanding of general vector addition.

No separate interactive visualization is necessary.

### Section 5 — Zero vector and reversal

When the initial and final positions coincide, both displacement components are zero.

The zero vector in R² is:

0 = (0, 0)

It has zero Euclidean magnitude and no uniquely defined direction.

Reversing the endpoints reverses each displacement component.

If AB = (Δx, Δy), then BA = (−Δx, −Δy).

Worked example:

AB = (4, 3)

BA = (−4, −3)

Connect these properties with the preceding Explore discoveries.

Do not create separate interactive laboratories for zero vectors and reversal.

General vector operations will be introduced in subsequent lessons.

### Section 6 — Beyond two dimensions

Introduce:

- R² as the set of ordered pairs of real numbers.
- Rⁿ as the set of ordered n-tuples of real numbers.
- Indexed components.
- Vector dimensionality.
- Limitations of ordinary geometric visualization.

A coordinate vector in Rⁿ is represented as:

v = (v₁, v₂, ..., vₙ)

where every component is a real number.

Examples:

- (4, 3) belongs to R².
- (4, 3, −2) belongs to R³.
- (1, −2, 0, 4) belongs to R⁴.

Explain that vectors remain mathematically meaningful beyond two or three dimensions.

Reserve detailed higher-dimensional operations for Lesson 10.

### Math presentation requirements

Connect the six sections into one coherent narrative using:

- Formal definitions.
- Mathematical notation.
- Worked examples.
- Derivations.
- Mathematical properties.
- Proofs.
- Generalizations.

Reuse only the two principal Explore conceptual visualizations unless an additional visualization has a compelling educational justification.

Avoid excessive cards, independent simulators, repeated challenge screens and visual fragmentation.

## 5.3 Transformer

Core application:

**Vectors as numerical representations.**

Three connected scientific learning sections.

### Section 1 — From tokens to vectors

Introduce:

- Tokens.
- Token identifiers.
- Embedding vectors.

Demonstrate the relationship:

Token → Token ID → Embedding vector

Use a small illustrative numerical example.

For example:

Token: “cat”

Illustrative token ID: 42

Illustrative embedding:

(0.8, −0.3, 0.5, 0.1, −0.6, 0.4)

Clearly label both the identifier and numerical values as invented educational data.

Do not imply that these values were extracted from an actual language model.

Explain that an embedding table associates token identifiers with initial numerical representations.

### Section 2 — Inside a representation

Provide an interactive component inspector.

Use small illustrative vectors for several tokens.

Possible examples:

- cat: (0.8, −0.3, 0.5, 0.1, −0.6, 0.4)
- dog: (0.6, −0.1, 0.7, −0.4, 0.3, 0.2)
- tree: (−0.4, 0.6, 0.1, 0.8, −0.2, −0.5)

Represent components using a readable signed bar visualization.

Allow learners to:

- Select a token.
- Inspect its representation.
- Inspect individual components.
- Recognize positive, negative and zero values.

Explain that individual embedding coordinates do not necessarily correspond to independently interpretable semantic features.

Do not assign unsupported meanings to individual components.

Do not infer semantic similarity from these synthetic examples.

### Section 3 — From two dimensions to thousands

Connect familiar coordinate vectors to higher-dimensional representations.

Introduce component heatmaps as an alternative to geometric arrows.

Explain:

- Representation dimensionality.
- Component indexing.
- Numerical representation size.
- Limitations of geometric visualization.

Real language-model representation sizes depend on the architecture.

Illustrative examples may demonstrate vectors with 2, 4, 8 or 16 components.

Clearly distinguish representation dimensionality from visualization dimensionality.

Do not introduce attention, cosine similarity, matrix multiplication or other mathematical operations learners have not studied.

## 5.4 Lesson 01 curriculum boundaries

Defer:

- General vector addition.
- General vector subtraction.
- Scalar multiplication.
- Linear combinations.
- Formal magnitude calculations.
- Norms.
- Unit-vector normalization.
- Path independence.
- Travelled-distance comparisons.
- General vector spaces.
- Dot products.
- Cosine similarity.
- Attention.
- Matrix operations.

The introductory displacement calculation, reversal derivation and translation-invariance proof do not constitute complete lessons on vector operations.

---

# 6. Lesson 02 — Vector Addition

**Status:** Preliminary curriculum.

## Core concept

Combining vectors into a resultant vector.

## Prerequisites

- Vector components.
- Signed numbers.
- Vector equality.
- Zero vector.

## 6.1 Explore

Recommended structure: six challenges and two conceptual discoveries.

### Group A — Combining movements

#### Challenge 1 — Combine horizontal movements

Example:

u = (2, 0)

v = (3, 0)

Expected result:

(5, 0)

Discovery:

Successive movements combine.

#### Challenge 2 — Combine horizontal and vertical movements

Example:

u = (3, 0)

v = (0, 2)

Expected result:

(3, 2)

Discovery:

Two movements can produce one diagonal displacement.

#### Challenge 3 — Predict the resultant

Example:

u = (2, 1)

v = (1, 3)

Expected result:

(3, 4)

Discovery:

The final displacement depends on the combined component changes.

#### Conceptual discovery A — Two movements. One resultant.

Use one central visualization demonstrating the head-to-tail construction.

Connect successive movements with the resultant vector.

### Group B — Generalizing addition

#### Challenge 4 — Add signed components

Example:

u = (4, 1)

v = (−2, 3)

Expected result:

(2, 4)

#### Challenge 5 — Reverse the order

Example:

u = (2, 1)

v = (−1, 3)

Both u + v and v + u equal (1, 4).

Discovery:

Vector addition is commutative.

#### Challenge 6 — Combine opposite vectors

Example:

u = (3, −2)

v = (−3, 2)

Expected result:

(0, 0)

Discovery:

Opposite vectors cancel.

#### Conceptual discovery B — Different constructions. Same result.

Use one central animated visualization connecting:

- Head-to-tail construction.
- Component-wise addition.
- Parallelogram construction.
- Commutativity.
- Cancellation.

## 6.2 Math

Suggested mathematical content:

1. Formal definition of vector addition.
2. Component-wise addition.
3. Head-to-tail construction.
4. Parallelogram rule.
5. Mathematical properties.
6. Generalization to Rⁿ.

For coordinate vectors:

(u₁, u₂) + (v₁, v₂) = (u₁ + v₁, u₂ + v₂)

Develop:

- Commutativity.
- Associativity.
- Additive identity.
- Additive inverse.

Provide component-based proofs.

Reuse the central Explore visualizations.

## 6.3 Transformer

Primary application:

**Residual connections.**

Introduce the residual update:

y = x + F(x)

Example:

x = (0.4, −0.2, 0.7)

F(x) = (0.1, 0.3, −0.2)

y = (0.5, 0.1, 0.5)

Explain how an existing representation is combined with a computed update.

Use a simplified numerical visualization showing the input, update and result.

Clarify that the example represents a residual update, not an entire Transformer block.

The internal computation of F is outside this lesson's scope.

## Learning outcomes

Learners should be able to:

- Add vectors geometrically.
- Add vectors component by component.
- Interpret resultant vectors.
- Explain commutativity.
- Recognize additive cancellation.
- Understand the mathematical role of addition in residual connections.

---

# 7. Lesson 03 — Vector Subtraction

**Status:** Preliminary curriculum.

## Core concept

Understanding the difference between vectors.

## Prerequisites

- Vector representation.
- Vector addition.
- Opposite vectors.
- Zero vector.

## 7.1 Explore

### Group A — Finding the difference

#### Challenge 1 — Displacement between points

Example:

A = (1, 2)

B = (4, 5)

Expected displacement:

(3, 3)

#### Challenge 2 — Reach a target

Example:

Current position: (4, 1)

Target position: (2, 4)

Expected displacement:

(−2, 3)

#### Challenge 3 — Difference between vectors

Example:

u = (5, 3)

v = (2, 1)

Expected result:

u − v = (3, 2)

#### Conceptual discovery A — The vector between two endpoints

Use one central visualization showing two vectors with a common origin and the directed difference between their endpoints.

The arrow from the endpoint of v to the endpoint of u represents u − v.

### Group B — Subtraction and direction

#### Challenge 4 — Reverse the subtraction

Example:

u = (4, 2)

v = (1, 3)

u − v = (3, −1)

v − u = (−3, 1)

#### Challenge 5 — Subtract negative components

Example:

u = (2, −1)

v = (−3, 2)

Expected result:

(5, −3)

#### Challenge 6 — Subtract identical vectors

Example:

u = (3, 2)

u − u = (0, 0)

#### Conceptual discovery B — Subtracting is adding the opposite

Connect subtraction, vector reversal and addition of the opposite vector.

## 7.2 Math

Introduce:

- Formal vector subtraction.
- Component-wise subtraction.
- Geometric interpretation.
- Relationship with additive inverses.
- Order dependence.
- Zero difference.
- Generalization to Rⁿ.

Definitions:

u − v = u + (−v)

For coordinate vectors:

u − v = (u₁ − v₁, u₂ − v₂)

Explain why subtraction is not generally commutative.

Reuse the central Explore visualizations.

## 7.3 Transformer

Primary application:

**Differences between numerical representations.**

Compare illustrative hidden states before and after a transformation.

Example:

h_before = (0.2, 0.5, −0.1)

h_after = (0.6, 0.3, 0.4)

Difference:

Δh = (0.4, −0.2, 0.5)

Explain what changed numerically.

Do not imply that a representation difference automatically identifies a semantic feature or establishes causal importance.

## Learning outcomes

Learners should understand:

- Vector subtraction.
- Direction of the difference vector.
- Order dependence.
- Relationship to vector addition.
- Numerical representation differences.

---

# 8. Lesson 04 — Scalar Multiplication

**Status:** Preliminary curriculum.

## Core concept

Scaling a vector by a scalar.

## Prerequisites

- Vector components.
- Vector addition.
- Vector subtraction.
- Signed numbers.

## 8.1 Explore

### Group A — Changing vector size

#### Challenge 1 — Double a vector

v = (2, 1)

2v = (4, 2)

#### Challenge 2 — Reduce a vector

v = (4, 2)

0.5v = (2, 1)

#### Challenge 3 — Find the scaling coefficient

v = (2, 3)

Target = (6, 9)

Expected coefficient:

3

#### Conceptual discovery A — Same direction. Different size.

Use one central visualization showing how positive scalar multiplication changes vector length while preserving direction for nonzero vectors.

### Group B — Negative and zero scalars

#### Challenge 4 — Reverse a vector

v = (3, 2)

−v = (−3, −2)

#### Challenge 5 — Negative scaling

v = (2, −1)

−2v = (−4, 2)

#### Challenge 6 — Multiply by zero

v = (3, 2)

0v = (0, 0)

#### Conceptual discovery B — One scalar changes the vector

Connect:

- Positive scaling.
- Negative scaling.
- Direction reversal.
- Zero-vector formation.

## 8.2 Math

Introduce:

- Formal scalar multiplication.
- Positive, negative and zero coefficients.
- Geometric interpretation.
- Multiplicative identity.
- Compatibility of scalar multiplication.
- Distributive properties.
- Generalization to Rⁿ.

Definition:

c(u₁, u₂) = (cu₁, cu₂)

Properties:

- 1v = v
- 0v = 0
- a(bv) = (ab)v
- a(u + v) = au + av
- (a + b)v = av + bv

Develop mathematical reasoning using component-wise calculations.

Formal vector magnitude calculations remain reserved for Lesson 06.

## 8.3 Transformer

Primary application:

**Scaling numerical representations and activation updates.**

Use an illustrative scaled residual update:

y = x + αΔx

Example:

x = (1, 0)

Δx = (0.5, 1)

α = 0.5

Result:

y = (1.25, 0.5)

Explain how the scaling coefficient changes the contribution of the update.

Distinguish this illustrative experiment from operations used by specific real Transformer architectures.

## Learning outcomes

Learners should understand how scalars change:

- Vector components.
- Length.
- Direction.
- Contribution to a numerical representation.

---

# 9. Lesson 05 — Linear Combinations

**Status:** Preliminary curriculum.

## Core concept

Combining scaled vectors.

## Prerequisites

- Vector addition.
- Vector subtraction.
- Scalar multiplication.

## 9.1 Explore

### Group A — Combining directions

#### Challenge 1 — Construct a target

u = (1, 0)

v = (0, 1)

Target = (3, 2)

Expected coefficients:

a = 3

b = 2

#### Challenge 2 — Adjust coefficients

u = (2, 0)

v = (0, 3)

Target = (4, 3)

Expected coefficients:

a = 2

b = 1

#### Challenge 3 — Combine non-axis-aligned vectors

u = (1, 1)

v = (1, −1)

Target = (3, 1)

Expected coefficients:

a = 2

b = 1

#### Conceptual discovery A — Build a vector from other vectors

Use one central visualization connecting coefficients, scaled vectors and their resultant.

### Group B — Reachability

#### Challenge 4 — Construct a target using negative coefficients

u = (1, 0)

v = (0, 1)

Target = (−2, 3)

Expected coefficients:

a = −2

b = 3

#### Challenge 5 — Explore parallel vectors

u = (1, 1)

v = (2, 2)

Investigate whether the target (2, 0) can be constructed.

Expected answer:

No.

#### Challenge 6 — Compare reachable positions

Compare the possible linear combinations of parallel and nonparallel vectors.

Discovery:

Different vector collections generate different sets of reachable vectors.

#### Conceptual discovery B — Which vectors can we construct?

Use one central visualization connecting linear combinations with geometric reachability.

Introduce intuition for span without formal vector-space theory.

## 9.2 Math

Introduce:

- Formal definition of a linear combination.
- Coefficients.
- Scaled component vectors.
- Resultant vectors.
- Algebraic interpretation.
- Geometric interpretation.
- Multiple-vector combinations.
- Introductory intuition for span.
- Generalization to Rⁿ.

General form:

a₁v₁ + a₂v₂ + ... + aₖvₖ

Formal span, basis and linear independence are reserved for the Vector Spaces chapter.

## 9.3 Transformer

Primary application:

**Weighted combinations of value vectors.**

Use an illustrative weighted aggregation:

y = a₁v₁ + a₂v₂ + ... + aₖvₖ

Example:

v₁ = (2, 0)

v₂ = (0, 4)

a₁ = 0.75

a₂ = 0.25

Expected result:

y = (1.5, 1)

Explain that standard softmax attention uses nonnegative weights that sum to one.

Such a weighted combination is a special case of a linear combination.

Do not teach how attention scores or attention weights are computed.

The complete attention mechanism belongs to later mathematical lessons.

## Learning outcomes

Learners should be able to:

- Construct linear combinations.
- Interpret coefficients.
- Predict resultant vectors.
- Develop intuition for reachable vector sets.
- Recognize weighted numerical aggregation.

---

# 10. Lesson 06 — Vector Magnitude

**Status:** Preliminary curriculum.

## Core concept

Measuring the Euclidean length of a vector.

## Prerequisites

- Vector components.
- Scalar multiplication.
- Basic Pythagorean theorem.

## 10.1 Explore

### Group A — Measuring length

#### Challenge 1 — Horizontal magnitude

v = (−4, 0)

Expected magnitude:

4

#### Challenge 2 — Vertical magnitude

v = (0, 3)

Expected magnitude:

3

#### Challenge 3 — Compare lengths

Compare:

u = (2, 0)

v = (−5, 0)

Expected answer:

v has greater magnitude.

#### Conceptual discovery A — Magnitude measures length

Connect geometric vector length with nonnegative numerical measurement.

Magnitude is independent of the position of the representative arrow.

### Group B — Diagonal vectors

#### Challenge 4 — Find diagonal length

v = (3, 4)

Expected magnitude:

5

#### Challenge 5 — Compare equal magnitudes

u = (3, 4)

v = (−4, 3)

Both magnitudes equal 5.

#### Challenge 6 — Predict magnitude after scaling

v = (3, 4)

Scaled vector:

−2v = (−6, −8)

Expected magnitude:

10

#### Conceptual discovery B — From components to length

Use one central visualization connecting the vector, horizontal and vertical components, right triangle and Pythagorean theorem.

## 10.2 Math

Define Euclidean magnitude:

||v||₂ = √(v₁² + v₂²)

Develop:

- Pythagorean derivation.
- Non-negativity.
- Zero-vector magnitude.
- Independence from arrow placement.
- Relationship with scalar multiplication.
- Equal-magnitude vectors.
- Higher-dimensional Euclidean length.

Scaling property:

||cv||₂ = |c| ||v||₂

Generalization:

||v||₂ = √(v₁² + v₂² + ... + vₙ²)

Explain that Euclidean magnitude is one particular vector norm.

General norm theory follows in Lesson 07.

## 10.3 Transformer

Primary application:

**Activation magnitude.**

Illustrative representation:

h = (3, 4, 0)

Euclidean magnitude:

5

Compare representations with different component values and magnitudes.

Investigate how scaling changes activation magnitude.

Explain that a large activation-vector magnitude does not automatically imply semantic importance or causal relevance.

## Learning outcomes

Learners should understand:

- Euclidean vector length.
- Magnitude calculations.
- Relationship between components and length.
- Scaling of magnitude.
- Activation magnitude as a descriptive measurement.

---

# 11. Lesson 07 — Vector Norms

**Status:** Preliminary curriculum.

## Core concept

Different mathematically valid measurements of vector size.

## Prerequisites

- Vector magnitude.
- Absolute values.
- Vector addition.
- Scalar multiplication.

## 11.1 Explore

### Group A — Different measurements

Use the familiar vector:

v = (3, 4)

#### Challenge 1 — Total absolute component size

Expected result:

|3| + |4| = 7

#### Challenge 2 — Direct Euclidean length

Expected result:

√(3² + 4²) = 5

#### Challenge 3 — Largest absolute component

Expected result:

max(3, 4) = 4

#### Conceptual discovery A — One vector. Different measurements.

Connect L1, L2 and L∞ measurements using one central geometric visualization.

### Group B — Comparing norm geometries

#### Challenge 4 — Compare L1 and L2 norms

Example:

v = (−2, 2)

L1 norm = 4

L2 norm = √8

#### Challenge 5 — Investigate L∞

Example:

v = (−3, 2)

L∞ norm = 3

#### Challenge 6 — Compare equal-norm vectors

Example:

u = (3, 0)

v = (1, 2)

Both have L1 norm 3.

Their L2 norms are different.

#### Conceptual discovery B — Different norms. Different geometries.

Use one central visualization comparing the L1, L2 and L∞ unit balls.

- L1: Diamond.
- L2: Circle.
- L∞: Square.

## 11.2 Math

Introduce the formal definition of a norm.

Required properties:

1. Non-negativity.
2. Definiteness.
3. Absolute homogeneity.
4. Triangle inequality.

Define:

L1 norm:

||v||₁ = Σ |vᵢ|

L2 norm:

||v||₂ = √(Σ vᵢ²)

L∞ norm:

||v||∞ = max |vᵢ|

General p-norm:

||v||ₚ = (Σ |vᵢ|ᵖ)^(1/p), for p ≥ 1.

Introduce:

- Unit balls.
- Norm-dependent geometry.
- Examples of norm properties.
- Appropriate mathematical derivations.
- Generalization to higher dimensions.

Full proofs of general p-norm inequalities may be deferred until learners have sufficient prerequisites.

## 11.3 Transformer

Primary application:

**Measuring representation and activation-update size.**

Compare different norms of the same illustrative activation vector.

Example:

h = (3, −4, 0)

- L1 norm = 7.
- L2 norm = 5.
- L∞ norm = 4.

Explain why different measurement rules capture different numerical properties.

Potential applications:

- Activation-size analysis.
- Update-size analysis.
- Quantifying numerical differences.
- Approximation-error measurement.

Norms are descriptive mathematical measurements, not automatic evidence of causal importance.

## Learning outcomes

Learners should understand:

- The mathematical meaning of a norm.
- L1, L2 and L∞ norms.
- Norm properties.
- Different norm geometries.
- Norms as numerical analysis tools.

---

# 12. Lesson 08 — Unit Vectors

**Status:** Preliminary curriculum.

## Core concept

Representing direction independently of Euclidean magnitude.

## Prerequisites

- Scalar multiplication.
- Vector magnitude.
- Vector norms.

## 12.1 Explore

### Group A — Preserving direction

#### Challenge 1 — Shorten a vector to unit length

v = (3, 4)

Expected unit vector:

(3/5, 4/5)

#### Challenge 2 — Extend a short vector to unit length

v = (0.3, 0.4)

Expected unit vector:

(0.6, 0.8)

#### Challenge 3 — Compare normalized vectors

u = (3, 4)

v = (6, 8)

Both have the same normalized direction:

(0.6, 0.8)

#### Conceptual discovery A — Same direction. Unit length.

Use one central visualization demonstrating Euclidean normalization and the unit circle.

### Group B — Normalization

#### Challenge 4 — Normalize in another quadrant

v = (−3, 4)

Expected result:

(−0.6, 0.8)

#### Challenge 5 — Compare opposite directions

u = (3, 4)

v = (−3, −4)

Expected normalized vectors:

(0.6, 0.8)

(−0.6, −0.8)

#### Challenge 6 — Investigate the zero vector

v = (0, 0)

Expected answer:

Normalization by Euclidean magnitude is undefined.

#### Conceptual discovery B — Separate direction from magnitude

Connect:

- Original vector.
- Vector magnitude.
- Unit vector.
- Direction.
- Zero-vector restriction.

## 12.2 Math

Define a Euclidean unit vector as a vector whose Euclidean norm equals one.

Normalization formula for nonzero vectors:

v̂ = v / ||v||₂

Prove:

||v̂||₂ = 1

Develop:

- Direction preservation.
- Magnitude-direction decomposition.
- Standard coordinate unit vectors.
- Unit-circle geometry.
- Zero-vector restriction.
- Generalization to Rⁿ.

Explain that unit length is defined relative to a chosen norm.

This lesson focuses on Euclidean normalization.

## 12.3 Transformer

Primary application:

**Normalized numerical representations.**

Use small illustrative activation vectors.

Show how Euclidean normalization changes vector length while preserving direction.

Motivate future representation-direction comparisons.

Clearly explain that Euclidean vector normalization is not identical to:

- LayerNorm.
- RMSNorm.

These operations require their own dedicated mathematical treatment.

Do not introduce cosine similarity calculations before the relevant lesson.

## Learning outcomes

Learners should understand:

- Unit vectors.
- Euclidean normalization.
- Direction-magnitude decomposition.
- Standard coordinate directions.
- Undefined normalization of the zero vector.

---

# 13. Lesson 09 — Distance Between Vectors

**Status:** Preliminary curriculum.

## Core concept

Measuring separation between vector representations.

## Prerequisites

- Vector subtraction.
- Vector magnitude.
- Vector norms.

## 13.1 Explore

### Group A — Geometric distance

#### Challenge 1 — Distance between endpoints

u = (1, 2)

v = (4, 6)

Expected Euclidean distance:

5

#### Challenge 2 — Find the closest vector

Reference:

r = (0, 0)

Candidates:

- (3, 4)
- (2, 1)
- (−4, 0)

Expected answer:

(2, 1)

#### Challenge 3 — Compare several distances

Reference:

r = (1, 1)

Candidates:

- (4, 1)
- (1, 3)
- (4, 5)

Expected Euclidean distances:

3, 2 and 5.

#### Conceptual discovery A — Distance is the size of a difference

Use one central visualization connecting vector subtraction and Euclidean magnitude.

### Group B — Alternative distance measurements

#### Challenge 4 — Compare Euclidean and Manhattan distance

u = (0, 0)

v = (3, 4)

Euclidean distance = 5

Manhattan distance = 7

#### Challenge 5 — Find the closest vector under different metrics

Reference:

r = (0, 0)

Candidates:

u = (4, 0)

v = (3, 2)

Under Euclidean distance:

v is closer.

Under Manhattan distance:

u is closer.

#### Challenge 6 — Compare identical vectors

u = (3, 2)

v = (3, 2)

Expected distance:

0

#### Conceptual discovery B — Different distances. Different neighborhoods.

Use one central visualization showing how norm-induced distance changes geometric neighborhoods and nearest-vector comparisons.

## 13.2 Math

Define norm-induced distance:

d(u, v) = ||u − v||

Introduce:

- Euclidean distance.
- Manhattan distance.
- Chebyshev distance where appropriate.
- Norm-induced metrics.
- Geometric interpretation.
- Nearest-vector comparisons.
- Generalization to Rⁿ.

Metric properties:

- Non-negativity.
- Identity of indiscernibles.
- Symmetry.
- Triangle inequality.

Connect these properties to the norm properties established in Lesson 07.

## 13.3 Transformer

Primary application:

**Distance-based comparison of representations.**

Possible educational experiments:

- Compare token embeddings.
- Compare hidden-state vectors.
- Measure numerical changes between layers.
- Introduce nearest-neighbor search.

Begin with synthetic vectors and explicitly label the data.

Do not imply that geometric proximity necessarily establishes semantic equivalence or causal relationships.

## Learning outcomes

Learners should understand:

- Distance as the norm of a difference.
- Euclidean and alternative distances.
- Metric-dependent nearest neighbors.
- Representation-distance analysis.

---

# 14. Lesson 10 — Vectors in Higher Dimensions

**Status:** Preliminary curriculum.

## Core concept

Generalizing familiar vector operations beyond two-dimensional geometry.

## Prerequisites

All previous lessons in Chapter 01.

## 14.1 Explore

### Group A — Beyond the Cartesian plane

#### Challenge 1 — Interpret three components

v = (2, −1, 3)

Identify each component and the dimension.

Expected dimension:

3

#### Challenge 2 — Add four-dimensional vectors

u = (1, 2, 0, −1)

v = (3, −2, 4, 2)

Expected result:

(4, 0, 4, 1)

#### Challenge 3 — Inspect a larger vector

v = (2, −1, 0, 4, −3, 1)

Identify:

- Dimension.
- Selected components.
- Positive, negative and zero values.

#### Conceptual discovery A — Vectors beyond ordinary geometry

Use one coherent illustration connecting column vectors, component indexing, bar representations and component heatmaps.

Explain that the mathematical vector does not depend on a particular visualization.

### Group B — Generalizing familiar operations

#### Challenge 4 — Add higher-dimensional vectors

u = (1, 2, 3)

v = (−1, 0, 2)

Expected result:

(0, 2, 5)

#### Challenge 5 — Scale a higher-dimensional vector

v = (1, −2, 3, 0)

c = −2

Expected result:

(−2, 4, −6, 0)

#### Challenge 6 — Calculate a higher-dimensional distance

u = (1, 2, 3)

v = (1, 5, 7)

Expected Euclidean distance:

5

#### Conceptual discovery B — More dimensions. Same mathematics.

Connect familiar vector operations with arbitrary finite-dimensional coordinate vectors.

Use one central scientific visualization demonstrating the same operations on vectors with different numbers of components.

## 14.2 Math

Introduce:

- Formal real coordinate spaces Rⁿ.
- Ordered n-tuples.
- Component indexing.
- Vector dimensionality.
- Vector equality.
- Generalized addition.
- Generalized subtraction.
- Scalar multiplication.
- Linear combinations.
- Norms.
- Normalization.
- Distance.

Develop these as generalizations of mathematical rules already discovered.

Explain dimension compatibility.

Addition, subtraction and ordinary coordinate-vector distance require vectors of matching dimensions.

Do not silently truncate or pad incompatible vectors.

Formal abstract vector spaces, basis and linear independence belong to the Vector Spaces chapter.

## 14.3 Transformer

Primary application:

**High-dimensional language-model representations.**

Possible scientific learning experiences:

- Inspect embedding vectors.
- Inspect hidden-state vectors.
- Explore indexed components.
- Visualize representations using component heatmaps.
- Compare numerical representation updates.
- Calculate familiar vector norms and distances.
- Understand representation dimensionality.

Introduce dimensionality reduction only as motivation for future lessons.

Do not teach unintroduced algorithms.

If actual model data is introduced, document the model, representation source and relevant experimental context.

Clearly distinguish raw model data from projected or otherwise transformed representations.

## Learning outcomes

Learners should understand:

- Higher-dimensional coordinate vectors.
- Dimension-independent vector operations.
- Dimension compatibility.
- Representation inspection.
- The distinction between mathematical dimension and visualization dimension.

---

# 15. Chapter-Level Mathematical Progression

The chapter follows this cumulative sequence:

Vector representation

→ Vector addition

→ Vector subtraction

→ Scalar multiplication

→ Linear combinations

→ Euclidean magnitude

→ General vector norms

→ Unit-vector normalization

→ Distance between vectors

→ Higher-dimensional representations

Each lesson should reuse familiar mathematical language and visual conventions while introducing one new primary mathematical concept.

Avoid unnecessary repetition.

---

# 16. Chapter-Level Transformer Progression

| Lesson | Mathematical concept | Transformer application |
|---|---|---|
| 01 | Vector representation | Token embeddings |
| 02 | Vector addition | Residual updates |
| 03 | Vector subtraction | Hidden-state differences |
| 04 | Scalar multiplication | Scaled activation updates |
| 05 | Linear combinations | Weighted combinations of value vectors |
| 06 | Magnitude | Activation magnitude |
| 07 | Norms | Measuring representation and update size |
| 08 | Unit vectors | Euclidean representation normalization |
| 09 | Distance | Representation comparison |
| 10 | Higher dimensions | High-dimensional representation inspection |

These applications establish authentic mathematical connections.

They do not authorize premature instruction on the complete Transformer architecture.

---

# 17. Reusable Mathematical Capabilities

The following capabilities describe the long-term curriculum requirements.

They are not prescribed source files, classes, APIs or mandatory new abstractions.

## Mathematical computation

Progressively support:

- Coordinate-vector representation.
- Vector equality.
- Vector addition.
- Vector subtraction.
- Scalar multiplication.
- Linear combinations.
- Euclidean magnitude.
- L1 norms.
- L2 norms.
- L∞ norms.
- General p-norms.
- Vector normalization.
- Pairwise distance.
- Higher-dimensional vector operations.

Mathematical computation should be deterministic and independently testable.

## Scientific visualization

Progressively support:

- Cartesian planes.
- Equal mathematical axis scaling.
- Coordinate conversion.
- Points.
- Vector arrows.
- Multiple-vector rendering.
- Component guides.
- Vector translation.
- Resultant vectors.
- Head-to-tail construction.
- Parallelogram construction.
- Right triangles.
- Circles.
- Unit balls.
- Distance indicators.
- Signed component bars.
- Component heatmaps.
- Mathematical notation.

Prefer reusable visualization primitives and composition.

Do not create a separate visualization engine for every lesson.

## Learning interactions

Progressively support:

- Point dragging.
- Endpoint dragging.
- Touch interaction.
- Keyboard interaction.
- Numerical answer selection.
- Mathematical answer selection.
- Scalar controls.
- Coefficient controls.
- Target-based challenges.
- Answer validation.
- Deterministic animations.
- Constructive feedback.
- Retry behavior.
- Reset behavior.
- Conceptual explanations.
- Lesson progression.

Preserve previously approved interaction behavior.

## Learning presentation

Maintain consistent presentation patterns for:

- Explore challenge screens.
- Conceptual discovery screens.
- Math learning pages.
- Transformer scientific learning pages.
- Mathematical expressions.
- Interactive scientific figures.
- Progress indicators.
- Lesson completion.

These are long-term capabilities.

Do not implement them all in advance.

---

# 18. Mathematical Visualization Standards

Every mathematical visualization must preserve:

- Conventional Cartesian orientation.
- Equal mathematical scaling of coordinate axes.
- Accurate vector endpoints.
- Accurate arrow direction.
- Correct component signs.
- Clear distinction between positions and displacement vectors.
- Stable and readable mathematical labels.
- Accurate representation of equivalent free vectors.
- Explicit zero-vector handling.

Component guides must not be misleadingly presented as actual travelled paths.

A zero vector must not receive an arbitrary directional arrow.

Higher-dimensional data must not be confused with its low-dimensional visualization.

Signed bar charts and heatmaps must clearly represent positive, negative and zero values.

Color must not be the only mechanism communicating mathematical information.

---

# 19. Future Game-Based Learning

Explore should eventually support:

- Experience points.
- Lesson completion rewards.
- Learning progression.
- Meaningful achievements.
- Potential mastery indicators.

Educational requirements:

- No punishment for incorrect answers.
- No punishment for retries.
- No incentives that discourage mathematical exploration.
- No assumption that XP measures mathematical mastery.
- No unnecessary competition or time pressure.

Exact reward values, persistence, progression rules and system architecture remain subject to separate product decisions.

Do not implement gamification without explicit authorization.

---

# 20. Educational Acceptance Criteria

## Explore

- Every challenge has a distinct educational purpose.
- Challenges develop mathematical intuition progressively.
- Conceptual explanations connect the preceding challenges.
- Central visualizations communicate multiple connected mathematical relationships.
- Numerical predictions reveal their actual consequences after Check.
- Incorrect predictions receive constructive feedback.
- Mathematical examples and expected answers are correct.
- Learning interactions remain accessible and responsive.

## Math

- One coherent, vertically scrolling mathematical learning page.
- Mathematical content extends Explore rather than repeating its challenges.
- Central Explore visualizations are reused and deepened.
- Definitions, notation, examples, properties and proofs are mathematically correct.
- Additional visualizations require an educational justification.
- Visual complexity is minimized.

## Transformer

- Applications remain focused on the mathematical concept.
- Illustrative and actual model data are clearly distinguished.
- Numerical representations are presented accurately.
- Scientific limitations are communicated.
- Descriptive observations are not presented as causal evidence.
- Unstudied mathematical operations are not introduced prematurely.

## Overall lesson

- The three workspaces form one connected curriculum.
- Mathematical continuity is preserved.
- The lesson remains accessible to its intended learner level.
- Visualizations are mathematically correct.
- Unnecessary repetition and cognitive overload are avoided.

---

# 21. Verification Requirements

Each implemented lesson should receive appropriate verification covering:

- Mathematical correctness.
- Positive, negative and zero components.
- Boundary cases.
- Degenerate cases.
- Deterministic answer validation.
- Animation behavior.
- Feedback behavior.
- Pointer interaction.
- Touch interaction.
- Keyboard accessibility.
- Responsive layout.
- Workspace-state preservation.
- Regression testing.
- Production build verification.

Explicitly handle mathematically undefined or incompatible operations.

Examples:

- Normalization of the zero vector.
- Addition of mismatched dimensions.
- Subtraction of mismatched dimensions.
- Distance between incompatible coordinate vectors.

Higher-dimensional computation should be tested independently of two-dimensional presentation.

---

# 22. Immediate Development Priority

Complete Lesson 01 — What Is a Vector? across all three learning workspaces.

The first completed lesson establishes the reference standard for:

- Curriculum quality.
- Mathematical correctness.
- Scientific visualizations.
- Learning interactions.
- Explore–Math continuity.
- Authentic Transformer applications.
- Accessibility.
- Responsive behavior.
- Software quality.

Only after completing and validating Lesson 01 should detailed development of Lesson 02 begin.

Lessons 02–10 provide long-term context.

They must not be treated as an immediate implementation backlog.

---

# 23. Engineering Boundaries

Follow incremental, evidence-driven development.

1. Complete the current approved task.
2. Identify genuinely reusable capabilities.
3. Review existing components.
4. Extend them only when required.
5. Verify mathematical and interaction behavior.
6. Preserve compatibility with previously completed lessons.

Avoid:

- Premature abstraction.
- Speculative infrastructure.
- Unnecessary dependencies.
- Large-scale unrelated refactoring.
- Excessive documentation.
- Implementation of unapproved curriculum.
- Recreating existing functionality unnecessarily.

Preserve previously approved architecture and visual identity decisions.

The curriculum establishes educational requirements, not a prescribed software architecture.

---

# 24. Instructions for Codex

Treat this document as curriculum reference material.

The revised Lesson 01 curriculum v2.1 supersedes earlier conflicting educational specifications.

The remaining nine lessons are preliminary educational specifications and long-term architectural context.

Do not automatically:

- Begin implementation.
- Modify existing source files.
- Modify existing documentation.
- Create new abstractions.
- Introduce dependencies.
- Change architecture.
- Change approved visual designs.
- Implement XP infrastructure.
- Implement Lessons 02–10.
- Commit changes.
- Push changes.
- Merge branches.

Do not infer that a curriculum requirement has already been implemented.

Distinguish:

- Approved educational requirements.
- Preliminary curriculum proposals.
- Verified repository findings.
- Existing implemented functionality.
- Proposed engineering changes.
- Verified test results.

If repository inspection is requested, perform a focused read-only inspection.

Report discrepancies between the current implementation and the approved curriculum.

Do not silently resolve conflicting specifications.

Request explicit authorization before implementation or repository modification.

---

# 25. Development Lifecycle

Preserve the established professional development workflow:

**Plan → Design → Engineer → Build → Review → Test → Save**

Work on one task at a time.

Maintain a realistic workload for a solo developer and researcher.

## Department responsibilities

- Department 00 — Project Discussion & Coordination.
- Department 01 — Product & Project Management.
- Department 02 — Mathematics & Curriculum.
- Department 03 — UX/UI & Learning Experience.
- Department 04 — Software Architecture & Engineering.
- Department 05 — AI & Interpretability Research.

ChatGPT supports planning, mathematical development, design, research and review.

Codex supports repository inspection, implementation, debugging and testing.

GitHub remains the authoritative source of project code and version history.

---

# Transformer Math Lab

**Simple interface. Beautiful mathematics. Engaging interactions. Serious understanding.**

**Learn for fun.**
