import { describe, expect, it } from 'vitest';
import { IdempotentIntent } from './idempotency';

function counter() {
  let n = 0;
  return () => `k${++n}`;
}

describe('IdempotentIntent', () => {
  it('reuses the key while the body is unchanged (retry / double click)', () => {
    const intent = new IdempotentIntent(counter());
    expect(intent.keyFor({ amount: '100.00' })).toBe('k1');
    expect(intent.keyFor({ amount: '100.00' })).toBe('k1');
  });

  it('starts a new key when the body changes', () => {
    const intent = new IdempotentIntent(counter());
    intent.keyFor({ amount: '100.00' });
    expect(intent.keyFor({ amount: '90.00' })).toBe('k2');
  });

  it('starts a new key after the intent succeeded', () => {
    const intent = new IdempotentIntent(counter());
    intent.keyFor(undefined);
    intent.done();
    expect(intent.keyFor(undefined)).toBe('k2');
  });

  it('uses crypto.randomUUID by default', () => {
    expect(new IdempotentIntent().keyFor({})).toMatch(/^[0-9a-f-]{36}$/);
  });
});
