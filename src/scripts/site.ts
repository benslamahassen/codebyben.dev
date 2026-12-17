import { appliedTheme, themeColors, type ThemeName } from "../lib/theme";

function currentTheme(): ThemeName {
  return appliedTheme(
    document.documentElement.dataset.theme ?? null,
    window.matchMedia("(prefers-color-scheme: light)").matches,
  );
}

function paint(theme: ThemeName): void {
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", themeColors[theme]);
  const button = document.querySelector("[data-theme-toggle]");
  if (!(button instanceof HTMLButtonElement)) return;
  const next: ThemeName = theme === "dark" ? "light" : "dark";
  const label = `Switch to ${next} theme`;
  button.textContent = label;
  button.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
  button.setAttribute("aria-label", label);
}

paint(currentTheme());

document.querySelector("[data-theme-toggle]")?.addEventListener("click", () => {
  const next: ThemeName = currentTheme() === "dark" ? "light" : "dark";
  localStorage.setItem("theme", next);
  paint(next);
});
