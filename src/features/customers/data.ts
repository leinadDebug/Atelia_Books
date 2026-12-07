export type CustomerTab = 'all' | 'active' | 'overdue' | 'portal' | 'inactive';

export const TAB_ORDER: CustomerTab[] = ['all', 'active', 'overdue', 'portal', 'inactive'];
export const TAB_LABELS: Record<CustomerTab, string> = {
  all: 'All',
  active: 'Active',
  overdue: 'Overdue',
  portal: 'Portal active',
  inactive: 'Inactive',
};

export const TERMS = ['Due on Receipt', 'Net 15', 'Net 30', 'Net 45', 'Net 60'];
export const AGING_OPTIONS = ['Overdue', 'Current'];
export const PRICE_TIERS = ['Standard Enterprise Tier 1', 'Wholesale Partner Rate', 'Agency Preferred (-15%)', 'Custom Rate Card'];
export const TAX_TREATMENTS = ['Taxable Customer', 'Tax Exempt (Certificate on file)', 'Out of Scope / Non-Resident', 'Digital Goods Reverse Charge'];

export interface InvoiceRef {
  number: string;
  due: string;
  amount: number;
  title: string;
}

export interface Customer {
  id: string;
  initials: string;
  name: string;
  sector: string;
  contact: string;
  email: string;
  phone?: string;
  address?: string;
  title?: string;
  ein?: string;
  terms: string;
  /** Credit limit; 0 = not configured */
  limit: number;
  /** Negative = customer credit */
  balance: number;
  overdue?: boolean;
  aging: string;
  agingNote?: string;
  portal: string;
  portalActive: boolean;
  active: boolean;
  unbilled?: number;
  invoices?: InvoiceRef[];
}

export interface CustomerForm {
  type: 'Business' | 'Individual';
  firstName: string;
  lastName: string;
  companyName: string;
  displayName: string;
  email: string;
  phone: string;
  mobile: string;
  attention: string;
  street: string;
  city: string;
  state: string;
  postal: string;
  terms: string;
  creditLimit: string;
  priceTier: string;
  openingBalance: string;
  taxTreatment: string;
  taxId: string;
  portal: boolean;
  draft?: boolean;
}

export const creditUsed = (c: Customer) => (c.limit > 0 ? Math.min(100, Math.round((Math.max(0, c.balance) / c.limit) * 100)) : 0);
export const creditAvailable = (c: Customer) => Math.max(0, c.limit - Math.max(0, c.balance));

export const CUSTOMERS: Customer[] = [
  {
    id: 'CUST-1001', initials: 'AC', name: 'Acme Cloud Services', sector: 'B2B SaaS', contact: 'Robert Chen', email: 'robert@acmecloud.io',
    terms: 'Net 30', limit: 100000, balance: 48250, overdue: true, aging: '18 Days Overdue', agingNote: '$18,250.00 overdue',
    portal: 'Active 2h ago', portalActive: true, active: true, phone: '+1 (415) 890-2341',
    address: '100 Montgomery St, Suite 2100, San Francisco CA', title: 'VP of Engineering & Operations', ein: '84-2910391', unbilled: 6400,
    invoices: [
      { number: 'INV-2024-0089', due: 'Due Nov 12 (18d overdue)', amount: 18250, title: 'Cloud Retainer' },
      { number: 'INV-2024-0094', due: 'Due Dec 05 (in 12 days)', amount: 30000, title: 'Platform Expansion' },
    ],
  },
  { id: 'CUST-1002', initials: 'SP', name: 'Stripe Payments UK', sector: 'Enterprise', contact: 'Fiona Gallagher', email: 'fiona.g@stripe-uk.co', terms: 'Net 15', limit: 75000, balance: 28400, aging: 'Current', agingNote: 'Due in 11 days', portal: 'Active', portalActive: true, active: true },
  { id: 'CUST-1003', initials: 'LS', name: 'Linear Systems Inc', sector: 'Tech', contact: 'Marcus Vance', email: 'mvance@linear.app', terms: 'Net 30', limit: 50000, balance: 0, aging: 'Settled / Good Standing', portal: 'Active', portalActive: true, active: true },
  { id: 'CUST-1004', initials: 'VH', name: 'Vercel Hosting Corp', sector: 'Cloud', contact: 'Elena Rostova', email: 'elena@vercel-partner.io', terms: 'Net 30', limit: 40000, balance: 14120.5, overdue: true, aging: '5 Days Overdue', agingNote: 'Grace period passed', portal: 'Active', portalActive: true, active: true },
  { id: 'CUST-1005', initials: 'FD', name: 'Figma Design Labs', sector: 'Agency', contact: 'David K. Park', email: 'david.park@figma.com', terms: 'Due on Receipt', limit: 0, balance: -2400, aging: 'Credit Available', agingNote: 'From Overpayment #882', portal: 'Active', portalActive: true, active: true },
  { id: 'CUST-1006', initials: 'RE', name: 'Retool Enterprise', sector: 'Software', contact: 'Sarah Miller', email: 'smiller@retool-deploy.com', terms: 'Net 30', limit: 60000, balance: 32150, aging: 'Current', agingNote: 'Due in 8 days', portal: 'Invited', portalActive: false, active: true },
  { id: 'CUST-1007', initials: 'BC', name: 'Brex Corporate FinTech', sector: 'Financial Services', contact: 'Alex Thorne', email: 'alex@brex-partner.org', terms: 'Net 45', limit: 150000, balance: 61400, overdue: true, aging: '32 Days Overdue', agingNote: '$24,000.00 past 30d', portal: 'Active', portalActive: true, active: true },
];
