export const themeScriptHash = "sha256-eMUlvxY8+4979noUu1w0s7g4+984HIpWeIthSI83z7Y=";

export const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' '${themeScriptHash}'`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "base-uri 'self'",
  "form-action 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

export const securityHeaders: Readonly<Record<string, string>> = {
  "content-security-policy": contentSecurityPolicy,
  "x-robots-tag": "noindex, nofollow",
  "strict-transport-security": "max-age=31536000; includeSubDomains; preload",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-frame-options": "DENY",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
  "cross-origin-opener-policy": "same-origin",
};

export function withSecurityHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(securityHeaders)) {
    headers.set(key, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export function canonicalRedirect(
  requestUrl: string,
  hostHeader: string | null,
  apex = "codebyben.dev",
): string | null {
  const url = new URL(requestUrl);
  const hostname = (hostHeader ?? url.host).split(":")[0] ?? "";
  if (hostname !== `www.${apex}` && url.hostname !== `www.${apex}`) return null;
  url.hostname = apex;
  url.protocol = "https:";
  url.port = "";
  return url.toString();
}
