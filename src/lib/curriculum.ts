
import type { CollectionEntry } from "astro:content";

export const curriculumSections = [
  "Linear Algebra",
  "Calculus",
  "Probability",
  "Optimization",
  "Transformer Mathematics",
  "Mechanistic Interpretability",
] as const;

export type Lesson = CollectionEntry<"lessons">;

/** Subjects with implemented landing pages; others remain unavailable. */
export const subjectPaths: Partial<Record<typeof curriculumSections[number], string>> = {
  "Linear Algebra": "/learn/linear-algebra/",
};

/** Parent navigation metadata, keyed by published lesson ID. */
export const lessonTopics: Record<string, { title: string; href: string }> = {
  "linear-algebra/vectors": {
    title: "Vectors",
    href: "/learn/linear-algebra/topics/vectors/",
  },
};

export function sortLessons(
  lessons: Lesson[]
): Lesson[] {
  return [...lessons].sort((a, b) => {
    const sectionA = curriculumSections.indexOf(
      a.data.section as typeof curriculumSections[number]
    );

    const sectionB = curriculumSections.indexOf(
      b.data.section as typeof curriculumSections[number]
    );

    const rankA = sectionA === -1
      ? Infinity
      : sectionA;

    const rankB = sectionB === -1
      ? Infinity
      : sectionB;

    if (rankA !== rankB) {
      return rankA - rankB;
    }

    if (a.data.section !== b.data.section) {
      return a.data.section.localeCompare(
        b.data.section
      );
    }

    return (
      a.data.order - b.data.order ||
      a.id.localeCompare(b.id)
    );
  });
}
