import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const notes = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/notes" }),
  schema: z.object({
    title: z.string().min(1),
    description: z.string().min(20).max(220),
    date: z.coerce.date(),
  }),
});

export const collections = { notes };
