// core.js — pure functions (testable & reusable)

// Matches {{placeholderKey}} where placeholderKey is letters, numbers, underscore, dash.
const PLACEHOLDER_RE = /\{\{\s*([a-zA-Z0-9_-]+)\s*\}\}/g;

export function extractPlaceholders(templateText) {
  const found = new Set();
  if (!templateText) return [];
  for (const match of templateText.matchAll(PLACEHOLDER_RE)) {
    found.add(match[1]);
  }
  return [...found];
}

export function compileTemplate(templateText, valuesByKey) {
  if (!templateText) return "";
  return templateText.replace(PLACEHOLDER_RE, (_, key) => {
    const val = valuesByKey?.[key];
    return (val === undefined || val === null) ? "" : String(val);
  });
}

export function validateValues(placeholders, valuesByKey) {
  // placeholders: [{key, required:boolean}]
  const missing = [];
  for (const p of placeholders) {
    if (!p.required) continue;
    const val = valuesByKey?.[p.key];
    if (!val || String(val).trim() === "") missing.push(p.key);
  }
  return { ok: missing.length === 0, missing };
}

export function humanizeKey(key) {
  // customerName -> Customer Name, case_id -> Case Id
  const spaced = key
    .replace(/[_-]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2");
  return spaced.replace(/\b\w/g, c => c.toUpperCase());
}
