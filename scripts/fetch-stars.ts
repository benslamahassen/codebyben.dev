import { writeFileSync } from "node:fs";
import { projectSlugs } from "../src/data/slugs";
import { fetchRepoStars } from "../src/lib/github";

const target = new URL("../src/data/stars.json", import.meta.url);

try {
  const stars = await fetchRepoStars(projectSlugs, process.env.GITHUB_TOKEN);
  writeFileSync(target, `${JSON.stringify(stars, null, 2)}\n`);
  console.log(JSON.stringify({ message: "stars updated", stars }));
} catch (error) {
  console.log(
    JSON.stringify({
      message: "star fetch skipped",
      error: error instanceof Error ? error.message : String(error),
    }),
  );
}
