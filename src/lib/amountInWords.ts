import type { Currency } from '../types';

const ONES = [
  '', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN',
  'ELEVEN', 'TWELVE', 'THIRTEEN', 'FOURTEEN', 'FIFTEEN', 'SIXTEEN', 'SEVENTEEN', 'EIGHTEEN', 'NINETEEN',
];
const TENS = ['', '', 'TWENTY', 'THIRTY', 'FORTY', 'FIFTY', 'SIXTY', 'SEVENTY', 'EIGHTY', 'NINETY'];
const SCALES: [number, string][] = [
  [1e12, 'TRILLION'],
  [1e9, 'BILLION'],
  [1e6, 'MILLION'],
  [1e3, 'THOUSAND'],
];

const MINOR_UNIT: Record<Currency, string> = {
  USD: 'CENTS',
  EUR: 'CENTS',
  AED: 'FILS',
  GBP: 'PENCE',
  INR: 'PAISE',
};

function below100(n: number): string {
  if (n < 20) return ONES[n];
  const t = TENS[Math.floor(n / 10)];
  const o = ONES[n % 10];
  return o ? `${t}-${o}` : t;
}

function below1000(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  if (!h) return below100(r);
  return r ? `${ONES[h]} HUNDRED AND ${below100(r)}` : `${ONES[h]} HUNDRED`;
}

/** International numbering (thousand, million, billion, trillion). */
export function integerToWords(n: number): string {
  if (n === 0) return 'ZERO';
  const out: string[] = [];
  let rem = n;
  for (const [value, name] of SCALES) {
    if (rem >= value) {
      out.push(`${below1000(Math.floor(rem / value))} ${name}`);
      rem = rem % value;
    }
  }
  if (rem > 0) {
    if (out.length && rem < 100) out.push('AND');
    out.push(below1000(rem));
  }
  return out.join(' ');
}

/** e.g. USD. ONE THOUSAND EIGHT HUNDRED ONLY */
export function amountInWords(amount: number, currency: Currency): string {
  const totalMinor = Math.round(Number((amount * 100).toPrecision(15)));
  const major = Math.floor(totalMinor / 100);
  const minor = totalMinor % 100;
  let body: string;
  if (major === 0 && minor > 0) body = `${integerToWords(minor)} ${MINOR_UNIT[currency]}`;
  else if (minor > 0) body = `${integerToWords(major)} AND ${integerToWords(minor)} ${MINOR_UNIT[currency]}`;
  else body = integerToWords(major);
  return `${currency}. ${body} ONLY`;
}
