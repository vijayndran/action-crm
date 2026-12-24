/** Pure @mention parsing for chatter posts/comments. */

const MENTION_RE = /@([A-Za-z0-9.+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}|[A-Za-z][A-Za-z0-9.]*)/g;

/**
 * Extract unique mention tokens (lowercased) from content.
 * Tokens are either full emails (@jane@example.com) or bare handles
 * (@jane) resolved by the route against user emails.
 */
export function parseMentionTokens(content: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const match of content.matchAll(MENTION_RE)) {
    const token = (match[1] ?? "").toLowerCase().replace(/\.+$/, "");
    if (!token || seen.has(token)) continue;
    seen.add(token);
    out.push(token);
  }
  return out;
}

/** Extract unique hashtags (without '#', lowercased) from content. */
export function parseHashtags(content: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const match of content.matchAll(/#([A-Za-z0-9_]+)/g)) {
    const tag = (match[1] ?? "").toLowerCase();
    if (!tag || seen.has(tag)) continue;
    seen.add(tag);
    out.push(tag);
  }
  return out;
}

/** Resolve a mention token to a user id: exact email, else email local-part. */
export function resolveMentionToken(
  token: string,
  users: { id: string; email: string }[],
): string | null {
  const exact = users.find((u) => u.email.toLowerCase() === token);
  if (exact) return exact.id;
  const byLocalPart = users.find(
    (u) => u.email.toLowerCase().split("@")[0] === token,
  );
  return byLocalPart?.id ?? null;
}
