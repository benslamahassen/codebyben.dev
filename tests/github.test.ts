import { describe, expect, it } from "vitest";
import { starsFromRepos } from "../src/lib/github";

const slugs = ["foundry", "evalbench"] as const;

describe("github stars", () => {
  it("maps known repositories and ignores the rest", () => {
    const stars = starsFromRepos(slugs, [
      { name: "foundry", stargazers_count: 4 },
      { name: "not-ours", stargazers_count: 99 },
    ]);
    expect(stars.foundry).toBe(4);
    expect(stars.evalbench).toBeNull();
    expect(stars["not-ours"]).toBeUndefined();
  });

  it("does not treat a missing repository as zero stars", () => {
    const stars = starsFromRepos(slugs, []);
    expect(Object.values(stars).every((value) => value === null)).toBe(true);
  });
});
