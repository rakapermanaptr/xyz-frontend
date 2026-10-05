/**
 * One Idempotency-Key per user intent (a click or a form), reused on every retry of that intent.
 * Call `reset()` only after the intent succeeded or the form is abandoned.
 */
export class IdempotencyKey {
  private key: string | null = null;

  private readonly generate: () => string;

  constructor(generate: () => string = () => crypto.randomUUID()) {
    this.generate = generate;
  }

  current(): string {
    if (!this.key) this.key = this.generate();
    return this.key;
  }

  reset(): void {
    this.key = null;
  }
}

/**
 * Idempotency-Key bound to the request it protects. Retrying the same body reuses the key (so a
 * double click or a retry after a lost response posts once); changing the body starts a new
 * intent, because the API rejects a key reused for a different body (422).
 */
export class IdempotentIntent {
  private key: string | null = null;
  private body: string | null = null;

  private readonly generate: () => string;

  constructor(generate: () => string = () => crypto.randomUUID()) {
    this.generate = generate;
  }

  keyFor(body: unknown): string {
    const fingerprint = JSON.stringify(body ?? null);
    if (!this.key || fingerprint !== this.body) {
      this.key = this.generate();
      this.body = fingerprint;
    }
    return this.key;
  }

  /** The intent succeeded: the next request is a new one. */
  done(): void {
    this.key = null;
    this.body = null;
  }
}
