// Helpers for building multipart/form-data bodies for DRF ImageField writes.
//
// JSON cannot carry a file, so any serializer with an `image` field must be
// posted as multipart/form-data with the file under its field name (see
// src/api/schema.js). The client (src/api/client.js) detects a FormData instance
// and lets the browser set the multipart boundary itself.

const SKIPPED = Symbol("skipped");

/**
 * Appends every non-empty entry to a FormData. Booleans are sent as the strings
 * "true"/"false", which DRF's BooleanField parses correctly in multipart.
 * Arrays (e.g. `tags`) are appended once per element. `undefined`, `null` and
 * empty strings are omitted so a partial update never blanks a field.
 */
export function buildFormData(record = {}, file, fileField = "image") {
  const form = new FormData();
  for (const [key, value] of Object.entries(record)) {
    // DRF's ListField reads repeated keys via getlist() in multipart, so each
    // array element is appended under the same key.
    if (Array.isArray(value)) {
      value.forEach((entry) => {
        const normalised = normaliseScalar(entry);
        if (normalised !== SKIPPED) form.append(key, normalised);
      });
      continue;
    }
    const normalised = normaliseScalar(value);
    if (normalised === SKIPPED) continue;
    form.append(key, normalised);
  }
  if (file) form.append(fileField, file);
  return form;
}

function normaliseScalar(value) {
  if (value === undefined || value === null || value === "") return SKIPPED;
  if (typeof value === "boolean") return value ? "true" : "false";
  return value;
}
