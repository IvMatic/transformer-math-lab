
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
