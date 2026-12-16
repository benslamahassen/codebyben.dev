import { z } from "zod";
import { isPlaceholder } from "../lib/placeholders";
import { apexHost, githubUser, projectSlugs } from "./slugs";

const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+$/),
  name: z.string().min(1),
  tag: z.string().min(1),
  summary: z.string().min(12).max(180),
  description: z.string().min(40),
  place: z.string().min(12),
  repo: z.url(),
  demo: z.url(),
});

const principleSchema = z.object({
  title: z.string().min(1),
  body: z.string().min(40),
});

const stageSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  label: z.string().min(1),
  copy: z.string().min(20),
});

export const siteSchema = z
  .object({
    name: z.string().min(1),
    title: z.string().min(1),
    oneLiner: z.string().min(12).max(140),
    summary: z.string().min(12).max(220),
    url: z.url(),
    github: z.url(),
    profile: z.object({
      bio: z.string().min(1),
      location: z.string().min(1),
      availability: z.string().min(1),
      email: z.string().min(1),
      x: z.string().min(1),
    }),
    pipeline: z.array(stageSchema).length(4),
    principles: z.array(principleSchema).min(4),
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
    if (!isPlaceholder(site.profile.email) && !z.email().safeParse(site.profile.email).success) {
      ctx.addIssue({
        code: "custom",
        message: "email must be a valid address or a TODO(hassen) placeholder",
        path: ["profile", "email"],
      });
    }
    if (!isPlaceholder(site.profile.x) && !z.url().safeParse(site.profile.x).success) {
      ctx.addIssue({
        code: "custom",
        message: "x must be an https URL or a TODO(hassen) placeholder",
        path: ["profile", "x"],
      });
    }
  });

export type Site = z.infer<typeof siteSchema>;
export type Project = Site["projects"][number];
