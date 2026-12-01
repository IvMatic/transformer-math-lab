import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";

const lessonPath = resolve("src/content/lessons/linear-algebra/vectors.mdx");
const lesson = readFileSync(lessonPath, "utf8");
const shell = readFileSync("src/components/learning/LessonNavigation.astro", "utf8");

describe("Published three-tab content composition", () => {
  it("retains the five investigations and canonical section slots", () => {
    for (const phase of ["position-displacement", "vector-components", "vector-magnitude", "vector-direction", "higher-dimensions"]) {
      expect(lesson).toContain(`slot="interactive-${phase}"`);
    }
    expect(lesson.match(/id: "/g)).toHaveLength(5);
    for (const slot of ["interactive-activities", "visual-mathematical-reference", "visual-transformer-reference"]) expect(lesson).toContain(`slot="${slot}"`);
    expect(lesson).not.toContain('slot="practice"');
  });
  it("reuses authored sources once in their destinations without copying content", () => {
    const activities = lesson.split('slot="interactive-activities"')[1].split('</section>')[0];
    const reference = lesson.split('slot="visual-mathematical-reference"')[1].split('</div>')[0];
    for (const name of ["TranslationChallenge", "DerivationAndGeometryChallenges", "ScalingCheck", "LessonCheckpoint"]) expect(activities).toContain(`<${name} />`);
    const theory = ["VectorDefinitions", "VectorMagnitudeTheory", "EqualMagnitudeTheory", "HigherDimensionalVectors"];
    let previous = -1;
    for (const name of theory) {
      const index = reference.indexOf(`<${name} />`); expect(index).toBeGreaterThan(previous); previous = index;
      expect(lesson.match(new RegExp(`<${name} />`, "g"))).toHaveLength(1);
    }
    expect(lesson.split('slot="visual-transformer-reference"')[1]).toContain('<TransformerConnection />');
    for (const path of lesson.matchAll(/from "([^"]+\.mdx)"/g)) expect(existsSync(resolve(dirname(lessonPath), path[1]))).toBe(true);
  });
  it("keeps deferred sources non-routed and preserves legacy slot fallback markup", () => {
    for (const name of ["DisplacementPrediction", "DisplacementReasoning"]) {
      expect(existsSync(`src/components/lessons/vectors/deferred/${name}.mdx`)).toBe(true);
      expect(lesson).not.toContain(`import ${name}`);
    }
    expect(shell).toContain('<slot name={`interactive-${phase.id}`}><slot name={`discover-${phase.id}`} /></slot>');
    expect(shell).toContain('<slot name="practice" />');
    expect(shell).not.toContain('hidden={'); // No-JS panel/phase fallback is fully visible.
    expect(shell).toContain('role="tablist" aria-label="Lesson sections" hidden');
    expect(shell).toContain('role="tabpanel"');
  });
  it("preserves the topic return destination and route-based lesson layout", () => {
    expect(readFileSync("src/layouts/LessonLayout.astro", "utf8")).toContain('href={parentTopic?.href ?? "/"}');
    expect(readFileSync("src/lib/curriculum.ts", "utf8")).toContain('/learn/linear-algebra/topics/vectors/');
  });

  it("composes the existing construction before prediction and component experimentation in Phase 2", () => {
    const phase = readFileSync("src/components/lessons/vectors/content/VectorComponentsInvestigation.mdx", "utf8");
    expect(lesson).toContain('<VectorComponentsInvestigation />');
    expect(phase).toContain('import VectorConstruction from "../../../animations/VectorConstruction";');
    expect(phase.match(/<VectorConstruction client:load \/>/g)).toHaveLength(1);
    const explanation = phase.indexOf("Watch three units right followed by two units up.");
    const animation = phase.indexOf("<VectorConstruction client:load />");
    const prediction = phase.indexOf('id="components-predict"');
    const laboratory = phase.indexOf('<VectorLaboratory mode="components" showBasis client:load />');
    expect(explanation).toBeGreaterThan(0);
    expect(animation).toBeGreaterThan(explanation);
    expect(prediction).toBeGreaterThan(animation);
    expect(laboratory).toBeGreaterThan(prediction);
    expect(phase).toContain("The laboratory starts with the same vector, (3, 2).");
  });

  it("retains Phase 2 basis mathematics, signed/zero investigations and reflection", () => {
    const phase = readFileSync("src/components/lessons/vectors/content/VectorComponentsInvestigation.mdx", "utf8");
    expect(phase).toContain("Keep the standard orthonormal Cartesian basis fixed.");
    expect(phase).toContain("Set (x, y) = (3, 0).");
    expect(phase).toContain("Try (−3, 2), then (0, −2).");
    expect(phase).toContain("Set both components to zero.");
    expect(phase).toContain(String.raw`\mathbf{v}=x\mathbf{e}_1+y\mathbf{e}_2=\begin{bmatrix}x\\y\end{bmatrix}`);
    expect(phase).toContain("Components depend on the chosen basis");
    expect(phase).toContain("**Reflect:** Explain why (0, −2) is nonzero");
  });

  it("places one optional construction challenge after animation and exploration, before the retained explanation", () => {
    const phase = readFileSync("src/components/lessons/vectors/content/VectorComponentsInvestigation.mdx", "utf8");
    const animation = phase.indexOf("<VectorConstruction client:load />");
    const laboratory = phase.indexOf('<VectorLaboratory mode="components" showBasis client:load />');
    const challenge = phase.indexOf("<VectorConstructionChallenge client:load />");
    expect(animation).toBeGreaterThan(0);
    expect(laboratory).toBeGreaterThan(animation);
    expect(challenge).toBeGreaterThan(laboratory);
    expect(phase.indexOf('id="components-explain"')).toBeGreaterThan(challenge);
    expect(phase.match(/<VectorConstructionChallenge client:load \/>/g)).toHaveLength(1);
  });

  it("preserves the coefficient activity after the retained construction challenge", () => {
    const phase = readFileSync("src/components/lessons/vectors/content/VectorComponentsInvestigation.mdx", "utf8");
    expect(phase.indexOf("<VectorCoefficientExercise client:load />")).toBeGreaterThan(phase.indexOf("<VectorConstructionChallenge client:load />"));
    expect(phase.match(/<VectorCoefficientExercise client:load \/>/g)).toHaveLength(1);
    expect(phase.indexOf('id="components-explain"')).toBeGreaterThan(phase.indexOf('<VectorCoefficientExercise client:load />'));
  });
});


it("opts only Phase 2 into seven retained activities, without server-side concealment", () => {
  const phase = readFileSync("src/components/lessons/vectors/content/VectorComponentsInvestigation.mdx", "utf8");
  expect(lesson).toContain('{ id: "vector-components", title: "Vector components", sequential: true, workspace: true }');
  expect(lesson.match(/workspace: true/g)).toHaveLength(1);
  expect(phase.match(/data-discover-step=/g)).toHaveLength(7);
  expect(phase.match(/tabindex="-1"/g)).toHaveLength(7);
  expect(phase).not.toContain(' hidden');
  expect(shell).toContain('data-supplementary-activities');
  expect(shell).toContain('data-activity-progress');
});
