import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import type { APIContext } from "astro";
import { site } from "../data/site";

export async function GET(context: APIContext) {
  const notes = await getCollection("notes");
  return rss({
    title: `${site.name} — Notes`,
    description: "Notes on software factories and the tooling around coding agents.",
    site: context.site ?? site.url,
    trailingSlash: false,
    customData: "<language>en</language>",
    items: notes
      .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf())
      .map((note) => ({
        title: note.data.title,
        pubDate: note.data.date,
        description: note.data.description,
        link: `/notes/${note.id}`,
      })),
  });
}
