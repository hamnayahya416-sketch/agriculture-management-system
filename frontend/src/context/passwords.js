/* Password hashing — SHA-256 through crypto.subtle (never plain text).
   A deterministic sync fallback covers environments without Web Crypto
   (older jsdom / insecure contexts); hashes are always stored hashed. */

function syncHash(text) {
  /* FNV-1a style double hash → hex, prefixed so verifyPassword can tell. */
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < text.length; i += 1) {
    const c = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 + c, 0x85ebca6b) >>> 0;
    h2 = ((h2 << 13) | (h2 >>> 19)) >>> 0;
  }
  return `sync$${h1.toString(16).padStart(8, "0")}${h2.toString(16).padStart(8, "0")}`;
}

export async function hashPassword(password) {
  const text = String(password === null || password === undefined ? "" : password);
  try {
    const scope = typeof window !== "undefined" ? window : {};
    const subtle = scope.crypto && scope.crypto.subtle;
    if (subtle) {
      const digest = await subtle.digest("SHA-256", new TextEncoder().encode(text));
      return Array.from(new Uint8Array(digest))
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("");
    }
  } catch (err) {
    /* fall through to the sync hash */
  }
  return syncHash(text);
}

export async function verifyPassword(password, storedHash) {
  const hash = String(storedHash || "");
  if (!hash) return false;
  if (hash.startsWith("sync$")) {
    return syncHash(String(password === null || password === undefined ? "" : password)) === hash;
  }
  return (await hashPassword(password)) === hash;
}
