/**
 * Shared-password unlock for protected case studies.
 * Cookie value: `<expiresAtMs>.<hex HMAC-SHA256(expiresAtMs, AUTH_SECRET)>`. Web Crypto only, so it runs in
 * proxy.ts, route handlers and server actions alike.
 */
export const UNLOCK_COOKIE = "tray_unlock";
export const UNLOCK_MAX_AGE = 60 * 60 * 24 * 30; // 30 days, in seconds

const enc = new TextEncoder();

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be set (32+ characters). See .env.example.");
  return s;
}

async function hmac(message: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

function timingSafeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function createUnlockToken(now = Date.now()): Promise<string> {
  const exp = String(now + UNLOCK_MAX_AGE * 1000);
  return `${exp}.${await hmac(exp)}`;
}

export async function verifyUnlockToken(token: string | undefined, now = Date.now()): Promise<boolean> {
  if (!token) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < now) return false;
  return timingSafeEqual(sig, await hmac(exp));
}

/** Compare via HMAC so the check takes the same time whatever the input length. */
export async function checkPassword(input: string): Promise<boolean> {
  const expected = process.env.PORTFOLIO_PASSWORD;
  if (!expected) throw new Error("PORTFOLIO_PASSWORD must be set. See .env.example.");
  return timingSafeEqual(await hmac(`pw:${input}`), await hmac(`pw:${expected}`));
}

/** Only allow same-site relative redirects after unlocking. */
export function safeNext(next: unknown): string {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/";
}
