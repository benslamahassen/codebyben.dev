import { describe, expect, it } from "vitest";
import { projectSlugs } from "../src/data/slugs";
import { buildPalette } from "../src/lib/palette";

describe("command palette", () => {
  const items = buildPalette([
    { slug: "the-unit-of-work-is-a-pull-request", title: "The unit of work is a pull request" },
  ]);

  it("lists every tool, the note, and a theme action", () => {
    for (const slug of projectSlugs) {
      expect(items.some((item) => item.href === `/#${slug}`)).toBe(true);
    }
    expect(items.some((item) => item.href === "/notes/the-unit-of-work-is-a-pull-request")).toBe(
      true,
    );
    const theme = items.find((item) => item.action === "theme");
    expect(theme?.href).toBeUndefined();
  });

  it("keeps the contact link quiet", () => {
    const hello = items.find((item) => item.id === "hello");
    expect(hello?.label).toBe("say hi");
    expect(hello?.href).toBe("https://github.com/benslamahassen");
    expect(hello?.external).toBe(true);
    expect(items.some((item) => item.label.toLowerCase().includes("hassen"))).toBe(false);
  });
});
