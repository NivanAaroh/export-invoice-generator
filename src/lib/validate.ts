import type { InvoiceData } from '../types';
import { num } from './calc';

export function validate(d: InvoiceData): string[] {
  const e: string[] = [];
  const req = (v: string, msg: string) => {
    if (!v.trim()) e.push(msg);
  };
  req(d.invoiceNo, 'Invoice number is required.');
  req(d.invoiceDate, 'Invoice date is required.');
  req(d.exporter.name, 'Exporter name is required.');
  req(d.exporter.address, 'Exporter address is required.');
  req(d.consignee, 'Consignee is required.');
  if (!d.notifySame) req(d.notifyParty, 'Notify party is required (or tick "Same as consignee").');
  req(d.countryOrigin, 'Country of origin is required.');
  req(d.countryDest, 'Country of final destination is required.');
  req(d.portLoading, 'Port of loading is required.');
  req(d.portDischarge, 'Port of discharge is required.');
  req(d.finalDestination, 'Final destination is required.');
  req(d.paymentTerm, 'Payment term is required.');

  if (d.items.length === 0) e.push('Add at least one item.');
  d.items.forEach((it, idx) => {
    const n = idx + 1;
    const blank = [it.description, it.hsCode, it.packages, it.netPerPkg, it.grossPerPkg, it.rate].every((v) => !v.trim());
    if (blank) {
      e.push(`Item ${n} is empty. Fill it in or remove it.`);
      return;
    }
    if (!it.description.trim()) e.push(`Item ${n}: description is required.`);
    if (num(it.packages) <= 0) e.push(`Item ${n}: number of packages must be greater than 0.`);
    if (num(it.netPerPkg) <= 0) e.push(`Item ${n}: net weight per package must be greater than 0.`);
    if (num(it.grossPerPkg) <= 0) e.push(`Item ${n}: gross weight per package is required.`);
    else if (num(it.grossPerPkg) < num(it.netPerPkg)) e.push(`Item ${n}: gross weight cannot be less than net weight.`);
    if (num(it.rate) <= 0) e.push(`Item ${n}: rate must be greater than 0.`);
  });
  return e;
}
