import type { FieldEvent } from '../logic/types';

/** View-model shapes shared by several legacy pages. */
export interface StatCard {
  label: string;
  value: string;
  note?: string;
}

export interface SelectOption {
  value: string;
  label: string;
}

export interface DoNewLine {
  idx: number;
  name: string;
  code: string;
  uom: string;
  qtySo: string;
  ship: number;
  over: boolean;
  rowStyle: string;
  shipStyle: string;
  warn: string;
  onShip: (e: FieldEvent) => void;
}

export interface InvNewLine {
  name: string;
  code: string;
  qty: string;
  price: string;
  disc: string;
  subtotal: string;
  rowStyle: string;
}
