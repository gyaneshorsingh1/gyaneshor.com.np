const crypto = require("crypto");

const DEFAULT_OWNER_ID = "gyaneshorsingh";
// SHA-256 digest matching src/lib/auth.ts (temporary local credential).
const DEFAULT_PASSWORD_SHA256 = "5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8";
const SECRET_SESSION_KEY = "gyaneshorBlog.adminSession.v1";

function hashPassword(password) {
  return crypto.createHash("sha256").update(String(password ?? "")).digest("hex");
}

function verifyAdminCredentials(id, password) {
  const cleanId = String(id || "").trim();
  if (cleanId !== DEFAULT_OWNER_ID) return false;
  return hashPassword(password) === DEFAULT_PASSWORD_SHA256;
}

async function getSession(secrets) {
  try {
    const raw = await secrets.get(SECRET_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.id !== DEFAULT_OWNER_ID) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function saveSession(secrets, id, remember = true) {
  const session = {
    id: String(id).trim(),
    loggedInAt: new Date().toISOString(),
    remember: Boolean(remember),
  };
  await secrets.store(SECRET_SESSION_KEY, JSON.stringify(session));
  return session;
}

async function clearSession(secrets) {
  await secrets.delete(SECRET_SESSION_KEY);
}

module.exports = {
  DEFAULT_OWNER_ID,
  hashPassword,
  verifyAdminCredentials,
  getSession,
  saveSession,
  clearSession,
};
