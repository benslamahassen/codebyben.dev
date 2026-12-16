import { githubUser } from "../data/slugs";

export type GithubRepo = {
  name?: string;
  stargazers_count?: number;
};

export function starsFromRepos(
  slugs: readonly string[],
  repos: readonly GithubRepo[],
): Record<string, number | null> {
  const stars: Record<string, number | null> = {};
  for (const slug of slugs) stars[slug] = null;
  for (const repo of repos) {
    if (
      repo.name &&
      Object.prototype.hasOwnProperty.call(stars, repo.name) &&
      typeof repo.stargazers_count === "number"
    ) {
      stars[repo.name] = repo.stargazers_count;
    }
  }
  return stars;
}

export async function fetchRepoStars(
  slugs: readonly string[],
  token?: string,
): Promise<Record<string, number | null>> {
  const headers = new Headers({
    Accept: "application/vnd.github+json",
    "User-Agent": "codebyben-dev",
    "X-GitHub-Api-Version": "2022-11-28",
  });
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const collected: GithubRepo[] = [];
  for (let page = 1; page <= 5; page += 1) {
    const response = await fetch(
      `https://api.github.com/users/${githubUser}/repos?per_page=100&type=owner&page=${page}`,
      { headers },
    );
    if (!response.ok) {
      throw new Error(`GitHub responded ${response.status}`);
    }
    const payload: unknown = await response.json();
    if (!Array.isArray(payload)) {
      throw new Error("GitHub payload was not a list");
    }
    collected.push(...(payload as GithubRepo[]));
    if (payload.length < 100) break;
  }
  return starsFromRepos(slugs, collected);
}
