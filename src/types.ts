export type Currency = 'USD' | 'EUR' | 'AED' | 'GBP' | 'INR';
export type RateBasis = 'package' | 'kg';
export type DocMode = 'combined' | 'invoice' | 'packing';

/** Numeric inputs are kept as strings so the user can type freely; calc.ts parses them. */
export interface Item {
  id: string;
  description: string;
  hsCode: string;
  packages: string;
  netPerPkg: string;
  grossPerPkg: string;
  rate: string;
}

export interface Clause {
  id: string;
  label: string;
  text: string;
  enabled: boolean;
}

export interface Exporter {
  name: string;
  address: string;
  iec: string;
  gstin: string;
  bankDetails: string;
}

export interface InvoiceData {
  mode: DocMode;
  exporter: Exporter;
  showBank: boolean;
  stampImage: string;
  signatureImage: string;

  invoiceNo: string;
  invoiceDate: string; // ISO yyyy-mm-dd, printed as DD.MM.YYYY
  numberPattern: string;
  nextSeq: number;

  otherDetails: string;
  buyer: string;
  consignee: string;
  notifySame: boolean;
  notifyParty: string;

  countryOrigin: string;
  countryDest: string;
  vessel: string;
  awb: string;
  portLoading: string;
  portDischarge: string;
  finalDestination: string;

  incoterm: string;
  paymentTerm: string;
  currency: Currency;
  rateBasis: RateBasis;
  packageUnit: string;

  items: Item[];
  marksOverride: string;

  clauses: Clause[];
  footerDeclaration: { enabled: boolean; text: string };
}
