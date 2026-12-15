import { useEffect, useMemo, useState } from 'react';
import { pdf } from '@react-pdf/renderer';
import { InvoiceForm } from './components/InvoiceForm';
import { PdfPreview } from './components/PdfPreview';
import { btn } from './components/ui';
import { InvoicePdf } from './pdf/InvoicePdf';
import { compute } from './lib/calc';
import { validate } from './lib/validate';
import { createSampleInvoice } from './sampleData';
import type { InvoiceData } from './types';

function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export default function App() {
  const [data, setData] = useState<InvoiceData>(() => createSampleInvoice());
  const [tab, setTab] = useState<'form' | 'preview'>('form');
  const [busy, setBusy] = useState(false);

  const calc = useMemo(() => compute(data), [data]);
  const errors = useMemo(() => validate(data), [data]);
  const previewData = useDebounced(data, 500);

  const download = async () => {
    if (errors.length) return;
    setBusy(true);
    try {
      const blob = await pdf(<InvoicePdf data={data} />).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${data.invoiceNo.replace(/[^A-Za-z0-9._-]+/g, '-') || 'invoice'}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    if (window.confirm('Reset the form to the sample invoice? Your changes will be lost.')) setData(createSampleInvoice());
  };

  const tabCls = (active: boolean) =>
    `flex-1 py-2 text-sm font-medium ${active ? 'border-b-2 border-brand-600 text-brand-700' : 'text-ink-500'}`;

  return (
    <div className="flex h-full flex-col">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 bg-white px-4 py-3">
        <div>
          <h1 className="text-lg font-semibold">Export invoice generator</h1>
          <p className="text-xs text-ink-500">Invoice cum packing list · A4 PDF</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className={btn.secondary} onClick={reset}>
            Reset to sample
          </button>
          <button type="button" className={btn.primary} onClick={download} disabled={busy || errors.length > 0} title={errors.length ? 'Fix the issues listed in the form first' : undefined}>
            {busy ? 'Preparing…' : 'Download PDF'}
          </button>
        </div>
      </header>

      <div className="flex border-b border-ink-100 bg-white lg:hidden">
        <button type="button" className={tabCls(tab === 'form')} onClick={() => setTab('form')}>
          Form
        </button>
        <button type="button" className={tabCls(tab === 'preview')} onClick={() => setTab('preview')}>
          Preview
        </button>
      </div>

      <main className="grid min-h-0 flex-1 lg:grid-cols-2">
        <div className={`min-h-0 overflow-y-auto p-4 ${tab === 'form' ? 'block' : 'hidden'} lg:block`}>
          {errors.length > 0 && (
            <div role="alert" className="mb-4 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
              <p className="mb-1 font-semibold">
                {errors.length} {errors.length === 1 ? 'issue' : 'issues'} to fix before you can download:
              </p>
              <ul className="list-disc pl-5">
                {errors.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </div>
          )}
          <InvoiceForm data={data} calc={calc} setData={setData} />
        </div>
        <div className={`min-h-0 p-4 ${tab === 'preview' ? 'block' : 'hidden'} h-[calc(100vh-7rem)] lg:block lg:h-auto`}>
          <PdfPreview data={previewData} />
          <p className="mt-2 text-xs text-ink-500 lg:hidden">If the preview stays blank on your phone, use Download PDF.</p>
        </div>
      </main>
    </div>
  );
}
