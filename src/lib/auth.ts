/**
 * Temporary client-side owner authentication helper for static export mode.
 *
 * SECURITY WARNING:
 * Because this site currently uses Next.js static export (`output: "export"`)
 * for GitHub Pages, there is no server runtime to hold secrets or HTTP-only
 * session cookies. This gate is suitable ONLY for local preview / temporary
 * access control—NOT real production security. When moving to a server host
 * (e.g. Vercel / Node / Supabase), replace this with server-side authentication
 * backed by environment variables and hashed passwords.
 */

export const OWNER_ID = "gyaneshorsingh";
// SHA-256 digest of the temporary password configured by the owner.
const OWNER_PASSWORD_SHA256 = "5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8";
const SESSION_KEY = "gyaneshor_owner_session_v1";
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export interface OwnerSession {
  id: string;
  expiresAt: number;
}

async function sha256Hex(input: string): Promise<string> {
  if (typeof window !== "undefined" && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(input);
    const buffer = await window.crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  throw new Error("Web Crypto API is unavailable. Open the site over localhost or HTTPS.");
}

export async function verifyOwnerCredentials(id: string, password: string): Promise<boolean> {
  const normalizedId = id.trim();
  if (normalizedId !== OWNER_ID) return false;
  const digest = await sha256Hex(password);
  return digest === OWNER_PASSWORD_SHA256;
}

export function createOwnerSession(id: string): OwnerSession {
  const session: OwnerSession = {
    id: id.trim(),
    expiresAt: Date.now() + SESSION_TTL_MS,
  };
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // ignore storage quota errors
  }
  return session;
}

export function getOwnerSession(): OwnerSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<OwnerSession>;
    if (!parsed.id || typeof parsed.expiresAt !== "number") return null;
    if (Date.now() > parsed.expiresAt) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    if (parsed.id !== OWNER_ID) return null;
    return { id: parsed.id, expiresAt: parsed.expiresAt };
  } catch {
    return null;
  }
}

export function clearOwnerSession(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}
