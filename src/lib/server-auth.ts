import crypto from "crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

export const SESSION_COOKIE_NAME = "gyaneshor_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  id: string;
  iat: number;
  exp: number;
}

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim();
  if (secret && secret.length >= 16) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET environment variable must be configured (at least 16 characters).");
  }
  return "dev-only-local-secret-change-in-production";
}

function getConfiguredAdminId(): string {
  return (process.env.ADMIN_ID || "gyaneshorsingh").trim();
}

function getConfiguredPasswordHash(): string | null {
  const explicitHash = process.env.ADMIN_PASSWORD_HASH?.trim().toLowerCase();
  if (explicitHash) return explicitHash;
  const plain = process.env.ADMIN_PASSWORD;
  if (plain) {
    return crypto.createHash("sha256").update(plain).digest("hex");
  }
  if (process.env.NODE_ENV !== "production") {
    // Dev-only fallback hash (always set ADMIN_PASSWORD_HASH in Vercel env vars for production)
    return "7a9b78883f4cc6db0577ff0ba75bf1dffb82f7a620bef9292854148e1fed724d";
  }
  return null;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyServerCredentials(id: string, password: string): boolean {
  const expectedId = getConfiguredAdminId();
  const expectedHash = getConfiguredPasswordHash();
  if (!expectedHash) {
    throw new Error("ADMIN_PASSWORD_HASH (or ADMIN_PASSWORD) is not configured in environment variables.");
  }
  const actualHash = crypto.createHash("sha256").update(String(password ?? "")).digest("hex");
  const idMatch = safeEqual(String(id ?? "").trim(), expectedId);
  const pwMatch = safeEqual(actualHash, expectedHash);
  return idMatch && pwMatch;
}

export function signSessionToken(id: string): { token: string; expiresAt: number } {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    id: id.trim(),
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", getAuthSecret()).update(encoded).digest("base64url");
  return {
    token: `${encoded}.${sig}`,
    expiresAt: payload.exp * 1000,
  };
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  try {
    const expectedSig = crypto.createHmac("sha256", getAuthSecret()).update(encoded).digest("base64url");
    if (!safeEqual(sig, expectedSig)) return null;
    const decoded = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
    if (!decoded.id || typeof decoded.exp !== "number") return null;
    if (Math.floor(Date.now() / 1000) > decoded.exp) return null;
    if (!safeEqual(decoded.id, getConfiguredAdminId())) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function getSessionFromRequest(req: NextRequest): SessionPayload | null {
  const authHeader = req.headers.get("authorization") || req.headers.get("Authorization");
  if (authHeader && authHeader.toLowerCase().startsWith("bearer ")) {
    const token = authHeader.slice(7).trim();
    const verified = verifySessionToken(token);
    if (verified) return verified;
  }
  const cookieToken = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(cookieToken);
}

export async function getSessionFromCookies(): Promise<SessionPayload | null> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE_NAME)?.value);
}

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_TTL_SECONDS,
};
