import type { ChangeEvent } from 'react';

/** Change event from any form control bound in the views. */
export type FieldEvent = ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>;

export type ToastTone = 'success' | 'info' | 'error';

export interface Toast {
  msg: string;
  tone: ToastTone;
}

export interface ModalSpec {
  icon: string;
  tone: 'primary' | 'danger';
  title: string;
  intro: string;
  lines: { text: string }[];
  confirmLabel: string;
  onConfirm: () => void;
  needsNote?: boolean;
  noteRequired?: boolean;
  noteLabel?: string;
  notePlaceholder?: string;
}
