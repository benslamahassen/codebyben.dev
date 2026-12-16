export function publicPath(pathname: string): string {
  const withoutFile = pathname.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
  const trimmed = withoutFile !== "/" ? withoutFile.replace(/\/$/, "") : "/";
  return trimmed === "" ? "/" : trimmed;
}
