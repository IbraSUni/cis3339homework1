/**
 * Input normalization shared by the models and routes so that lookups, duplicate
 * checks, and stored values all agree (e.g. "cis3339" and "CIS  3339" are the same
 * course as "CIS 3339").
 */

function asTrimmedString(value) {
  if (value === undefined || value === null) return '';
  return String(value).trim();
}

/** Collapse runs of whitespace into a single space. */
function collapseSpaces(value) {
  return asTrimmedString(value).replace(/\s+/g, ' ');
}

/** Student IDs are numeric strings, e.g. "1001". */
function normalizeStudentId(value) {
  return asTrimmedString(value);
}

/**
 * Course IDs are stored upper-case with one space between the subject and the
 * number: "cis3339" -> "CIS 3339", "cis   3339" -> "CIS 3339".
 */
function normalizeCourseId(value) {
  const cleaned = collapseSpaces(value).toUpperCase();
  const match = cleaned.match(/^([A-Z]+)\s?(\d.*)$/);
  return match ? `${match[1]} ${match[2]}` : cleaned;
}

/** Escape user input before using it inside a regular expression. */
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = {
  asTrimmedString,
  collapseSpaces,
  normalizeStudentId,
  normalizeCourseId,
  escapeRegex,
};
