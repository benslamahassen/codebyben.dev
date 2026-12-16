const placeholderPattern = /^TODO\(hassen\):/;

export function isPlaceholder(value: string): boolean {
  return placeholderPattern.test(value.trim());
}

export function placeholderBody(value: string): string {
  return value.trim().replace(placeholderPattern, "").trim();
}
