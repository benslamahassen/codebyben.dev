import { mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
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

function card(): Node {
  return el(
    "div",
    {
      width: 1200,
      height: 630,
      display: "flex",
      background: "#f3efe4",
      color: "#1c1916",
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
            fontFamily: "IBM Plex Mono",
            fontSize: 22,
            color: "#143a6b",
          },
          "codebyben.dev",
        ),
        el("div", { display: "flex", flexDirection: "column", width: 1056 }, [
          el(
            "div",
            {
              display: "flex",
              fontFamily: "Instrument Serif",
              fontSize: 84,
              lineHeight: 1,
            },
            site.name,
          ),
          el(
            "div",
            {
              display: "flex",
              width: 920,
              marginTop: 28,
              fontFamily: "Instrument Serif",
              fontSize: 36,
              lineHeight: 1.25,
            },
            site.description,
          ),
        ]),
        el("div", { display: "flex", width: 160, height: 4, background: "#143a6b" }),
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

const ogDir = join(root, "public/og");
mkdirSync(ogDir, { recursive: true });
for (const name of readdirSync(ogDir)) {
  if (name !== "home.png") unlinkSync(join(ogDir, name));
}
writeFileSync(join(ogDir, "home.png"), await png(card()));

const mark = `<svg width="180" height="180" xmlns="http://www.w3.org/2000/svg">
  <rect width="180" height="180" rx="24" fill="#1c1b19"/>
  <path d="M46 132V48h14v34h60V48h14v84h-14v-36H60v36z" fill="#f3efe4"/>
</svg>`;
writeFileSync(join(root, "public/apple-touch-icon.png"), new Resvg(mark).render().asPng());

console.log(JSON.stringify({ message: "og images written", files: ["public/og/home.png"] }));
