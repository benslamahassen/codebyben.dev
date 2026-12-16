import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "../src/lib/contrast";

function tokens(block: string): Record<string, string> {
  const found: Record<string, string> = {};
  for (const match of block.matchAll(/(--[\w-]+):\s*(#[0-9a-fA-F]{6})/g)) {
    found[match[1] ?? ""] = match[2] ?? "";
  }
  return found;
}

describe("color contrast", () => {
  const css = readFileSync("src/styles/global.css", "utf8");
  const [darkBlock = "", lightBlock = ""] = css.split(':root[data-theme="light"]');
  const themes = {
    dark: tokens(darkBlock),
    light: tokens(lightBlock),
  };

  it.each(Object.entries(themes))("%s text meets WCAG AA", (_name, theme) => {
    expect(contrastRatio(theme["--ink"] ?? "", theme["--bg"] ?? "")).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(theme["--muted"] ?? "", theme["--bg"] ?? "")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(theme["--faint"] ?? "", theme["--bg"] ?? "")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(theme["--accent-ink"] ?? "", theme["--bg"] ?? "")).toBeGreaterThanOrEqual(
      4.5,
    );
    expect(contrastRatio(theme["--todo"] ?? "", theme["--bg"] ?? "")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(theme["--accent"] ?? "", theme["--bg"] ?? "")).toBeGreaterThanOrEqual(3);
  });
});
