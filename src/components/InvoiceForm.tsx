import type { Clause, Currency, DocMode, InvoiceData, RateBasis } from '../types';
import type { Calc } from '../lib/calc';
import { CURRENCIES, uid } from '../lib/format';
import { formatInvoiceNo } from '../lib/invoiceNumber';
import { Area, Check, Input, Section, Select, btn } from './ui';
import { ImagePicker } from './ImagePicker';
import { ItemsEditor } from './ItemsEditor';
import { useState } from 'react';

type SetData = (fn: (d: InvoiceData) => InvoiceData) => void;

const COUNTRIES = ['INDIA', 'U.A.E', 'SAUDI ARABIA', 'QATAR', 'KUWAIT', 'OMAN', 'BAHRAIN', 'U.K', 'U.S.A', 'GERMANY', 'NETHERLANDS', 'SINGAPORE', 'MALAYSIA', 'BANGLADESH', 'NEPAL', 'SRI LANKA', 'AUSTRALIA', 'CANADA'];
const INCOTERMS = ['', 'EXW', 'FCA', 'FOB', 'CFR', 'CNF', 'CIF', 'CPT', 'CIP', 'DAP', 'DDP'];
const PAYMENT = ['DP', 'DA', 'LC', 'TT', 'ADVANCE', 'CAD'];

