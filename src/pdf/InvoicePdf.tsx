import type { ReactNode } from 'react';
import { Document, Image, Page, Text, View } from '@react-pdf/renderer';
import type { InvoiceData } from '../types';
import { compute, type Calc } from '../lib/calc';
import { amountInWords } from '../lib/amountInWords';
import { fmtDate, fmtMoney, fmtWeight } from '../lib/format';

// Layout constants (points). A4 = 595.28 x 841.89; page padding 20 on each side.
const W = 595.28 - 40;
const B = 0.7; // thin cell border
const ROW_H = 15.5;
const MIN_GOODS_ROWS = 10; // item rows + blank ruled rows, so page height stays fixed
const MIN_PACK_ROWS = 4;

const REG = 'Times-Roman';
const BOLD = 'Times-Bold';
const BOLD_ITALIC = 'Times-BoldItalic';

// react-pdf style objects are loosely typed here on purpose.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type S = any;

const U = (t: string | undefined): string => (t ?? '').toUpperCase();

/* ---------- small building blocks ---------- */

const Label = ({ children }: { children: string }) => (
  <Text style={{ fontFamily: BOLD, fontSize: 7.5, textDecoration: 'underline', marginBottom: 2 }}>{children}</Text>
);

const Data = ({ children, style }: { children: string; style?: S }) => (
  <Text style={[{ fontFamily: BOLD, fontSize: 8.5 }, style]}>{U(children)}</Text>
);

const Row = ({ children, style, last }: { children: ReactNode; style?: S; last?: boolean }) => (
  <View wrap={false} style={[{ flexDirection: 'row', borderBottomWidth: last ? 0 : B }, style]}>
    {children}
  </View>
);

const Cell = ({ w, children, style, last }: { w: number; children?: ReactNode; style?: S; last?: boolean }) => (
  <View style={[{ width: w, borderRightWidth: last ? 0 : B, padding: 3 }, style]}>{children}</View>
);

/* ---------- column geometry ---------- */

function goodsCols(packingOnly: boolean): number[] {
  const ratios = packingOnly ? [15, 7, 40, 16, 22] : [13, 6, 31, 11, 14, 11, 14];
  return ratios.map((r) => (W * r) / 100);
}

const titleFor = (mode: InvoiceData['mode']) =>
  mode === 'invoice' ? 'COMMERCIAL INVOICE' : mode === 'packing' ? 'PACKING LIST' : 'INVOICE CUM PACKING LIST';

/* ---------- zones ---------- */

