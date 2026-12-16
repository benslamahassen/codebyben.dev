export const projectSlugs = [
  "foundry",
  "plugkit",
  "evalbench",
  "redline",
  "ctxpack",
  "agentscope",
] as const;

export type ProjectSlug = (typeof projectSlugs)[number];

export const githubUser = "benslamahassen";
export const apexHost = "codebyben.dev";
