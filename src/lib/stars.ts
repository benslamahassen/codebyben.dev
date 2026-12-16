import data from "../data/stars.json";

export function starsFor(slug: string): number | null {
  const record = data as Record<string, number | null>;
  const value = record[slug];
  return typeof value === "number" ? value : null;
}