function Header({ d }: { d: InvoiceData }) {
  const half = W / 2;
  const notify = d.notifySame ? d.consignee : d.notifyParty;
  const refLines = [`IEC NO. ${d.exporter.iec}`, d.exporter.gstin ? `GSTIN ${d.exporter.gstin}` : ''].filter(Boolean);
  return (
    <>
      <View style={{ borderBottomWidth: B, paddingVertical: 4, alignItems: 'center' }}>
        <Text style={{ fontFamily: BOLD, fontSize: 13 }}>{titleFor(d.mode)}</Text>
      </View>

      {/* 1a Exporter | 1b-1e */}
      <Row>
        <Cell w={half} style={{ minHeight: 100 }}>
          <Label>Exporter</Label>
          <Data>{d.exporter.name}</Data>
          <Data style={{ fontSize: 8, marginTop: 1 }}>{d.exporter.address}</Data>
        </Cell>
        <View style={{ width: half }}>
          <Row>
            <Cell w={half / 2} style={{ minHeight: 34 }}>
              <Label>Invoice No. & Date</Label>
              <Data>{d.invoiceNo}</Data>
              <Data>{fmtDate(d.invoiceDate)}</Data>
            </Cell>
            <Cell w={half / 2} last style={{ minHeight: 34 }}>
              <Label>Exporter's Ref.</Label>
              {refLines.map((l) => (
                <Data key={l}>{l}</Data>
              ))}
            </Cell>
          </Row>
          <Row style={{ minHeight: 30 }}>
            <Cell w={half} last>
              <Label>Other Details</Label>
              <Data style={{ fontSize: 8 }}>{d.otherDetails}</Data>
            </Cell>
          </Row>
          <View style={{ padding: 3, minHeight: 36 }}>
            <Text style={{ fontFamily: BOLD_ITALIC, fontSize: 7 }}>Buyer (if other than consignee)</Text>
            <Data style={{ fontSize: 8 }}>{d.buyer}</Data>
          </View>
        </View>
      </Row>

      {/* 2 Consignee | Notify */}
      <Row>
        <Cell w={half} style={{ minHeight: 52 }}>
          <Label>Consignee</Label>
          <Data style={{ fontSize: 8 }}>{d.consignee}</Data>
        </Cell>
        <Cell w={half} last style={{ minHeight: 52 }}>
          <Label>Notify Party</Label>
          <Data style={{ fontSize: 8 }}>{notify}</Data>
        </Cell>
      </Row>

      {/* 3 Country strip */}
      <Row>
        <Cell w={half} style={{ alignItems: 'center' }}>
          <Text style={{ fontFamily: REG, fontSize: 6.5 }}>Country of Origin of Goods</Text>
          <Data>{d.countryOrigin}</Data>
        </Cell>
        <Cell w={half} last style={{ alignItems: 'center' }}>
          <Text style={{ fontFamily: REG, fontSize: 6.5 }}>Country of Final Destination</Text>
          <Data>{d.countryDest}</Data>
        </Cell>
      </Row>

      {/* 4 Shipping grid | Terms */}
      <Row>
        <View style={{ width: half, borderRightWidth: B }}>
          <Row>
            <Cell w={half / 2} style={{ minHeight: 32 }}>
              <Label>Vessel / Flight No.</Label>
              <Data style={{ fontSize: 8 }}>{d.vessel}</Data>
              {d.awb ? <Data style={{ fontSize: 8 }}>{`AWB/BL NO. ${d.awb}`}</Data> : null}
            </Cell>
            <Cell w={half / 2} last style={{ minHeight: 32 }}>
              <Label>Port of Loading</Label>
              <Data style={{ fontSize: 8 }}>{d.portLoading}</Data>
            </Cell>
          </Row>
          <Row last>
            <Cell w={half / 2} style={{ minHeight: 32 }}>
              <Label>Port of Discharge</Label>
              <Data style={{ fontSize: 8 }}>{d.portDischarge}</Data>
            </Cell>
            <Cell w={half / 2} last style={{ minHeight: 32 }}>
              <Label>Final Destination</Label>
              <Data style={{ fontSize: 8 }}>{d.finalDestination}</Data>
            </Cell>
          </Row>
        </View>
        <View style={{ width: half, padding: 3 }}>
          <Label>Terms of delivery & payment:</Label>
          <Data style={{ textAlign: 'center', marginTop: 6 }}>
            {[d.incoterm, d.paymentTerm].filter(Boolean).join(' / ')}
          </Data>
        </View>
      </Row>
    </>
  );
}

function GoodsTable({ d, c }: { d: InvoiceData; c: Calc }) {
  const packingOnly = d.mode === 'packing';
  const cols = goodsCols(packingOnly);
  const unit = d.rateBasis === 'package' ? 'PKG' : 'KG';
  const heads = packingOnly
    ? ['Marks & No.', 'Sr. No.', 'Description of goods', 'No. of Pkgs.', 'Qnty in Kgs.']
    : [
        'Marks & No.',
        'Sr. No.',
        'Description of goods',
        'No. of Pkgs.',
        'Qnty in Kgs.',
        `Rate ${d.currency}/${unit}`,
        `Total Amount ${d.currency}`,
      ];
  const fillers = Math.max(0, MIN_GOODS_ROWS - c.items.length);
  const totalRows = c.items.length + fillers;
  const bodyCols = cols.slice(1);
  const bodyW = W - cols[0];

  const rowFor = (i: number) => {
    const it = c.items[i];
    const src = d.items[i];
    const isLast = i === totalRows - 1;
    const num = (t: string) => <Text style={{ fontFamily: BOLD, fontSize: 8.5, textAlign: 'right' }}>{t}</Text>;
    return (
      <View
        key={i}
        wrap={false}
        style={{ flexDirection: 'row', minHeight: ROW_H, borderBottomWidth: isLast ? 0 : B }}
      >
        <Cell w={bodyCols[0]} style={{ alignItems: 'center' }}>
          <Text style={{ fontFamily: BOLD, fontSize: 8.5 }}>{it ? String(i + 1) : ''}</Text>
        </Cell>
        <Cell w={bodyCols[1]} style={{ alignItems: 'center' }}>
          {it ? (
            <>
              <Data style={{ textAlign: 'center' }}>{src.description}</Data>
              {src.hsCode ? (
                <Text style={{ fontFamily: BOLD, fontSize: 7, textAlign: 'center' }}>{`HS CODE: ${U(src.hsCode)}`}</Text>
              ) : null}
            </>
          ) : null}
        </Cell>
        <Cell w={bodyCols[2]} style={{ paddingRight: 5 }}>
          {it ? num(String(it.packages)) : null}
        </Cell>
        <Cell w={bodyCols[3]} last={packingOnly} style={{ paddingRight: 5 }}>
          {it ? num(fmtWeight(it.qty)) : null}
        </Cell>
        {!packingOnly && (
          <>
            <Cell w={bodyCols[4]} style={{ paddingRight: 5 }}>
              {it ? num(fmtMoney(it.rate)) : null}
            </Cell>
            <Cell w={bodyCols[5]} last style={{ paddingRight: 5 }}>
              {it ? num(fmtMoney(it.amount)) : null}
            </Cell>
          </>
        )}
      </View>
    );
  };

  return (
    <>
      <Row style={{ minHeight: 26 }}>
        {heads.map((h, i) => (
          <Cell key={h} w={cols[i]} last={i === heads.length - 1} style={{ justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontFamily: BOLD, fontSize: 7.5, textAlign: 'center' }}>{h}</Text>
          </Cell>
        ))}
      </Row>
      <View style={{ flexDirection: 'row', borderBottomWidth: B }}>
        {/* Merged Marks & No. cell */}
        <View style={{ width: cols[0], borderRightWidth: B, alignItems: 'center', paddingTop: 8 }}>
          {c.marks.map((m, i) => (
            <Text key={i} style={{ fontFamily: BOLD, fontSize: 8.5, marginBottom: 2 }}>
              {U(m)}
            </Text>
          ))}
        </View>
        <View style={{ width: bodyW }}>{Array.from({ length: totalRows }, (_, i) => rowFor(i))}</View>
      </View>
    </>
  );
}

