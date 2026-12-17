import { site } from "../data/site";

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
    { id: "home", group: "Go", label: "Contents", href: "/" },
    { id: "notes", group: "Go", label: "Notes", href: "/notes" },
  ];

  for (const project of site.projects) {
    items.push({
      id: `project-${project.slug}`,
      group: "Projects",
      label: project.name,
      href: `/#${project.slug}`,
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

  items.push(
    {
      id: "hello",
      group: "Elsewhere",
      label: "say hi",
      href: site.github,
      external: true,
    },
    { id: "rss", group: "Elsewhere", label: "RSS", href: "/rss.xml" },
    { id: "theme", group: "Actions", label: "Toggle theme", action: "theme" },
  );

  return items;
}
