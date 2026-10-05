/** API field paths (e.g. `creditLimit`) renamed to the legacy form's keys (e.g. `limit`). */
export function mapFieldErrors(errors: Record<string, string>, rename: Record<string, string> = {}): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, msg] of Object.entries(errors)) out[rename[k] ?? k] = msg;
  return out;
}
