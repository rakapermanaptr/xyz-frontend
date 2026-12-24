import type { Role } from './role';

/** Document types that run through the approval engine. */
export type ApprovalDocType = 'PO' | 'SO' | 'AP' | 'INV' | 'JV' | 'OPN' | 'SCR' | 'QT';
export type ApprovalStatus = 'draft' | 'waiting_spv' | 'waiting_manager' | 'approved' | 'rejected';
export type ApprovalAction = 'submit' | 'approve' | 'reject' | 'resubmit';

export const MIN_NOTE_LENGTH = 10;

/** PO, SO, AP and manual journals need SPV → Manager; Invoice, Opname, Scrap and Quotation finish at SPV. */
export const APPROVAL_LEVELS: Record<ApprovalDocType, 1 | 2> = { PO: 2, SO: 2, AP: 2, JV: 2, INV: 1, OPN: 1, SCR: 1, QT: 1 };

/** API path segment of each document type for the generic approval endpoints. */
export const APPROVAL_RESOURCE: Record<ApprovalDocType, string> = {
  PO: 'purchase-orders',
  SO: 'sales-orders',
  AP: 'payables',
  INV: 'invoices',
  JV: 'journals',
  OPN: 'stock-opnames',
  SCR: 'scraps',
  QT: 'quotations',
};

export const APPROVAL_DOC_LABELS: Record<ApprovalDocType, string> = {
  PO: 'Purchase Order',
  SO: 'Sales Order',
  AP: 'Account Payable',
  INV: 'Invoice',
  JV: 'Jurnal Entry',
  OPN: 'Stock Opname',
  SCR: 'Scrap',
  QT: 'Quotation',
};

export interface Actor {
  id: string;
  name: string;
  role: Role;
}

export interface ApprovableDoc {
  type: ApprovalDocType;
  status: ApprovalStatus;
  /** Creator's user id, when the API provides it. */
  createdById?: string | null;
  /** Creator's display name (the API's `createdBy`); fallback when no id is available. */
  createdByName?: string | null;
}

/** Which approver level a status waits for, or null. */
export function levelFor(type: ApprovalDocType, status: ApprovalStatus): 'spv' | 'manager' | null {
  if (status === 'waiting_spv') return 'spv';
  if (status === 'waiting_manager' && APPROVAL_LEVELS[type] === 2) return 'manager';
  return null;
}

/**
 * Is `actor` the Data Entry who created the document? Matches on id when the API sends one,
 * otherwise on the display name. The server re-checks every action, so a mismatch can only
 * hide or show a button, never grant a right.
 */
export function isCreator(doc: ApprovableDoc, actor: Actor): boolean {
  if (actor.role !== 'data_entry') return false;
  if (doc.createdById) return doc.createdById === actor.id;
  return !!doc.createdByName && doc.createdByName.trim().toLowerCase() === actor.name.trim().toLowerCase();
}

/** Only the creating Data Entry may edit or delete, and only while Draft or Rejected. */
export function canEdit(doc: ApprovableDoc, actor: Actor): boolean {
  return (doc.status === 'draft' || doc.status === 'rejected') && isCreator(doc, actor);
}

/** SPV acts on waiting_spv, Manager on waiting_manager (2-level docs only). Admin never approves. */
export function canApprove(doc: ApprovableDoc, actor: Actor): boolean {
  const level = levelFor(doc.type, doc.status);
  return level !== null && actor.role === level;
}

/** Buttons the approval bar shows, mirroring the API's ApprovalPolicy. */
export function allowedActions(doc: ApprovableDoc, actor: Actor): ApprovalAction[] {
  const out: ApprovalAction[] = [];
  if (doc.status === 'draft' && isCreator(doc, actor)) out.push('submit');
  if (doc.status === 'rejected' && isCreator(doc, actor)) out.push('resubmit');
  if (canApprove(doc, actor)) out.push('approve', 'reject');
  return out;
}

/** Reject and resubmit need a note of at least 10 characters (after trimming). */
export function noteRequired(action: ApprovalAction): boolean {
  return action === 'reject' || action === 'resubmit';
}

export function isNoteValid(action: ApprovalAction, note: string | null | undefined): boolean {
  return !noteRequired(action) || (note ?? '').trim().length >= MIN_NOTE_LENGTH;
}

/** Status after a successful approve (one level up, or final). */
export function nextStatusOnApprove(type: ApprovalDocType, status: ApprovalStatus): ApprovalStatus {
  if (status === 'waiting_spv') return APPROVAL_LEVELS[type] === 1 ? 'approved' : 'waiting_manager';
  if (status === 'waiting_manager') return 'approved';
  return status;
}

/** Does the document currently await this actor (drives the "Perlu Tindakan" badge)? */
export function awaitsActor(doc: ApprovableDoc, actor: Actor): boolean {
  if (doc.status === 'rejected') return isCreator(doc, actor);
  return canApprove(doc, actor);
}
