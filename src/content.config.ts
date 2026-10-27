
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const lessons = defineCollection({
  loader: glob({
    base: "./src/content/lessons",
    pattern: "**/*.mdx",
  }),

  schema: z.object({
    title: z.string(),
    description: z.string(),
    order: z.number().int().positive(),
    section: z.string(),
  }),
});

export const collections = { lessons };
