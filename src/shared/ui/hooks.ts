import { useEffect, useState, type ChangeEvent } from 'react';

type FieldEvent = ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>;

/** `value` after it stopped changing for `ms` (search boxes → one request, not one per key). */
export function useDebounced<T>(value: T, ms = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}

/**
 * Form state as plain strings (money/qty never pass through Number) plus `on.<field>` change
 * handlers in the shape the legacy views expect (`v.custH.name` etc.).
 */
export function useForm<F extends { [K in keyof F]: string | boolean }>(initial: F) {
  const [form, setForm] = useState<F>(initial);
  const on = {} as Record<keyof F, (e: FieldEvent) => void>;
  for (const key of Object.keys(initial) as (keyof F)[]) {
    on[key] = (e: FieldEvent) => {
      const t = e.target as HTMLInputElement;
      const value = t.type === 'checkbox' ? t.checked : t.value;
      setForm((f) => ({ ...f, [key]: value }));
    };
  }
  return { form, setForm, on, reset: () => setForm(initial) };
}
