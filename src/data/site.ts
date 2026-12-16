import { apexHost, githubUser } from "./slugs";
import { siteSchema, type Site } from "./schema";

export type { Project } from "./schema";

const draft = {
  name: "Hassen Ben Slama",
  title: "AI Software Staff Engineer",
  oneLiner: "Software factories that go from spec to a verified pull request.",
  summary:
    "Coding agents, MCP plugins, evals, red-teaming, and traces. The harness that keeps a software factory honest.",
  url: `https://${apexHost}`,
  github: `https://github.com/${githubUser}`,
  profile: {
    bio: "TODO(hassen): Two sentences in your own words. The site already states the title and the projects. Use this for what those do not cover. Leave job history out unless you want it public.",
    location:
      "TODO(hassen): Where you work from, or delete this line from the page by replacing it with a real place.",
    availability:
      "TODO(hassen): What a visitor should do next. Roles, advisory, or nothing. Replace this sentence.",
    email: "TODO(hassen): A contact email. Replace this, or the address will not be linked.",
    x: "TODO(hassen): Your X profile URL, for example https://x.com/your_handle. The header link stays hidden until this is a real URL.",
  },
  pipeline: [
    {
      id: "spec",
      label: "Spec",
      copy: "Write the outcome, the constraints, and what must not change. An agent without a spec invents the task.",
    },
    {
      id: "plan",
      label: "Plan",
      copy: "Split the spec into work that can run together and work that has to wait. The plan is the parallelization boundary.",
    },
    {
      id: "agents",
      label: "Agents",
      copy: "Fan out only where the slices are independent. Shared files are a queue, not a race.",
    },
    {
      id: "pr",
      label: "Verified PR",
      copy: "The run ends at a pull request a person can read, with checks that already passed. A transcript is not a result.",
    },
  ],
  principles: [
    {
      title: "Spec before spawn",
      body: "An agent without a spec invents the task. Write the outcome, the constraints, and what done means before a model starts typing.",
    },
    {
      title: "The plan is the boundary",
      body: "Fan out only where the plan says the work is independent. Everything else is a race condition with extra tokens.",
    },
    {
      title: "The merge gate is the product",
      body: "A factory that cannot verify its own diff is a chatbot with a git remote. The run ends at a pull request a human can review, with checks that already passed.",
    },
    {
      title: "Context is a budget",
      body: "More repository in the window is not more understanding. Pack the files the task needs, keep a ceiling, and be explicit about what was left out.",
    },
    {
      title: "Evals and red teams ship",
      body: "Taste does not catch a regression when the prompt, the model, or the tools change. Score the coding agent. Then try to make the app and its MCP tools misbehave: injection, tool abuse, exfiltration.",
    },
    {
      title: "No trace, no debugging",
      body: "When a run fails you need the inputs, the tool calls, and a way to replay them. An agent failure you cannot replay is a story. Stories do not get fixed.",
    },
  ],
  projects: [
    {
      slug: "foundry",
      name: "foundry",
      tag: "factory",
      summary: "Spec to plan, parallel coding agents, verified pull request.",
      description:
        "Foundry is a software factory. It takes a spec, turns it into a plan, runs that plan on parallel coding agents, and finishes at a verified pull request.",
      place: "The factory itself. The other tools on this list are what it can stand on.",
      repo: "https://github.com/benslamahassen/foundry",
      demo: "https://foundry.codebyben.dev",
    },
    {
      slug: "plugkit",
      name: "plugkit",
      tag: "plugins",
      summary: "Build, test, and deploy MCP servers and AI plugins on Cloudflare Workers.",
      description:
        "Plugkit builds, tests, and deploys MCP servers and AI plugins on Cloudflare Workers. It is the path from a tool definition to something an agent can call.",
      place: "The plugin path. Agents are only as useful as the tools they are allowed to call.",
      repo: "https://github.com/benslamahassen/plugkit",
      demo: "https://plugkit.codebyben.dev",
    },
    {
      slug: "evalbench",
      name: "evalbench",
      tag: "evals",
      summary: "An eval harness for coding agents.",
      description:
        "Evalbench is an eval harness for coding agents. When the prompt, the model, or the tools change, the harness is what says whether the agent got better or just different.",
      place: "The regression gate for the agents a factory runs.",
      repo: "https://github.com/benslamahassen/evalbench",
      demo: "https://evalbench.codebyben.dev",
    },
    {
      slug: "redline",
      name: "redline",
      tag: "red team",
      summary: "Red-team harness for LLM apps and MCP tools.",
      description:
        "Redline is a red-team harness for LLM applications and MCP tools. It probes prompt injection, tool abuse, and exfiltration before a stranger does.",
      place: "The release check that assumes the model will follow the wrong instruction.",
      repo: "https://github.com/benslamahassen/redline",
      demo: "https://redline.codebyben.dev",
    },
    {
      slug: "ctxpack",
      name: "ctxpack",
      tag: "context",
      summary: "Pack a codebase into budgeted context for coding agents. CLI and API.",
      description:
        "Ctxpack packs a codebase into a token budget for coding agents. The CLI is for the person at the keyboard. The API is for the factory. Same ceiling either way.",
      place: "The context budget. What the agent sees, and a limit on it.",
      repo: "https://github.com/benslamahassen/ctxpack",
      demo: "https://ctxpack.codebyben.dev",
    },
    {
      slug: "agentscope",
      name: "agentscope",
      tag: "traces",
      summary: "Tracing and replay for agent runs, stored on D1.",
      description:
        "Agentscope traces agent runs and replays them. The traces live on D1, so a failure can be opened again instead of retold from memory.",
      place: "The flight recorder. If a run cannot be replayed, it cannot be debugged.",
      repo: "https://github.com/benslamahassen/agentscope",
      demo: "https://agentscope.codebyben.dev",
    },
  ],
} satisfies Site;

export const site = siteSchema.parse(draft);
