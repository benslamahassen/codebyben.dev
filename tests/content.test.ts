import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { site } from "../src/data/site";
import { projectSlugs } from "../src/data/slugs";

const banned = [
  /\bHassen\b/,
  /Ben Slama/,
  /\bSlama\b/,
  /\bAI\b/,
  /\bsoftware\b/i,
  /\bengineers?\b/i,
  /\bengineering\b/i,
  /hire me/i,
  /available for work/i,
  /TODO\(hassen\)/,
];

const files = [
  "README.md",
  "src/data/site.ts",
  "scripts/og.ts",
  ...readdirSync("src/content/notes")
    .filter((name) => name.endsWith(".mdx"))
    .map((name) => join("src/content/notes", name)),
];

describe("site content", () => {
  it("lists the six tools in order", () => {
    expect(site.projects.map((project) => project.slug)).toEqual([...projectSlugs]);
    expect(site.lede.length).toBeLessThanOrEqual(90);
    for (const project of site.projects) {
      expect(project.figures.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("does not name a person or a role", () => {
    const corpus = files.map((file) => readFileSync(file, "utf8")).join("\n");
    for (const pattern of banned) expect(corpus).not.toMatch(pattern);
  });

  it("ships real notes with frontmatter", () => {
    const notes = readdirSync("src/content/notes").filter((name) => name.endsWith(".mdx"));
    expect(notes.length).toBeGreaterThanOrEqual(2);
    for (const file of notes) {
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
