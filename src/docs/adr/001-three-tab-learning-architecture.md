# ADR 001: Adopt three lesson tabs

Date: 2026-11-29
Status: accepted; implementation pending.
Starting checkpoint: `c7a567e`, branch `feature/visual-learning-architecture`.

## Context

The implemented lesson shell separates Discover, Math Theory, Practice and Transformer.
The earlier authoring policy emphasized lightweight discovery, separate intensive
practice and formal reasoning in theory. The vector lesson now has five Discover
phases, reusable mathematical visualizations and preserved educational sources.

The approved direction combines active learning into a continuous experience while
retaining comprehensive mathematical and Transformer references. Discovery and
independent practice are complementary activity patterns, rather than mandatory
separate destinations for every concept.

## Decision

Adopt **Interactive Experience / Visual Mathematical Reference / Visual Transformer
Reference** as the target lesson tabs. Their responsibilities and shared principles are
defined in [Learning architecture](../learning-architecture.md).

Interactive Experience combines guided exploration and independent problem-solving with
varied activities, optional hints and feedback. No universal activity sequence is imposed.
Visual Mathematical Reference retains full university-level definitions, derivations,
proofs and generalizations with extensive visual support. Visual Transformer Reference
connects the mathematics to computation and interpretability, distinguishing teaching
examples from measured evidence. Animation is a fundamental educational mechanism
across the architecture, subject to accessibility and reduced-motion requirements.

## Consequences and preservation

- Discovery and practice can form a coherent progression without switching tabs.
  Each concept still needs deliberate activity design; three tabs alone do not provide it.
- Formal mathematical depth and scientific applications remain distinct reference
  responsibilities, using shared computations, primitives and validated interactions.
- The earlier four-tab decision remains documented in the Learning Experience Design
  System. Its useful educational roles, reusable components, exercises and deferred
  content are retained; no source is deleted or automatically reassigned.
- Migration must preserve mathematical correctness, state behavior, independent access,
  responsive navigation and keyboard accessibility. Navigation and tests still describe
  the implemented four-tab shell until a separately authorized change updates them.
- Future AI-assisted composition follows the same visual and mathematical standards.
  This decision adds no backend, AI integration, experiment language or new dependency.

## Implementation status

Documentation only. The application at this decision still renders four tabs. No
navigation, component, lesson-content, mathematical-function or test changes are included.
Detailed activity sequencing and migration mechanics remain future scoped work.
