import { describe, expect, it } from "vitest";
import { projectSlugs } from "../src/data/slugs";
import { starsFromRepos } from "../src/lib/github";

describe("github stars", () => {
  it("maps known repositories and ignores the rest", () => {
    const stars = starsFromRepos(projectSlugs, [
      { name: "foundry", stargazers_count: 4 },
      { name: "not-ours", stargazers_count: 99 },
      { name: "plugkit", stargazers_count: 0 },
    ]);
    expect(stars.foundry).toBe(4);
    expect(stars.plugkit).toBe(0);
    expect(stars.evalbench).toBeNull();
    expect(stars["not-ours"]).toBeUndefined();
  });

  it("does not treat a missing repository as zero stars", () => {
    const stars = starsFromRepos(projectSlugs, []);
    expect(Object.values(stars).every((value) => value === null)).toBe(true);
  });
});
