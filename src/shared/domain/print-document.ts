import type { CompanyIdentity } from './company';

/** Address block of the customer or supplier, as sent with the print data. */
export interface PrintContact {
  address: string;
  city: string;
  phone: string;
  pic: string;
  npwp: string;
}

/** What every GET …/print response adds to the document itself. */
export interface Printable {
  document: string;
  company: CompanyIdentity;
  contact: PrintContact;
}

export interface PrintColumn {
  label: string;
  /** Relative width. */
  width: number;
  align?: 'left' | 'right';
}

/** One A4 business document (SO, PO, GRN, AP), already formatted for paper. */
export interface PrintDocument {
  title: string;
  subtitle: string;
  code: string;
  company: CompanyIdentity;
  /** Large mark for a document that is not (or no longer) valid, or settled. */
  stamp: string | null;
  party: { label: string; name: string; lines: string[] };
  fields: { label: string; value: string }[];
  columns: PrintColumn[];
  /** A second line in a cell is printed smaller (item code). */
  rows: string[][];
  totals: { label: string; value: string; strong?: boolean }[];
  notes: { label: string; lines: string[] }[];
  signatures: { label: string; name: string }[];
}

export function contactLines(c: PrintContact): string[] {
  return [[c.address, c.city].filter(Boolean).join(', '), c.phone && `Telp ${c.phone}`, c.pic && `U.p. ${c.pic}`, c.npwp && `NPWP ${c.npwp}`].filter(Boolean);
}

/** An unapproved document can be printed for review, but must not pass for a valid one. */
export function approvalStamp(approvalStatus: string): string | null {
  if (approvalStatus === 'approved') return null;
  return approvalStatus === 'rejected' ? 'DITOLAK' : 'BELUM DISETUJUI';
}
