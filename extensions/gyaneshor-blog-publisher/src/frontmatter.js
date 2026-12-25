/**
 * Dependency-free YAML frontmatter parser & serializer for blog posts.
 * Handles UTF-8 / Devanagari titles, booleans, quoted strings, and tag arrays.
 */

function parseScalar(raw) {
  const value = raw.trim();
  if (value === "true") return true;
  if (value === "false") return false;
  if (value === "null" || value === "") return "";
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    try {
      if (value.startsWith('"')) return JSON.parse(value);
    } catch {
      // fall through
    }
    return value.slice(1, -1).replace(/''/g, "'");
  }
  if (value.startsWith("[") && value.endsWith("]")) {
    const inner = value.slice(1, -1).trim();
    if (!inner) return [];
    return inner
      .split(",")
      .map((item) => parseScalar(item))
      .map((item) => String(item).trim())
      .filter(Boolean);
  }
  return value;
}

function parseFrontmatter(rawText) {
  const text = String(rawText || "").replace(/^\uFEFF/, "");
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!match) {
    return { data: {}, content: text };
  }

  const header = match[1];
  const content = match[2];
  const data = {};
  const lines = header.split(/\r?\n/);

  let currentArrayKey = null;
  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith("#")) continue;

    if (currentArrayKey && /^\s*-\s+(.*)$/.test(line)) {
      const itemMatch = /^\s*-\s+(.*)$/.exec(line);
      data[currentArrayKey].push(String(parseScalar(itemMatch[1])));
      continue;
    }

    currentArrayKey = null;
    const kvMatch = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (!kvMatch) continue;
    const key = kvMatch[1];
    const rest = kvMatch[2];
    if (rest.trim() === "") {
      data[key] = [];
      currentArrayKey = key;
    } else {
      data[key] = parseScalar(rest);
    }
  }

  return { data, content };
}

function formatString(val) {
  const s = String(val ?? "");
  return JSON.stringify(s);
}

function stringifyFrontmatter(data, content) {
  const order = [
    "title",
    "slug",
    "date",
    "updatedAt",
    "category",
    "format",
    "language",
    "excerpt",
    "coverImage",
    "videoUrl",
    "tags",
    "featured",
    "draft",
    "author",
  ];

  const lines = [];
  const emitted = new Set();

  function emit(key, value) {
    if (value === undefined || value === null || value === "") return;
    if (key === "tags" && Array.isArray(value)) {
      const serialized = value.map((t) => JSON.stringify(String(t).trim())).filter(Boolean);
      lines.push(`tags: [${serialized.join(", ")}]`);
      return;
    }
    if (typeof value === "boolean") {
      lines.push(`${key}: ${value ? "true" : "false"}`);
      return;
    }
    lines.push(`${key}: ${formatString(value)}`);
  }

  for (const key of order) {
    if (key in data) {
      emit(key, data[key]);
      emitted.add(key);
    }
  }
  for (const key of Object.keys(data)) {
    if (!emitted.has(key)) {
      emit(key, data[key]);
    }
  }

  const body = String(content || "").replace(/^\r?\n/, "");
  return `---\n${lines.join("\n")}\n---\n\n${body.endsWith("\n") ? body : body + "\n"}`;
}

function slugify(input) {
  const ascii = String(input || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
  if (ascii.length >= 2) return ascii;
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `post-${datePart}-${Math.floor(Math.random() * 900 + 100)}`;
}

module.exports = {
  parseFrontmatter,
  stringifyFrontmatter,
  slugify,
};
