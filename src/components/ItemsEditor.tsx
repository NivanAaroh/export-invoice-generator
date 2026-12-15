import type { InvoiceData, Item } from '../types';
import type { Calc } from '../lib/calc';
import { fmtMoney, fmtWeight, uid } from '../lib/format';
import { Input, btn } from './ui';

export function ItemsEditor({ data, calc, setData }: { data: InvoiceData; calc: Calc; setData: (fn: (d: InvoiceData) => InvoiceData) => void }) {
  const update = (id: string, patch: Partial<Item>) =>
    setData((d) => ({ ...d, items: d.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) }));
  const remove = (id: string) => setData((d) => ({ ...d, items: d.items.filter((i) => i.id !== id) }));
  const duplicate = (id: string) =>
    setData((d) => {
      const idx = d.items.findIndex((i) => i.id === id);
      const copy = { ...d.items[idx], id: uid() };
      const items = [...d.items];
      items.splice(idx + 1, 0, copy);
      return { ...d, items };
    });
  const add = () =>
    setData((d) => ({
      ...d,
      items: [...d.items, { id: uid(), description: '', hsCode: '', packages: '', netPerPkg: '', grossPerPkg: '', rate: '' }],
    }));
  const perKg = data.rateBasis === 'kg';

  return (
    <div className="grid gap-4">
      {data.items.map((it, idx) => {
        const c = calc.items[idx];
        return (
          <div key={it.id} className="rounded-md border border-ink-100 bg-ink-50 p-3">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-ink-700">Item {idx + 1}</span>
              <div className="flex gap-2">
                <button type="button" className={btn.secondary} onClick={() => duplicate(it.id)}>
                  Duplicate
                </button>
                <button type="button" className={btn.danger} onClick={() => remove(it.id)} disabled={data.items.length === 1}>
                  Remove
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
              <Input className="col-span-2 sm:col-span-4" label="Description of goods" value={it.description} onChange={(v) => update(it.id, { description: v })} />
              <Input className="col-span-2" label="HS code" value={it.hsCode} onChange={(v) => update(it.id, { hsCode: v })} />
              <Input className="sm:col-span-2" label="No. of packages" numeric value={it.packages} onChange={(v) => update(it.id, { packages: v })} />
              <Input className="sm:col-span-1" label="Net kg / pkg" numeric value={it.netPerPkg} onChange={(v) => update(it.id, { netPerPkg: v })} />
              <Input className="sm:col-span-1" label="Gross kg / pkg" numeric value={it.grossPerPkg} onChange={(v) => update(it.id, { grossPerPkg: v })} />
              <Input className="col-span-2 sm:col-span-2" label={`Rate ${data.currency} per ${perKg ? 'kg' : 'package'}`} numeric value={it.rate} onChange={(v) => update(it.id, { rate: v })} />
            </div>
            <p className="mt-3 text-sm text-ink-500">
              Quantity <b className="text-ink-900">{fmtWeight(c.qty)} kg</b> · Gross <b className="text-ink-900">{fmtWeight(c.gross)} kg</b> · Amount{' '}
              <b className="text-ink-900">
                {data.currency} {fmtMoney(c.amount)}
              </b>
            </p>
          </div>
        );
      })}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" className={btn.secondary} onClick={add}>
          Add item
        </button>
        <p className="text-sm text-ink-700">
          {calc.totalPackages} packages · {fmtWeight(calc.totalNet)} kg net · {fmtWeight(calc.totalGross)} kg gross ·{' '}
          <b>
            {data.currency} {fmtMoney(calc.totalAmount)}
          </b>
        </p>
      </div>
    </div>
  );
}
