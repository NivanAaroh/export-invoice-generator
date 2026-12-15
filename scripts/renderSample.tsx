import { renderToFile } from '@react-pdf/renderer';
import { InvoicePdf } from '../src/pdf/InvoicePdf';
import { createSampleInvoice } from '../src/sampleData';
import { uid } from '../src/lib/format';

const mode = process.argv[2] ?? 'combined';
const extra = Number(process.argv[3] ?? 0);
const d = createSampleInvoice();
d.mode = mode as typeof d.mode;
for (let i = 0; i < extra; i++) {
  d.items.push({ id: uid(), description: `EXTRA ITEM ${i + 1}`, hsCode: '0703', packages: '10', netPerPkg: '3', grossPerPkg: '3.25', rate: '4.50' });
}
await renderToFile(<InvoicePdf data={d} />, `/tmp/sample-${mode}-${extra}.pdf`);
console.log('written');
