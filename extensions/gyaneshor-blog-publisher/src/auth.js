const crypto = require("crypto");

const DEFAULT_OWNER_ID = "gyaneshorsingh";
// SHA-256 digest used only for Local Disk Mode fallback (when apiBaseUrl is empty).
const DEFAULT_PASSWORD_SHA256 = "7a9b78883f4cc6db0577ff0ba75bf1dffb82f7a620bef9292854148e1fed724d";
const SECRET_SESSION_KEY = "gyaneshorBlog.adminSession.v2";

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
    if (!parsed || !parsed.id) return null;
    if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
      await secrets.delete(SECRET_SESSION_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

async function saveSession(secrets, data) {
  const session = {
    id: String(data.id).trim(),
    token: data.token || null,
    apiBaseUrl: data.apiBaseUrl || "",
    expiresAt: data.expiresAt || Date.now() + 7 * 24 * 60 * 60 * 1000,
    loggedInAt: new Date().toISOString(),
    remember: Boolean(data.remember !== false),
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
