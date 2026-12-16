import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { site } from "../src/data/site";
import { projectSlugs } from "../src/data/slugs";
import { isPlaceholder } from "../src/lib/placeholders";

const banned = [/years of experience/i, /testimonial/i, /\bworked at\b/i, /\d+\+ years/i];

describe("site content", () => {
  it("parses the typed site file", () => {
    expect(site.name).toBe("Hassen Ben Slama");
    expect(site.projects.map((project) => project.slug)).toEqual([...projectSlugs]);
    expect(site.oneLiner.length).toBeLessThanOrEqual(140);
  });

  it("marks unfinished biography fields with TODO(hassen)", () => {
    for (const value of Object.values(site.profile)) {
      if (isPlaceholder(value)) expect(value.startsWith("TODO(hassen):")).toBe(true);
    }
  });

  it("does not invent a résumé", () => {
    const notes = readdirSync("src/content/notes").filter((name) => name.endsWith(".mdx"));
    expect(notes.length).toBeGreaterThanOrEqual(2);
    const corpus = [
      readFileSync("src/data/site.ts", "utf8"),
      ...notes.map((name) => readFileSync(join("src/content/notes", name), "utf8")),
    ].join("\n");
    for (const pattern of banned) expect(corpus).not.toMatch(pattern);
  });

  it("ships real notes with frontmatter", () => {
    const files = readdirSync("src/content/notes").filter((name) => name.endsWith(".mdx"));
    for (const file of files) {
      const source = readFileSync(join("src/content/notes", file), "utf8");
      expect(source).toMatch(/^title: .+/m);
      expect(source).toMatch(/^description: .+/m);
      expect(source).toMatch(/^date: \d{4}-\d{2}-\d{2}$/m);
      const body = source.replace(/^---[\s\S]*?---/, "");
      const words = body.split(/\s+/).filter(Boolean);
      expect(words.length).toBeGreaterThan(180);
    }
  });
});
