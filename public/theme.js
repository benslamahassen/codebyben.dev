const colors = { light: "#f3efe4", dark: "#1c1b19" };

function storedTheme(value) {
  return value === "light" || value === "dark" ? value : null;
}

function currentTheme() {
  const chosen = storedTheme(document.documentElement.dataset.theme ?? null);
  if (chosen) return chosen;
  return matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

function paint(theme) {
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", colors[theme]);
  const button = document.querySelector("[data-theme-toggle]");
  if (!(button instanceof HTMLButtonElement)) return;
  const next = theme === "dark" ? "light" : "dark";
  const label = `Switch to ${next} theme`;
  button.textContent = label;
  button.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
  button.setAttribute("aria-label", label);
}

paint(currentTheme());

document.querySelector("[data-theme-toggle]")?.addEventListener("click", () => {
  const next = currentTheme() === "dark" ? "light" : "dark";
  localStorage.setItem("theme", next);
  paint(next);
});
