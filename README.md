# Export Invoice Generator: Phase 1 (core invoice engine)

React + TypeScript + Vite + Tailwind + @react-pdf/renderer. Runs fully in the browser; no backend yet.

## Run
```bash
npm install
npm run dev        # http://localhost:5173
npm test           # calculations, amount in words, numbering, validation
npm run build      # typecheck + production build
npm run render-sample [combined|invoice|packing] [extraItems]   # writes /tmp/sample-*.pdf
```

## Structure
```
src/
  App.tsx                    layout, validation gate, Download PDF
  types.ts                   InvoiceData and friends
  sampleData.ts              sample invoice + default declaration clauses
  lib/calc.ts                quantity, amount, weights, totals, Marks & Nos.
  lib/amountInWords.ts       international numbering, cents, 5 currencies
  lib/invoiceNumber.ts       pattern tokens {seq:N} {yy} {yyyy} {fy}
  lib/validate.ts            required fields, gross >= net, no empty rows
  lib/format.ts              3-decimal weights, 2-decimal money, DD.MM.YYYY
  pdf/InvoicePdf.tsx         the A4 document
  components/                form, items editor, live preview, UI kit
scripts/renderSample.tsx     renders sample PDFs from Node for layout checks
```

## Verify the PDF against your sample
1. Open the app. The form is pre-filled; the preview shows the invoice.
2. Totals row: 400 packages, 1200.000 net, 1800.00 amount.
3. Amount in words reads `USD. ONE THOUSAND EIGHT HUNDRED ONLY`.
4. Goods rows: 350 / 1050.000 / 4.50 / 1575.00 and 50 / 150.000 / 4.50 / 225.00.
5. Marks & No. shows 01 / TO / 400 / PACKAGES in one tall merged cell.
6. Ten ruled rows in the goods table (2 items + 8 blank). Add items: blanks shrink, page height holds until 10 items.
7. Clear a gross weight: Download PDF disables and the issue is listed.
8. Add 14 items: the PDF flows to page 2 with the border repeated and "Page x of y".
9. Switch Document type to Packing list only / Commercial invoice only.
10. Switch rate basis to per kg and currency to AED: headers and words (`AED. ... FILS`) follow.
