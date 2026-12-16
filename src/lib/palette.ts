import { site } from "../data/site";
import { isPlaceholder } from "./placeholders";

export type PaletteItem = {
  id: string;
  group: "Go" | "Projects" | "Notes" | "Elsewhere" | "Actions";
  label: string;
  hint?: string;
  href?: string;
  external?: boolean;
  action?: "theme";
};

export function buildPalette(notes: { slug: string; title: string }[]): PaletteItem[] {
  const items: PaletteItem[] = [
    { id: "home", group: "Go", label: "Home", href: "/" },
    { id: "work", group: "Go", label: "Projects", hint: "Work", href: "/#work" },
    {
      id: "principles",
      group: "Go",
      label: "How I build",
      hint: "Principles",
      href: "/#principles",
    },
    { id: "notes", group: "Go", label: "Notes", href: "/#notes" },
    { id: "profile", group: "Go", label: "Profile", hint: "Open items", href: "/#profile" },
    { id: "notes-index", group: "Notes", label: "All notes", href: "/notes" },
  ];

  for (const project of site.projects) {
    items.push({
      id: `project-${project.slug}`,
      group: "Projects",
      label: project.name,
      hint: project.tag,
      href: `/projects/${project.slug}`,
    });
  }

  for (const note of notes) {
    items.push({
      id: `note-${note.slug}`,
      group: "Notes",
      label: note.title,
      href: `/notes/${note.slug}`,
    });
  }

  items.push({
    id: "github",
    group: "Elsewhere",
    label: "GitHub",
    hint: "benslamahassen",
    href: site.github,
    external: true,
  });

  if (!isPlaceholder(site.profile.x)) {
    items.push({
      id: "x",
      group: "Elsewhere",
      label: "X",
      href: site.profile.x,
      external: true,
    });
  }

  items.push(
    { id: "rss", group: "Elsewhere", label: "RSS", hint: "Notes feed", href: "/rss.xml" },
    { id: "theme", group: "Actions", label: "Toggle theme", action: "theme" },
  );

  return items;
}
