import type { CollectionEntry } from "astro:content";

export const curriculumSections = ["Linear Algebra"] as const;
export type Lesson = CollectionEntry<"lessons">;
export const subjectPaths = { "Linear Algebra": "/learn/linear-algebra/" } as const;
export const lessonTopics: Record<string, { title: string; href: string }> = {
  "linear-algebra/vectors": { title: "Vectors", href: "/learn/linear-algebra/topics/vectors/" },
};
export function sortLessons(lessons: Lesson[]): Lesson[] {
  return [...lessons].sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id));
}
