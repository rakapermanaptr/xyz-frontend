import { Money } from './money';

/** PPN rate in percent. */
export const VAT_RATE = 11;

/** PPN of a document's DPP, rounded half-up to whole rupiah once per document (not per line). */
export function vatOf(dpp: Money, rate: number = VAT_RATE): Money {
  return dpp.percent(rate).roundRupiah();
}

export interface PricedLine {
  qty: string | number;
  price: string | number;
  /** Line discount in percent (0–100). */
  discPct?: string | number;
}

export interface DocumentTotals {
  subtotal: Money;
  vat: Money;
  total: Money;
}

/** Net amount of one line: qty × price, minus the line discount percent. */
export function lineAmount(line: PricedLine): Money {
  const gross = Money.of(line.price).mul(line.qty);
  const disc = line.discPct ? gross.percent(line.discPct) : Money.zero();
  return gross.sub(disc);
}

/** Preview of a document's totals; the server's numbers stay authoritative. */
export function documentTotals(lines: PricedLine[], withVat = true, rate: number = VAT_RATE): DocumentTotals {
  const subtotal = Money.sum(lines.map(lineAmount));
  const vat = withVat ? vatOf(subtotal, rate) : Money.zero();
  return { subtotal, vat, total: subtotal.add(vat) };
}
