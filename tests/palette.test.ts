import { describe, expect, it } from "vitest";
import { projectSlugs } from "../src/data/slugs";
import { buildPalette } from "../src/lib/palette";

describe("command palette", () => {
  const items = buildPalette([
    { slug: "the-unit-of-work-is-a-pull-request", title: "The unit of work is a pull request" },
  ]);

  it("lists every project, the note, and a theme action", () => {
    for (const slug of projectSlugs) {
      expect(items.some((item) => item.href === `/projects/${slug}`)).toBe(true);
    }
    expect(items.some((item) => item.href === "/notes/the-unit-of-work-is-a-pull-request")).toBe(
      true,
    );
    const theme = items.find((item) => item.action === "theme");
    expect(theme?.href).toBeUndefined();
  });

  it("does not link a placeholder X profile", () => {
    expect(items.some((item) => item.id === "x")).toBe(false);
    expect(
      items.some((item) => item.href === "https://github.com/benslamahassen" && item.external),
    ).toBe(true);
  });
});
