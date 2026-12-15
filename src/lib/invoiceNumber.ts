/**
 * Pattern tokens:
 *   {seq}   or {seq:N}  sequence number, zero padded to N digits
 *   {yy}    2-digit calendar year      {yyyy}  4-digit calendar year
 *   {fy}    Indian financial year, e.g. 26-27 (April to March)
 */
export function formatInvoiceNo(pattern: string, seq: number, dateISO: string): string {
  const [ys, ms] = dateISO.split('-');
  const year = Number(ys) || new Date().getFullYear();
  const month = Number(ms) || 1;
  const fyStart = month >= 4 ? year : year - 1;
  const yy = (n: number) => String(n % 100).padStart(2, '0');
  return pattern
    .replace(/\{seq(?::(\d+))?\}/g, (_m, w) => String(seq).padStart(Number(w) || 0, '0'))
    .replace(/\{yyyy\}/g, String(year))
    .replace(/\{yy\}/g, yy(year))
    .replace(/\{fy\}/g, `${yy(fyStart)}-${yy(fyStart + 1)}`);
}
