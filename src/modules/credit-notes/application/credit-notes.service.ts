import { AppError, IdempotentIntent, isAppError, type ListQuery } from '../../../shared/application';
import { creditableTargets, creditNotePayload, validateCreditNote, type CreditNoteForm, type CreditNoteType, type FieldErrors } from '../domain/credit-notes';
import type { CreditNoteBody, CreditNoteRepository } from './ports';

/** Local validation failure, shaped like the API's 400 so the UI handles both the same way. */
function assertValid(errors: FieldErrors): void {
  if (Object.keys(errors).length === 0) return;
  throw new AppError(
    400,
    'VALIDATION_ERROR',
    'Periksa kembali isian yang ditandai.',
    Object.entries(errors).map(([field, message]) => ({ field, message })),
  );
}

/** Server errors on `lines[i].…` point at posted return lines; re-point them at `returns.<itemCode>`. */
function remapLineErrors(body: CreditNoteBody, e: unknown): never {
  if (isAppError(e) && e.details.length) {
    const lines = body.lines ?? [];
    throw new AppError(
      e.status,
      e.code,
      e.message,
      e.details.map((d) => {
        const m = /^lines\[(\d+)\]/.exec(d.field);
        const line = m ? lines[Number(m[1])] : undefined;
        return line ? { ...d, field: `returns.${line.itemCode}` } : d;
      }),
      e.traceId,
    );
  }
  throw e;
}

/** Use cases of credit notes against invoices (AR) and payables (AP). */
export class CreditNoteService {
  private readonly repo: CreditNoteRepository;
  private readonly intents = new Map<string, IdempotentIntent>();
  private readonly newIntent: () => IdempotentIntent;

  constructor(repo: CreditNoteRepository, newIntent: () => IdempotentIntent = () => new IdempotentIntent()) {
    this.repo = repo;
    this.newIntent = newIntent;
  }

  list(q: ListQuery) {
    return this.repo.list(q);
  }
  async count(q: ListQuery): Promise<number> {
    return (await this.repo.list({ ...q, page: 1, pageSize: 1 })).meta.total;
  }
  get(code: string) {
    return this.repo.get(code);
  }
  target(type: CreditNoteType, code: string) {
    return this.repo.target(type, code);
  }
  invoiceLines(code: string) {
    return this.repo.invoiceLines(code);
  }

  /** Approved invoices/payables that still have a balance to credit. */
  async creditableTargets(type: CreditNoteType, branch?: string) {
    return creditableTargets(await this.repo.targets(type, branch));
  }

  /** `remaining` of the referenced document, when known, for the local amount check. */
  async create(form: CreditNoteForm, remaining: string | null) {
    assertValid(validateCreditNote(form, remaining));
    const body = creditNotePayload(form);
    return this.repo.create(body).catch((e) => remapLineErrors(body, e));
  }

  async update(code: string, form: CreditNoteForm, version: number, remaining: string | null) {
    assertValid(validateCreditNote(form, remaining));
    const body = creditNotePayload(form, version);
    return this.repo.update(code, body, version).catch((e) => remapLineErrors(body, e));
  }

  /** Posts once even on a double click or a retry after a lost response (Idempotency-Key per note). */
  async post(code: string) {
    let intent = this.intents.get(code);
    if (!intent) this.intents.set(code, (intent = this.newIntent()));
    const r = await this.repo.post(code, intent.keyFor({ code }));
    intent.done();
    this.intents.delete(code);
    return r;
  }
}