export function InvoiceForm({ data, calc, setData }: { data: InvoiceData; calc: Calc; setData: SetData }) {
  const set = <K extends keyof InvoiceData>(k: K, v: InvoiceData[K]) => setData((d) => ({ ...d, [k]: v }));
  const setExporter = (patch: Partial<InvoiceData['exporter']>) => setData((d) => ({ ...d, exporter: { ...d.exporter, ...patch } }));
  const [locked, setLocked] = useState(true);

  const toggleLock = () => {
    if (locked) {
      if (window.confirm('Unlock exporter details for editing? These normally stay fixed.')) setLocked(false);
    } else {
      setLocked(true);
    }
  };

  const applyNumber = () =>
    setData((d) => ({ ...d, invoiceNo: formatInvoiceNo(d.numberPattern, d.nextSeq, d.invoiceDate), nextSeq: d.nextSeq + 1 }));

  const updateClause = (id: string, patch: Partial<Clause>) =>
    setData((d) => ({ ...d, clauses: d.clauses.map((k) => (k.id === id ? { ...k, ...patch } : k)) }));

  return (
    <div className="grid gap-4">
      <datalist id="countries">
        {COUNTRIES.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>

      <Section title="Document and invoice number">
        <Select
          label="Document type"
          value={data.mode}
          onChange={(v) => set('mode', v as DocMode)}
          options={[
            { value: 'combined', label: 'Invoice cum packing list' },
            { value: 'invoice', label: 'Commercial invoice only' },
            { value: 'packing', label: 'Packing list only' },
          ]}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Invoice no." value={data.invoiceNo} onChange={(v) => set('invoiceNo', v)} />
          <Input label="Invoice date" type="date" value={data.invoiceDate} onChange={(v) => set('invoiceDate', v)} hint="Printed as DD.MM.YYYY" />
        </div>
        <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-[1fr_8rem_auto]">
          <Input label="Number pattern" value={data.numberPattern} onChange={(v) => set('numberPattern', v)} hint="Tokens: {seq:3}  {yy}  {yyyy}  {fy}" />
          <Input label="Next sequence" numeric value={String(data.nextSeq)} onChange={(v) => set('nextSeq', Math.max(1, Math.floor(Number(v) || 1)))} />
          <button type="button" className={btn.secondary} onClick={applyNumber}>
            Use pattern
          </button>
        </div>
      </Section>

      <Section
        title="Exporter"
        defaultOpen={false}
        aside={
          <button type="button" className={btn.secondary} onClick={toggleLock}>
            {locked ? 'Unlock to edit' : 'Lock'}
          </button>
        }
      >
        <Input label="Company name" value={data.exporter.name} disabled={locked} onChange={(v) => setExporter({ name: v })} />
        <Area label="Address" rows={4} value={data.exporter.address} disabled={locked} onChange={(v) => setExporter({ address: v })} hint="One line per row, as printed" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="IEC number" value={data.exporter.iec} disabled={locked} onChange={(v) => setExporter({ iec: v })} />
          <Input label="GSTIN" value={data.exporter.gstin} disabled={locked} onChange={(v) => setExporter({ gstin: v })} hint="Printed under the IEC when filled" />
        </div>
        <Area label="Bank details" rows={4} value={data.exporter.bankDetails} disabled={locked} onChange={(v) => setExporter({ bankDetails: v })} placeholder={'BANK NAME\nA/C NO.\nIFSC / SWIFT'} />
        <Check label="Print bank details in the footer" checked={data.showBank} onChange={(v) => set('showBank', v)} />
        <ImagePicker label="Logo or stamp (PNG or JPG)" value={data.stampImage} onChange={(v) => set('stampImage', v)} />
        <ImagePicker label="Signature (PNG or JPG)" value={data.signatureImage} onChange={(v) => set('signatureImage', v)} />
      </Section>

      <Section title="Parties">
        <Area label="Consignee" rows={4} value={data.consignee} onChange={(v) => set('consignee', v)} />
        <Check label="Notify party is the same as consignee" checked={data.notifySame} onChange={(v) => set('notifySame', v)} />
        {!data.notifySame && <Area label="Notify party" rows={4} value={data.notifyParty} onChange={(v) => set('notifyParty', v)} />}
        <Area label="Buyer (if other than consignee)" rows={3} value={data.buyer} onChange={(v) => set('buyer', v)} />
        <Area label="Other details" rows={2} value={data.otherDetails} onChange={(v) => set('otherDetails', v)} placeholder="PO number, LC number, buyer order and date" />
      </Section>

      <Section title="Shipment">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Country of origin of goods" list="countries" value={data.countryOrigin} onChange={(v) => set('countryOrigin', v)} />
          <Input label="Country of final destination" list="countries" value={data.countryDest} onChange={(v) => set('countryDest', v)} />
          <Input label="Vessel / flight no." value={data.vessel} onChange={(v) => set('vessel', v)} />
          <Input label="AWB / BL no." value={data.awb} onChange={(v) => set('awb', v)} />
          <Input label="Port of loading" value={data.portLoading} onChange={(v) => set('portLoading', v)} />
          <Input label="Port of discharge" value={data.portDischarge} onChange={(v) => set('portDischarge', v)} />
          <Input label="Final destination" value={data.finalDestination} onChange={(v) => set('finalDestination', v)} />
        </div>
      </Section>

      <Section title="Terms and currency">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select label="Incoterm" value={data.incoterm} onChange={(v) => set('incoterm', v)} options={INCOTERMS.map((t) => ({ value: t, label: t || 'None' }))} />
          <Select label="Payment term" value={data.paymentTerm} onChange={(v) => set('paymentTerm', v)} options={PAYMENT.map((t) => ({ value: t, label: t }))} />
          <Select label="Currency" value={data.currency} onChange={(v) => set('currency', v as Currency)} options={CURRENCIES.map((c) => ({ value: c, label: c }))} />
          <Select
            label="Rate basis"
            value={data.rateBasis}
            onChange={(v) => set('rateBasis', v as RateBasis)}
            options={[
              { value: 'package', label: 'Per package' },
              { value: 'kg', label: 'Per kg' },
            ]}
          />
          <Input label="Package unit" value={data.packageUnit} onChange={(v) => set('packageUnit', v)} hint="Shown in the packing table heading, e.g. BOXES, BAGS" />
        </div>
      </Section>

      <Section title="Items">
        <ItemsEditor data={data} calc={calc} setData={setData} />
        <Area
          label="Marks & Nos. override"
          rows={4}
          value={data.marksOverride}
          onChange={(v) => set('marksOverride', v)}
          placeholder={calc.marks.join('\n')}
          hint="Leave empty to print 01 TO total packages automatically."
        />
      </Section>

      <Section title="Declarations">
        {data.clauses.map((k) => (
          <div key={k.id} className="rounded-md border border-ink-100 bg-ink-50 p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <Check label={k.label} checked={k.enabled} onChange={(v) => updateClause(k.id, { enabled: v })} />
              <button type="button" className={btn.danger} onClick={() => setData((d) => ({ ...d, clauses: d.clauses.filter((x) => x.id !== k.id) }))}>
                Delete
              </button>
            </div>
            <Area label="Printed text" rows={2} value={k.text} onChange={(v) => updateClause(k.id, { text: v })} />
          </div>
        ))}
        <div>
          <button
            type="button"
            className={btn.secondary}
            onClick={() => setData((d) => ({ ...d, clauses: [...d.clauses, { id: uid(), label: 'Custom clause', text: '', enabled: true }] }))}
          >
            Add clause
          </button>
        </div>
        <div className="rounded-md border border-ink-100 bg-ink-50 p-3">
          <Check
            className="mb-2"
            label="True-and-correct declaration (footer, left)"
            checked={data.footerDeclaration.enabled}
            onChange={(v) => set('footerDeclaration', { ...data.footerDeclaration, enabled: v })}
          />
          <Area label="Printed text" rows={3} value={data.footerDeclaration.text} onChange={(v) => set('footerDeclaration', { ...data.footerDeclaration, text: v })} />
        </div>
      </Section>
    </div>
  );
}