function PackingTable({ d, c }: { d: InvoiceData; c: Calc }) {
  const ratios = [7, 23, 17, 17, 18, 18];
  const cols = ratios.map((r) => (W * r) / 100);
  const heads = [
    'Sr. No.',
    `Packing Details (No. of ${d.packageUnit || 'Boxes'})`,
    'Nt. Wt./Bag/Box (kg)',
    'Gr. Wt./Bag/Box (kg)',
    'Net Wt. (kg)',
    'Gross Wt. (kg)',
  ];
  const fillers = Math.max(0, MIN_PACK_ROWS - c.items.length);
  const r = (t: string) => <Text style={{ fontFamily: BOLD, fontSize: 8.5, textAlign: 'right' }}>{t}</Text>;
  return (
    <>
      <Row style={{ minHeight: 24 }}>
        {heads.map((h, i) => (
          <Cell key={h} w={cols[i]} last={i === heads.length - 1} style={{ justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontFamily: BOLD, fontSize: 7.5, textAlign: 'center' }}>{h}</Text>
          </Cell>
        ))}
      </Row>
      {c.items.map((it, i) => (
        <Row key={i} style={{ minHeight: ROW_H }}>
          <Cell w={cols[0]} style={{ alignItems: 'center' }}>
            <Text style={{ fontFamily: BOLD, fontSize: 8.5 }}>{String(i + 1)}</Text>
          </Cell>
          <Cell w={cols[1]} style={{ paddingRight: 8 }}>{r(String(it.packages))}</Cell>
          <Cell w={cols[2]} style={{ paddingRight: 8 }}>{r(fmtWeight(it.netPerPkg))}</Cell>
          <Cell w={cols[3]} style={{ paddingRight: 8 }}>{r(fmtWeight(it.grossPerPkg))}</Cell>
          <Cell w={cols[4]} style={{ paddingRight: 8 }}>{r(fmtWeight(it.qty))}</Cell>
          <Cell w={cols[5]} last style={{ paddingRight: 8 }}>{r(fmtWeight(it.gross))}</Cell>
        </Row>
      ))}
      {Array.from({ length: fillers }, (_, i) => (
        <Row key={`f${i}`} style={{ minHeight: ROW_H }}>
          {cols.map((w, k) => (
            <Cell key={k} w={w} last={k === cols.length - 1} />
          ))}
        </Row>
      ))}
      <Row style={{ minHeight: ROW_H }}>
        <Cell w={cols[0]} style={{ alignItems: 'center' }}>
          <Text style={{ fontFamily: BOLD, fontSize: 8.5 }}>TOTAL</Text>
        </Cell>
        <Cell w={cols[1]} style={{ paddingRight: 8 }}>{r(String(c.totalPackages))}</Cell>
        <Cell w={cols[2]} />
        <Cell w={cols[3]} />
        <Cell w={cols[4]} style={{ paddingRight: 8 }}>{r(fmtWeight(c.totalNet))}</Cell>
        <Cell w={cols[5]} last style={{ paddingRight: 8 }}>{r(fmtWeight(c.totalGross))}</Cell>
      </Row>
    </>
  );
}

