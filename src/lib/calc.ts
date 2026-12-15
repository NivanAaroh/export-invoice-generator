import type { InvoiceData, Item, RateBasis } from '../types';
import { pad2 } from './format';

export const num = (s: string): number => {
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : 0;
};

/** Round half-up to d decimals, safe against binary float noise (e.g. 1.005). */
export const round = (n: number, d: number): number => {
  const f = 10 ** d;
  return Math.round(Number((n * f).toPrecision(12))) / f;
};

export interface ItemCalc {
  packages: number;
  netPerPkg: number;
  grossPerPkg: number;
  rate: number;
  qty: number; // net kg
  gross: number; // gross kg
  amount: number;
}

export function calcItem(item: Item, basis: RateBasis): ItemCalc {
  const packages = num(item.packages);
  const netPerPkg = num(item.netPerPkg);
  const grossPerPkg = num(item.grossPerPkg);
  const rate = num(item.rate);
  const qty = round(packages * netPerPkg, 3);
  const gross = round(packages * grossPerPkg, 3);
  const amount = round(basis === 'package' ? packages * rate : qty * rate, 2);
  return { packages, netPerPkg, grossPerPkg, rate, qty, gross, amount };
}

export interface Calc {
  items: ItemCalc[];
  totalPackages: number;
  totalNet: number;
  totalGross: number;
  totalAmount: number;
  marks: string[];
}

export function compute(d: InvoiceData): Calc {
  const items = d.items.map((i) => calcItem(i, d.rateBasis));
  const totalPackages = items.reduce((s, i) => s + i.packages, 0);
  const totalNet = round(items.reduce((s, i) => s + i.qty, 0), 3);
  const totalGross = round(items.reduce((s, i) => s + i.gross, 0), 3);
  const totalAmount = round(items.reduce((s, i) => s + i.amount, 0), 2);
  const override = d.marksOverride.trim();
  const marks = override
    ? override.split('\n')
    : [pad2(1), 'TO', String(totalPackages), 'PACKAGES'];
  return { items, totalPackages, totalNet, totalGross, totalAmount, marks };
}
