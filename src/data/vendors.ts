export { TERMS, AGING_OPTIONS } from '../features/customers/data';

export type VendorTab = 'all' | 'active' | 'overdue' | 'taxid' | 'inactive';

export const TAB_ORDER: VendorTab[] = ['all', 'active', 'overdue', 'taxid', 'inactive'];
export const TAB_LABELS: Record<VendorTab, string> = {
  all: 'All',
  active: 'Active',
  overdue: 'Overdue',
  taxid: 'Missing tax ID',
  inactive: 'Inactive',
};

export const PAYOUT_METHODS = ['Bank transfer (ACH)', 'Wire transfer', 'Check', 'Corporate card'];
export const EXPENSE_CATEGORIES = [
  'Cost of Goods Sold', 'Software & Subscriptions', 'Rent & Utilities', 'Professional Services', 'Office Supplies', 'Shipping & Freight',
];

export interface BillRef {
  number: string;
  due: string;
  amount: number;
  title: string;
}

export interface Vendor {
  id: string;
  initials: string;
  name: string;
  category: string;
  contact: string;
  email: string;
  phone?: string;
  address?: string;
  title?: string;
  taxId?: string;
  terms: string;
  /** Amount we owe. Negative = vendor credit. */
  balance: number;
  overdue?: boolean;
  aging: string;
  agingNote?: string;
  payout: string;
  payoutNote?: string;
  autoPay: boolean;
  active: boolean;
  ytdSpend: number;
  bills?: BillRef[];
}

export interface VendorForm {
  type: 'Business' | 'Individual';
  firstName: string;
  lastName: string;
  companyName: string;
  displayName: string;
  email: string;
  phone: string;
  mobile: string;
  street: string;
  city: string;
  state: string;
  postal: string;
  terms: string;
  category: string;
  openingBalance: string;
  payoutMethod: string;
  bankName: string;
  accountRef: string;
  taxId: string;
  autoPay: boolean;
  draft?: boolean;
}

/** Sample data. */
export const VENDORS: Vendor[] = [
  {
    id: 'VEND-2001', initials: 'NC', name: 'Northwind Cloud Hosting', category: 'Cloud & Hosting', contact: 'Marcus Hale', email: 'accounts@northwind-cloud.io',
    phone: '+1 (555) 014-2290', address: '400 Harbor Way, Suite 12, Seattle WA', title: 'Accounts Receivable Lead', taxId: '91-2048831',
    terms: 'Net 30', balance: 42800, overdue: true, aging: '12 Days Overdue', agingNote: '$18,400.00 overdue',
    payout: 'Bank transfer (ACH)', payoutNote: 'Chase ••4821', autoPay: false, active: true, ytdSpend: 318400,
    bills: [
      { number: 'BILL-0412', due: 'Due Nov 15 (12d overdue)', amount: 18400, title: 'Compute — October' },
      { number: 'BILL-0431', due: 'Due Dec 15 (in 18 days)', amount: 24400, title: 'Compute — November' },
    ],
  },
  { id: 'VEND-2002', initials: 'CO', name: 'Cobalt Office Supplies', category: 'Office Supplies', contact: 'Dana Whitfield', email: 'dana@cobalt-office.co', terms: 'Net 15', balance: 6420, aging: 'Current', agingNote: 'Due in 6 days', payout: 'Check', autoPay: false, active: true, taxId: '47-5530192', ytdSpend: 52100 },
  {
    id: 'VEND-2003', initials: 'ML', name: 'Meridian Logistics', category: 'Shipping & Freight', contact: 'Tomás Ibarra', email: 'billing@meridian-logistics.com',
    terms: 'Net 30', balance: 18950.5, overdue: true, aging: '3 Days Overdue', agingNote: 'Grace period active', payout: 'Wire transfer', payoutNote: 'Barclays ••9033',
    autoPay: false, active: true, taxId: '33-9081274', ytdSpend: 204950.5,
    bills: [{ number: 'BILL-0420', due: 'Due Nov 24 (3d overdue)', amount: 18950.5, title: 'Freight — Q4 batch' }],
  },
  { id: 'VEND-2004', initials: 'HL', name: 'Halcyon Legal LLP', category: 'Professional Services', contact: 'Ruth Okafor', email: 'ruth.okafor@halcyon-legal.com', title: 'Billing Partner', terms: 'Net 45', balance: 24000, aging: 'Current', agingNote: 'Due in 21 days', payout: 'Bank transfer (ACH)', payoutNote: 'SVB ••7710', autoPay: true, active: true, taxId: '82-4417065', ytdSpend: 96000 },
  { id: 'VEND-2005', initials: 'SC', name: 'Summit Coworking', category: 'Rent & Utilities', contact: 'Jonah Pruitt', email: 'jonah@summitcowork.space', terms: 'Due on Receipt', balance: 4800, aging: 'Current', agingNote: 'Due on receipt', payout: 'Corporate card', autoPay: true, active: true, ytdSpend: 57600 },
  { id: 'VEND-2006', initials: 'BT', name: 'Brightline Telecom', category: 'Rent & Utilities', contact: 'Ayesha Rahman', email: 'ayesha@brightline-telecom.net', terms: 'Net 30', balance: -1250, aging: 'Credit Available', agingNote: 'From duplicate payment', payout: 'Bank transfer (ACH)', payoutNote: 'Chase ••2204', autoPay: true, active: true, taxId: '12-7740358', ytdSpend: 14800 },
  { id: 'VEND-2007', initials: 'OP', name: 'Orchid Print & Packaging', category: 'Cost of Goods Sold', contact: 'Lena Fischer', email: 'lena@orchid-print.de', terms: 'Net 30', balance: 0, aging: 'Settled / Good Standing', payout: 'Wire transfer', autoPay: false, active: false, ytdSpend: 0 },
];