function Summary({ d, c }: { d: InvoiceData; c: Calc }) {
  const packingOnly = d.mode === 'packing';
  const cols = goodsCols(packingOnly);
  const leftW = cols[0] + cols[1] + cols[2];
  const r = (t: string) => <Text style={{ fontFamily: BOLD, fontSize: 8.5, textAlign: 'right' }}>{t}</Text>;
  return (
    <Row style={{ minHeight: 30 }}>
      <Cell w={leftW}>
        <Data>{`Net Wt. : ${fmtWeight(c.totalNet)} KGS`}</Data>
        <Data>{`Gross Wt. : ${fmtWeight(c.totalGross)} KGS`}</Data>
      </Cell>
      <Cell w={cols[3]} last={false} style={{ paddingRight: 5, justifyContent: 'center' }}>
        {r(String(c.totalPackages))}
      </Cell>
      <Cell w={cols[4]} last={packingOnly} style={{ paddingRight: 5, justifyContent: 'center' }}>
        {r(fmtWeight(c.totalNet))}
      </Cell>
      {!packingOnly && (
        <>
          <Cell w={cols[5]} style={{ justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontFamily: BOLD, fontSize: 8.5 }}>TOTAL</Text>
          </Cell>
          <Cell w={cols[6]} last style={{ paddingRight: 5, justifyContent: 'center' }}>
            {r(fmtMoney(c.totalAmount))}
          </Cell>
        </>
      )}
    </Row>
  );
}

function Footer({ d }: { d: InvoiceData }) {
  const leftW = W * 0.6;
  const rightW = W - leftW;
  const bank = d.showBank && d.exporter.bankDetails.trim();
  return (
    <Row last style={{ minHeight: 100, flexGrow: 1 }}>
      <Cell w={leftW} style={{ justifyContent: 'space-between' }}>
        <View>
          {d.footerDeclaration.enabled && (
            <Text style={{ fontFamily: BOLD, fontSize: 7.5 }}>{U(d.footerDeclaration.text)}</Text>
          )}
        </View>
        {bank ? (
          <View style={{ marginTop: 4 }}>
            <Label>Bank Details</Label>
            <Data style={{ fontSize: 7.5 }}>{d.exporter.bankDetails}</Data>
          </View>
        ) : null}
      </Cell>
      <Cell w={rightW} last style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontFamily: BOLD, fontSize: 8.5, textAlign: 'center' }}>{`FOR ${U(d.exporter.name)}`}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 44 }}>
          {d.stampImage ? <Image src={d.stampImage} style={{ height: 40, maxWidth: 80, objectFit: 'contain' }} /> : null}
          {d.signatureImage ? (
            <Image src={d.signatureImage} style={{ height: 40, maxWidth: 80, objectFit: 'contain', marginLeft: 4 }} />
          ) : null}
        </View>
        <Text style={{ fontFamily: BOLD, fontSize: 8, textAlign: 'center' }}>AUTHORISED SIGNATORY</Text>
      </Cell>
    </Row>
  );
}

/* ---------- document ---------- */

export function InvoicePdf({ data: d }: { data: InvoiceData }) {
  const c = compute(d);
  const showMoney = d.mode !== 'packing';
  const showPacking = d.mode !== 'invoice';
  const clauses = d.clauses.filter((k) => k.enabled && k.text.trim());

  return (
    <Document title={`${titleFor(d.mode)} ${d.invoiceNo}`} author={d.exporter.name} subject="Export documentation">
      <Page size="A4" style={{ padding: 20, paddingBottom: 26, fontFamily: REG, fontSize: 8, color: '#000' }}>
        {/* thick outer border, repeated on every page */}
        <View
          fixed
          style={{ position: 'absolute', top: 18, left: 18, right: 18, bottom: 18, borderWidth: 2, borderColor: '#000' }}
        />

        <Header d={d} />
        <GoodsTable d={d} c={c} />
        {showPacking && <PackingTable d={d} c={c} />}
        <Summary d={d} c={c} />

        {showMoney && (
          <View wrap={false} style={{ borderBottomWidth: B, padding: 3, flexDirection: 'row', alignItems: 'center' }}>
            <Text style={{ fontFamily: BOLD, fontSize: 7.5, textDecoration: 'underline', marginRight: 6 }}>Amount in words:</Text>
            <Data>{amountInWords(c.totalAmount, d.currency)}</Data>
          </View>
        )}

        {showMoney && clauses.length > 0 && (
          <View wrap={false} style={{ borderBottomWidth: B, padding: 3 }}>
            {clauses.map((k) => (
              <Text key={k.id} style={{ fontFamily: BOLD, fontSize: 7.5, marginBottom: 1.5 }}>
                {U(k.text)}
              </Text>
            ))}
          </View>
        )}

        <Footer d={d} />

        <Text
          fixed
          style={{ position: 'absolute', bottom: 21, right: 24, fontSize: 6, fontFamily: REG }}
          render={({ pageNumber, totalPages }) => (totalPages > 1 ? `Page ${pageNumber} of ${totalPages}` : '')}
        />
      </Page>
    </Document>
  );
}
