import type { Clause, InvoiceData } from './types';
import { formatInvoiceNo } from './lib/invoiceNumber';
import { todayISO, uid } from './lib/format';

export const DEFAULT_PATTERN = 'SIPL/{seq:3}/{yy}';

export const defaultClauses = (): Clause[] => [
  {
    id: 'drawback',
    label: 'Drawback scheme',
    text: 'WE INTEND TO CLAIM DUTY DRAWBACK UNDER THE DRAWBACK SCHEME. SCHEME CODE: ',
    enabled: true,
  },
  {
    id: 'rodtep',
    label: 'RoDTEP',
    text: 'WE INTEND TO CLAIM REWARDS UNDER THE RoDTEP SCHEME.',
    enabled: true,
  },
  {
    id: 'lut',
    label: 'LUT (without payment of IGST)',
    text: 'SUPPLY MEANT FOR EXPORT UNDER LUT WITHOUT PAYMENT OF IGST.',
    enabled: true,
  },
  {
    id: 'igst',
    label: 'With payment of IGST',
    text: 'SUPPLY MEANT FOR EXPORT ON PAYMENT OF IGST.',
    enabled: false,
  },
];

export function createSampleInvoice(): InvoiceData {
  const date = todayISO();
  return {
    mode: 'combined',
    exporter: {
      name: 'YOUR COMPANY NAME PVT. LTD.',
      address: 'FLOOR / OFFICE NO., BUILDING NAME\nPLOT NO., SECTOR, AREA\nCITY, STATE - PIN CODE\nINDIA',
      iec: 'ABGCS1738P',
      gstin: '',
      bankDetails: '',
    },
    showBank: false,
    stampImage: '',
    signatureImage: '',

    invoiceNo: formatInvoiceNo(DEFAULT_PATTERN, 1, date),
    invoiceDate: date,
    numberPattern: DEFAULT_PATTERN,
    nextSeq: 2,

    otherDetails: '',
    buyer: '',
    consignee: 'Z I N FOODSTUFF TRADING L.L.C\nSHOP NO., MARKET NAME\nDUBAI, U.A.E',
    notifySame: true,
    notifyParty: '',

    countryOrigin: 'INDIA',
    countryDest: 'U.A.E',
    vessel: '',
    awb: '',
    portLoading: 'SAHARA AIRPORT',
    portDischarge: 'ABU DHABI',
    finalDestination: 'ABU DHABI',

    incoterm: 'CNF',
    paymentTerm: 'DP',
    currency: 'USD',
    rateBasis: 'package',
    packageUnit: 'BOXES',

    items: [
      { id: uid(), description: 'SMALL ONION', hsCode: '', packages: '350', netPerPkg: '3', grossPerPkg: '3.25', rate: '4.50' },
      { id: uid(), description: 'AMLA', hsCode: '', packages: '50', netPerPkg: '3', grossPerPkg: '3.25', rate: '4.50' },
    ],
    marksOverride: '',

    clauses: defaultClauses(),
    footerDeclaration: {
      enabled: true,
      text: 'WE DECLARE THAT THIS INVOICE SHOWS THE ACTUAL PRICE OF THE GOODS DESCRIBED AND THAT ALL PARTICULARS ARE TRUE AND CORRECT.',
    },
  };
}
