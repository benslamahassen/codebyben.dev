import { apexHost, githubUser } from "./slugs";
import { siteSchema, type Site } from "./schema";

export type { Project } from "./schema";

const draft = {
  lede: "Six tools. A demo and a source for each.",
  description: "A contents page. Six public tools, each with a live demo and a repository.",
  url: `https://${apexHost}`,
  github: `https://github.com/${githubUser}`,
  projects: [
    {
      slug: "foundry",
      name: "foundry",
      problem: "A written change that never leaves the transcript.",
      outcome: "A spec becomes a task graph, gates, and a patch.",
      figures: [
        { label: "tests", value: "31 cases, 4 files" },
        { label: "demo", value: "mock provider, no shell" },
        { label: "cli", value: "runs the spec's command gates" },
      ],
      repo: "https://github.com/benslamahassen/foundry",
      demo: "https://foundry.codebyben.dev",
    },
    {
      slug: "plugkit",
      name: "plugkit",
      problem: "The protocol around a tool is fussier than the tool.",
      outcome: "A schema, a handler, and streamable HTTP.",
      figures: [
        { label: "tests", value: "45 cases, 7 files" },
        { label: "demo", value: "3 read-only tools" },
        { label: "limit", value: "60 requests / 60s" },
      ],
      repo: "https://github.com/benslamahassen/plugkit",
      demo: "https://plugkit.codebyben.dev",
    },
    {
      slug: "evalbench",
      name: "evalbench",
      problem: "A partial pass counted as a pass. A stale price counted as a cost.",
      outcome: "A task passes only when every hidden test passes.",
      figures: [
        { label: "tests", value: "57 cases, 12 files" },
        { label: "tasks", value: "10" },
        { label: "cost", value: "null without a price file" },
      ],
      repo: "https://github.com/benslamahassen/evalbench",
      demo: "https://evalbench.codebyben.dev",
    },
    {
      slug: "redline",
      name: "redline",
      problem: "A model that follows untrusted text is a flaky oracle.",
      outcome: "A finding is an effect you can point at.",
      figures: [
        { label: "tests", value: "28 cases, 5 files" },
        { label: "packs", value: "8" },
        { label: "demo", value: "two in-repo agents, no URL" },
      ],
      repo: "https://github.com/benslamahassen/redline",
      demo: "https://redline.codebyben.dev",
    },
    {
      slug: "ctxpack",
      name: "ctxpack",
      problem: "A pasted repository spends the window on files the task never touches.",
      outcome: "A budget, a symbol graph, and a reason on every line kept.",
      figures: [
        { label: "tests", value: "30 cases, 11 files" },
        { label: "ky, 8k", value: "2051 ms cold, 657 ms warm" },
        { label: "tokens", value: "7997 estimate-v1, 5692 cl100k" },
        { label: "measured", value: "2026-12-16, ky @ 1feef4d077" },
      ],
      repo: "https://github.com/benslamahassen/ctxpack",
      demo: "https://ctxpack.codebyben.dev",
    },
    {
      slug: "agentscope",
      name: "agentscope",
      problem: "A flat log hides which step spent the budget.",
      outcome: "The call tree, the tokens, and a step you can run again.",
      figures: [
        { label: "tests", value: "39 cases, 5 files" },
        { label: "inline", value: "payloads under 4 KiB" },
        { label: "limit", value: "120 reads, 20 replays, 60 ingests / min" },
      ],
      repo: "https://github.com/benslamahassen/agentscope",
      demo: "https://agentscope.codebyben.dev",
    },
  ],
} satisfies Site;

export const site = siteSchema.parse(draft);
