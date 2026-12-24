import { Money, toDec } from '../../../shared/domain';

/** The part of a quotation/invoice line the PDF needs. */
export interface PrintLine {
  itemCode: string;
  itemName: string;
  qty: string;
  price: string;
  disc: string;
  amount: string;
  /** Code of the item this line is bundled into on the PDF. */
  printParent?: string | null;
}

/** PDF bundling: `parents` may receive items; `hidden` maps a hidden item to its parent. */
export interface PrintLayout {
  parents: string[];
  hidden: Record<string, string>;
}

export function layoutOf(lines: PrintLine[]): PrintLayout {
  const hidden: Record<string, string> = {};
  for (const l of lines) if (l.printParent) hidden[l.itemCode] = l.printParent;
  return { parents: lines.map((l) => l.itemCode).filter((c) => Object.values(hidden).includes(c)), hidden };
}

/** Marks or unmarks an item as parent. Unmarking shows its items again; a hidden item becomes visible. */
export function toggleParent(layout: PrintLayout, code: string): PrintLayout {
  if (layout.parents.includes(code)) {
    return { parents: layout.parents.filter((p) => p !== code), hidden: Object.fromEntries(Object.entries(layout.hidden).filter(([, p]) => p !== code)) };
  }
  return { parents: [...layout.parents, code], hidden: Object.fromEntries(Object.entries(layout.hidden).filter(([c]) => c !== code)) };
}

/** Hides an item into `parent`, or shows it again (`null`). */
export function hideInto(layout: PrintLayout, code: string, parent: string | null): PrintLayout {
  const { [code]: _, ...hidden } = layout.hidden;
  return { ...layout, hidden: parent ? { ...hidden, [code]: parent } : hidden };
}

export function layoutPayload(layout: PrintLayout) {
  return { bundles: Object.entries(layout.hidden).map(([itemCode, parentCode]) => ({ itemCode, parentCode })) };
}

/** Same PDF? A parent without items prints like any other line. */
export function sameLayout(a: PrintLayout, b: PrintLayout): boolean {
  const key = (l: PrintLayout) => JSON.stringify(Object.entries(l.hidden).sort(([x], [y]) => (x < y ? -1 : 1)));
  return key(a) === key(b);
}

/** Exact quotient to 2 decimals, or null when it does not divide evenly. */
function perUnit(total: Money, qty: string): string | null {
  const q = toDec(qty);
  if (!q.gt(0)) return null;
  const unit = Money.of(toDec(total.toString()).div(q));
  return toDec(unit.toString()).times(q).eq(toDec(total.toString())) ? unit.toString() : null;
}

/** `price`/`disc` are null when the bundle has no exact unit price or a mixed discount. */
export type PrintRow<T extends PrintLine> = Omit<T, 'price' | 'disc'> & { price: string | null; disc: string | null };

/**
 * Lines as printed: hidden items are dropped and their amounts added to the parent, so the rows still
 * add up to the document's subtotal. The unit price is only printed when qty × price matches the amount.
 */
export function bundledLines<T extends PrintLine>(lines: T[], layout: PrintLayout): PrintRow<T>[] {
  return lines
    .filter((l) => !layout.hidden[l.itemCode])
    .map((l) => {
      const children = lines.filter((c) => layout.hidden[c.itemCode] === l.itemCode);
      if (children.length === 0) return l;
      const all = [l, ...children];
      const amount = Money.sum(all.map((x) => Money.of(x.amount)));
      if (all.every((x) => toDec(x.disc).eq(toDec(l.disc)))) {
        const price = perUnit(Money.sum(all.map((x) => Money.of(toDec(x.qty).times(toDec(x.price))))), l.qty);
        const exact = price !== null && Money.of(toDec(price).times(toDec(l.qty)).times(toDec(100).minus(toDec(l.disc))).div(100)).eq(amount);
        return { ...l, amount: amount.toString(), price: exact ? price : null };
      }
      return { ...l, amount: amount.toString(), price: perUnit(amount, l.qty), disc: null };
    });
}
