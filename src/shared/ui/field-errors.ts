/** API field paths (e.g. `creditLimit`) renamed to the legacy form's keys (e.g. `limit`). */
export function mapFieldErrors(errors: Record<string, string>, rename: Record<string, string> = {}): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, msg] of Object.entries(errors)) out[rename[k] ?? k] = msg;
  return out;
}

/** Value at an error path such as `lines[0].qty` (undefined when the path does not exist). */
function valueAt(values: unknown, path: string): unknown {
  let cur: unknown = values;
  for (const key of path.split(/[.[\]]/).filter(Boolean)) {
    if (cur === null || typeof cur !== 'object') return undefined;
    cur = (cur as Record<string, unknown>)[key];
  }
  return cur;
}

/**
 * Errors still worth showing: an error disappears as soon as its field's value differs from the
 * value it had when the form was submitted. Paths that do not exist in the form (renamed or
 * server-only keys) keep their error until the next submit.
 */
export function liveFieldErrors(errors: Record<string, string>, submitted: unknown, current: unknown): Record<string, string> {
  if (submitted === undefined || current === undefined) return errors;
  const out: Record<string, string> = {};
  for (const [path, msg] of Object.entries(errors)) {
    const before = valueAt(submitted, path);
    if (before === undefined || JSON.stringify(before) === JSON.stringify(valueAt(current, path))) out[path] = msg;
  }
  return out;
}
