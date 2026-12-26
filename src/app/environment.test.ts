import { describe, expect, it } from 'vitest';
import { markEnvironment } from './environment';

const page = () => document.implementation.createHTMLDocument('Trading System');

describe('markEnvironment', () => {
  it('marks a UAT build', () => {
    const doc = page();
    markEnvironment('uat', doc);
    expect(doc.documentElement.dataset.env).toBe('uat');
    expect(doc.title).toBe('[UAT] Trading System');
  });

  it.each([undefined, '', 'production'])('leaves other builds unmarked (%s)', (env) => {
    const doc = page();
    markEnvironment(env, doc);
    expect(doc.documentElement.dataset.env).toBeUndefined();
    expect(doc.title).toBe('Trading System');
  });
});
