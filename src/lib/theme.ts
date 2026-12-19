export type ThemeName = "light" | "dark";

export const themeColors: Record<ThemeName, string> = {
  light: "#f3efe4",
  dark: "#1c1b19",
};

export function storedTheme(value: string | null): ThemeName | null {
  return value === "light" || value === "dark" ? value : null;
}

export function appliedTheme(stored: string | null, prefersLight: boolean): ThemeName {
  return storedTheme(stored) ?? (prefersLight ? "light" : "dark");
}
