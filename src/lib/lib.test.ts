import { describe, expect, it } from 'vitest';
import { amountInWords, integerToWords } from './amountInWords';
import { compute, round } from './calc';
import { formatInvoiceNo } from './invoiceNumber';
import { validate } from './validate';
import { createSampleInvoice } from '../sampleData';

describe('amount in words', () => {
  it('matches the sample', () => {
    expect(amountInWords(1800, 'USD')).toBe('USD. ONE THOUSAND EIGHT HUNDRED ONLY');
  });
  it('handles cents', () => {
    expect(amountInWords(1800.5, 'USD')).toBe('USD. ONE THOUSAND EIGHT HUNDRED AND FIFTY CENTS ONLY');
    expect(amountInWords(0.05, 'USD')).toBe('USD. FIVE CENTS ONLY');
  });
  it('uses international numbering', () => {
    expect(integerToWords(1234567)).toBe('ONE MILLION TWO HUNDRED AND THIRTY-FOUR THOUSAND FIVE HUNDRED AND SIXTY-SEVEN');
    expect(integerToWords(100000)).toBe('ONE HUNDRED THOUSAND');
    expect(integerToWords(2000000000)).toBe('TWO BILLION');
  });
  it('supports other currencies', () => {
    expect(amountInWords(105, 'INR')).toBe('INR. ONE HUNDRED AND FIVE ONLY');
    expect(amountInWords(10.25, 'AED')).toBe('AED. TEN AND TWENTY-FIVE FILS ONLY');
    expect(amountInWords(10.1, 'GBP')).toBe('GBP. TEN AND TEN PENCE ONLY');
  });
});

describe('calculations (sample data)', () => {
  const c = compute(createSampleInvoice());
  it('computes line items', () => {
    expect(c.items[0].qty).toBe(1050);
    expect(c.items[0].amount).toBe(1575);
    expect(c.items[1].qty).toBe(150);
    expect(c.items[1].amount).toBe(225);
  });
  it('computes totals and marks', () => {
    expect(c.totalPackages).toBe(400);
    expect(c.totalNet).toBe(1200);
    expect(c.totalAmount).toBe(1800);
    expect(c.marks).toEqual(['01', 'TO', '400', 'PACKAGES']);
  });
  it('supports per-kg rates', () => {
    const d = createSampleInvoice();
    d.rateBasis = 'kg';
    d.items[0].rate = '1.5';
    expect(compute(d).items[0].amount).toBe(1575);
  });
  it('rounds money half-up', () => {
    expect(round(1.005, 2)).toBe(1.01);
  });
});

describe('invoice number', () => {
  it('formats the default pattern', () => {
    expect(formatInvoiceNo('SIPL/{seq:3}/{yy}', 1, '2026-11-24')).toBe('SIPL/001/26');
  });
  it('supports financial year', () => {
    expect(formatInvoiceNo('{fy}/{seq:4}', 12, '2027-02-10')).toBe('26-27/0012');
  });
});

describe('validation', () => {
  it('passes the sample', () => {
    expect(validate(createSampleInvoice())).toEqual([]);
  });
  it('requires gross weight and rejects gross < net', () => {
    const d = createSampleInvoice();
    d.items[0].grossPerPkg = '';
    expect(validate(d).some((m) => m.includes('gross weight per package is required'))).toBe(true);
    d.items[0].grossPerPkg = '2';
    expect(validate(d).some((m) => m.includes('cannot be less than net'))).toBe(true);
  });
  it('rejects empty item rows', () => {
    const d = createSampleInvoice();
    d.items.push({ id: 'x', description: '', hsCode: '', packages: '', netPerPkg: '', grossPerPkg: '', rate: '' });
    expect(validate(d).some((m) => m.includes('is empty'))).toBe(true);
  });
});
