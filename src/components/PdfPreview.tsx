import { useEffect, useMemo, useRef } from 'react';
import { usePDF } from '@react-pdf/renderer';
import type { InvoiceData } from '../types';
import { InvoicePdf } from '../pdf/InvoicePdf';

export function PdfPreview({ data }: { data: InvoiceData }) {
  const doc = useMemo(() => <InvoicePdf data={data} />, [data]);
  const [instance, update] = usePDF({ document: doc });
  const lastUrl = useRef<string | null>(null);

  useEffect(() => {
    update(doc);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc]);

  if (instance.url) lastUrl.current = instance.url;
  const src = lastUrl.current;

  return (
    <div className="relative h-full w-full overflow-hidden rounded-lg border border-ink-200 bg-ink-100">
      {src ? (
        <iframe title="Invoice preview" src={`${src}#toolbar=0&navpanes=0&view=FitH`} className="h-full w-full" />
      ) : (
        <div className="flex h-full items-center justify-center text-sm text-ink-500">Building preview…</div>
      )}
      {instance.loading && src ? <div className="absolute right-3 top-3 rounded bg-ink-900/80 px-2 py-1 text-xs text-white">Updating…</div> : null}
      {instance.error ? <div className="absolute inset-x-3 bottom-3 rounded bg-red-600 p-2 text-sm text-white">Preview error: {String(instance.error)}</div> : null}
    </div>
  );
}
