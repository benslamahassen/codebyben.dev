import { z } from "zod";
import { apexHost, githubUser, projectSlugs } from "./slugs";

const figureSchema = z.object({
  label: z.string().min(1).max(24),
  value: z.string().min(1).max(90),
});

const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+$/),
  name: z.string().min(1),
  problem: z.string().min(12).max(160),
  outcome: z.string().min(12).max(140),
  figures: z.array(figureSchema).min(2).max(4),
  repo: z.url(),
  demo: z.url(),
});

export const siteSchema = z
  .object({
    lede: z.string().min(8).max(90),
    description: z.string().min(12).max(180),
    url: z.url(),
    github: z.url(),
    projects: z.array(projectSchema).length(projectSlugs.length),
  })
  .superRefine((site, ctx) => {
    if (site.github !== `https://github.com/${githubUser}`) {
      ctx.addIssue({
        code: "custom",
        message: `github must be https://github.com/${githubUser}`,
        path: ["github"],
      });
    }
    if (site.url !== `https://${apexHost}`) {
      ctx.addIssue({
        code: "custom",
        message: `url must be https://${apexHost}`,
        path: ["url"],
      });
    }
    projectSlugs.forEach((slug, index) => {
      const project = site.projects[index];
      if (!project || project.slug !== slug) {
        ctx.addIssue({
          code: "custom",
          message: `projects[${index}] must be ${slug}`,
          path: ["projects", index, "slug"],
        });
        return;
      }
      const repo = `https://github.com/${githubUser}/${slug}`;
      const demo = `https://${slug}.${apexHost}`;
      if (project.repo !== repo) {
        ctx.addIssue({
          code: "custom",
          message: `repo must be ${repo}`,
          path: ["projects", index, "repo"],
        });
      }
      if (project.demo !== demo) {
        ctx.addIssue({
          code: "custom",
          message: `demo must be ${demo}`,
          path: ["projects", index, "demo"],
        });
      }
      if (project.name !== slug) {
        ctx.addIssue({
          code: "custom",
          message: "name matches the repository name",
          path: ["projects", index, "name"],
        });
      }
    });
  });

export type Site = z.infer<typeof siteSchema>;
export type Project = Site["projects"][number];
