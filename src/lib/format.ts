import type { Currency } from '../types';

export const CURRENCIES: Currency[] = ['USD', 'EUR', 'AED', 'GBP', 'INR'];

/** One rule everywhere: weights to 3 decimals, money to 2 decimals. */
export const fmtWeight = (n: number): string => n.toFixed(3);
export const fmtMoney = (n: number): string => n.toFixed(2);

export const pad2 = (n: number | string): string => String(n).padStart(2, '0');

export function todayISO(): string {
  const t = new Date();
  return `${t.getFullYear()}-${pad2(t.getMonth() + 1)}-${pad2(t.getDate())}`;
}

/** yyyy-mm-dd -> DD.MM.YYYY */
export function fmtDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return y && m && d ? `${d}.${m}.${y}` : '';
}

/** Keeps digits and a single decimal point only. */
export function sanitizeNumber(v: string): string {
  const c = v.replace(/[^0-9.]/g, '');
  const i = c.indexOf('.');
  return i === -1 ? c : c.slice(0, i + 1) + c.slice(i + 1).replace(/\./g, '');
}

export const uid = (): string => Math.random().toString(36).slice(2, 9);
