import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { appliedTheme, storedTheme } from "../src/lib/theme";

type ThemeState = { theme?: string; color?: string };

function runThemeInit(stored: string | null, prefersLight: boolean): ThemeState {
  const source = readFileSync("src/scripts/theme-init.js", "utf8");
  const root: { dataset: { theme?: string } } = { dataset: {} };
  const meta = {
    content: "#1c1b19",
    setAttribute(_name: string, value: string) {
      this.content = value;
    },
  };
  const document = {
    documentElement: root,
    querySelector: () => meta,
  };
  const localStorage = { getItem: () => stored };
  const matchMedia = () => ({ matches: prefersLight });
  const execute = new Function("document", "localStorage", "matchMedia", source);
  execute(document, localStorage, matchMedia);
  return { theme: root.dataset.theme, color: meta.content };
}

describe("theme script", () => {
  it("keeps a saved choice and ignores any other stored value", () => {
    expect(storedTheme("light")).toBe("light");
    expect(storedTheme("dark")).toBe("dark");
    expect(storedTheme("sepia")).toBeNull();
    expect(runThemeInit("light", false)).toEqual({ theme: "light", color: "#f3efe4" });
    expect(runThemeInit("dark", true)).toEqual({ theme: "dark", color: "#1c1b19" });
    expect(runThemeInit("nope", true).theme).toBeUndefined();
  });

  it("follows the system theme until a choice is saved", () => {
    expect(appliedTheme(null, true)).toBe("light");
    expect(appliedTheme(null, false)).toBe("dark");
    expect(runThemeInit(null, true)).toEqual({ theme: undefined, color: "#f3efe4" });
    expect(runThemeInit(null, false)).toEqual({ theme: undefined, color: "#1c1b19" });
  });
});
