import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";
import { site } from "../src/data/site";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const serif = readFileSync(
  join(
    root,
    "node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff",
  ),
);
const mono = readFileSync(
  join(root, "node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff"),
);

const fonts = [
  { name: "Instrument Serif", data: serif, weight: 400 as const, style: "normal" as const },
  { name: "IBM Plex Mono", data: mono, weight: 400 as const, style: "normal" as const },
];

type Node = {
  type: string;
  props: { style?: Record<string, string | number>; children?: Node | Node[] | string };
};

function el(
  type: string,
  style: Record<string, string | number>,
  children?: Node | Node[] | string,
): Node {
  return { type, props: { style, children } };
}

function card(eyebrow: string, title: string, sub: string): Node {
  const size = title.length > 36 ? 58 : 72;
  const corner = title === "codebyben.dev" ? "01 — 06" : "codebyben.dev";
  return el(
    "div",
    {
      width: 1200,
      height: 630,
      display: "flex",
      background: "#12110f",
      color: "#f3efe4",
    },
    el(
      "div",
      {
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: 1056,
        height: 486,
        marginTop: 72,
        marginLeft: 72,
      },
      [
        el(
          "div",
          {
            display: "flex",
            justifyContent: "space-between",
            width: 1056,
            color: "#c4b5fd",
            fontFamily: "IBM Plex Mono",
            fontSize: 20,
          },
          [
            el("span", { display: "flex" }, eyebrow),
            el("span", { display: "flex", color: "#a39888" }, corner),
          ],
        ),
        el("div", { display: "flex", flexDirection: "column", width: 1056 }, [
          el(
            "div",
            {
              display: "flex",
              width: 1056,
              fontFamily: "Instrument Serif",
              fontSize: size,
              lineHeight: 1.02,
            },
            title,
          ),
          el(
            "div",
            {
              display: "flex",
              width: 1056,
              marginTop: 24,
              color: "#c8bfb0",
              fontFamily: "Instrument Serif",
              fontSize: 34,
              lineHeight: 1.25,
            },
            sub,
          ),
        ]),
        el("div", { display: "flex", width: 1056, height: 6, background: "#7C5CFF" }),
      ],
    ),
  );
}

async function png(node: Node): Promise<Buffer> {
  const svg = await satori(node as Parameters<typeof satori>[0], {
    width: 1200,
    height: 630,
    fonts,
  });
  return new Resvg(svg).render().asPng();
}

function write(path: string, bytes: Buffer) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, bytes);
}

const ogDir = join(root, "public/og");
mkdirSync(ogDir, { recursive: true });

write(join(ogDir, "home.png"), await png(card("contents", "codebyben.dev", site.lede)));

for (const project of site.projects) {
  write(
    join(ogDir, `${project.slug}.png`),
    await png(card("codebyben.dev", project.name, project.outcome)),
  );
}

const notesDir = join(root, "src/content/notes");
for (const file of readdirSync(notesDir).filter((name) => name.endsWith(".mdx"))) {
  const source = readFileSync(join(notesDir, file), "utf8");
  const title = source.match(/^title:\s*(.+)$/m)?.[1]?.trim();
  const description = source.match(/^description:\s*(.+)$/m)?.[1]?.trim();
  if (!title || !description) throw new Error(`Missing frontmatter in ${file}`);
  write(
    join(ogDir, `${file.replace(/\.mdx$/, "")}.png`),
    await png(card("Note", title, description)),
  );
}

const mark = `<svg width="180" height="180" xmlns="http://www.w3.org/2000/svg">
  <rect width="180" height="180" rx="40" fill="#7C5CFF"/>
  <path d="M40 90h100" stroke="#F4F1EA" stroke-width="6" stroke-linecap="round"/>
  <circle cx="46" cy="90" r="11" fill="#F4F1EA"/>
  <circle cx="90" cy="90" r="11" fill="#F4F1EA"/>
  <circle cx="134" cy="90" r="11" fill="#160F2E"/>
</svg>`;
write(join(root, "public/apple-touch-icon.png"), new Resvg(mark).render().asPng());

console.log(JSON.stringify({ message: "og images written" }));
