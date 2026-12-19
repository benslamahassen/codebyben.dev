const previewUser = "preview";

export function decodeBasic(header: string | null): { user: string; pass: string } {
  if (!header) return { user: "", pass: "" };
  const match = /^basic\s+(\S+)\s*$/i.exec(header);
  if (!match?.[1]) return { user: "", pass: "" };
  try {
    const bytes = Uint8Array.from(atob(match[1]), (char) => char.charCodeAt(0));
    const decoded = new TextDecoder().decode(bytes);
    const split = decoded.indexOf(":");
    if (split < 0) return { user: decoded, pass: "" };
    return { user: decoded.slice(0, split), pass: decoded.slice(split + 1) };
  } catch {
    return { user: "", pass: "" };
  }
}

export async function timingSafeEqual(left: string, right: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(left)),
    crypto.subtle.digest("SHA-256", encoder.encode(right)),
  ]);
  const leftBytes = new Uint8Array(a);
  const rightBytes = new Uint8Array(b);
  let diff = 0;
  for (let index = 0; index < leftBytes.length; index += 1) {
    diff |= (leftBytes[index] ?? 0) ^ (rightBytes[index] ?? 0);
  }
  return diff === 0;
}

export async function authorizePreview(
  authorization: string | null,
  password: string | undefined,
): Promise<boolean> {
  if (!password) return true;
  const presented = decodeBasic(authorization);
  const [userOk, passOk] = await Promise.all([
    timingSafeEqual(presented.user, previewUser),
    timingSafeEqual(presented.pass, password),
  ]);
  return userOk && passOk;
}

export function unauthorized(): Response {
  return new Response("Authentication required.", {
    status: 401,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "www-authenticate": 'Basic realm="preview", charset="UTF-8"',
      "cache-control": "no-store",
    },
  });
}
