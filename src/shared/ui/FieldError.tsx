/** Inline message under a form field for a 400 `details[]` entry (or a local validation error). */
export function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return (
    <div role="alert" style={{ marginTop: 5, fontSize: 11.5, color: '#DC2626' }}>
      {msg}
    </div>
  );
}
