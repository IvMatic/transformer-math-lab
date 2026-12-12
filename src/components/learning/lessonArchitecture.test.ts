import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { curriculumSections, subjectPaths, lessonTopics } from "../../lib/curriculum";
const read = (file: string) => readFileSync(file, "utf8");
describe("Lesson navigation and workspace composition", () => {
  it("keeps metadata for the dynamic lesson route and publishes no MDX body", () => {
    const source = read('src/content/lessons/linear-algebra/vectors.mdx');
    expect(source).toContain('title: "What Is a Vector?"');
    expect(source.split('---')[2].trim()).toBe('');
    const route = read('src/pages/learn/[...slug].astro');
    expect(route).toContain('getCollection("lessons")');
    expect(route).not.toContain('render('); expect(route).not.toContain('<Content');
    expect(read('src/content.config.ts')).toContain('base: "./src/content/lessons"');
  });
  it("keeps the approved navigation chain and the learn redirect", () => {
    expect(curriculumSections).toEqual(['Linear Algebra']);
    expect(subjectPaths['Linear Algebra']).toBe('/learn/linear-algebra/');
    expect(lessonTopics['linear-algebra/vectors']).toEqual({ title: 'Vectors', href: '/learn/linear-algebra/topics/vectors/' });
    expect(read('src/pages/index.astro')).toContain('href={subjectPaths[subject]}');
    expect(read('src/pages/index.astro')).toContain('href={`/learn/${first.id}/`}');
    expect(read('src/pages/learn/linear-algebra/index.astro')).toContain('href={topic.href}');
    expect(read('src/pages/learn/linear-algebra/topics/vectors/index.astro')).toContain('href={`/learn/${lesson.id}/`}');
    expect(read('astro.config.mjs')).toContain("'/learn/': '/'");
    expect(read('src/layouts/LessonLayout.astro')).toContain('<LearningWorkspace backLink={topic} client:load />');
    expect(read('src/layouts/LessonLayout.astro')).toContain('<VectorLessonWorkspaces backLink={topic} client:load />');
    expect(read('src/components/lessons/vectors/VectorLessonWorkspaces.tsx')).toContain('movement: MovementActivity');
    expect(read('src/components/lessons/vectors/VectorLessonWorkspaces.tsx')).toContain('<VectorExploreSequence');
  });
  it("removes the old published shells, curriculum sources and preview routes", () => {
    for (const path of ['src/components/learning/LessonNavigation.astro', 'src/components/learning/lessonNavigation.ts',
      'src/components/layout/LessonSidebar.astro', 'src/components/lessons/vectors/VectorIntroductionExperience.tsx',
      'src/pages/previews/lesson-navigation.astro', 'src/pages/previews/vectors-theory.astro', 'src/pages/previews/vectors-integrated.astro']) expect(existsSync(path)).toBe(false);
    const layout = read('src/layouts/LessonLayout.astro');
    expect(layout).not.toContain('LessonSidebar'); expect(layout).not.toContain('lesson-pagination');
  });
});
