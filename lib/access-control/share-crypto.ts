/** Puts the token in the URL fragment, which the browser never sends to a server or writes to a log. */
export function buildShareUrl(
  origin: string,
  token: string
): string {
  const cleanOrigin = origin.replace(/\/+$/, "");
  const params = new URLSearchParams();
  params.set("share", token);
  return `${cleanOrigin}/#${params.toString()}`;
}

/** Parses either a full share URL (`https://.../#share=...`), a hash string, or a raw share token. */
export function parseShareInput(rawInput: string): {
  token: string;
} | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  let queryPart = "";
  const hashIdx = trimmed.indexOf("#");
  if (hashIdx >= 0) {
    queryPart = trimmed.slice(hashIdx + 1);
  } else if (trimmed.includes("share=")) {
    const qIdx = trimmed.indexOf("?");
    queryPart = qIdx >= 0 ? trimmed.slice(qIdx + 1) : trimmed;
  }

  if (queryPart) {
    const params = new URLSearchParams(queryPart);
    const token = params.get("share")?.trim() ?? "";
    if (token.length >= 16 && /^[a-zA-Z0-9_-]+$/.test(token)) {
      return { token };
    }
    return null;
  }

  // Raw token fallback
  if (trimmed.length >= 16 && trimmed.length <= 128 && /^[a-zA-Z0-9_-]+$/.test(trimmed)) {
    return { token: trimmed };
  }
  return null;
}
