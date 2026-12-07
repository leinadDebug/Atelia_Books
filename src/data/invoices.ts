import type { Filter, HintTone, Invoice, Status } from '../types';
import type { DetailTab } from '../store/invoiceStore';

export const INVOICES: Invoice[] = [
  { id: 'inv-1092', number: 'INV-001092', client: 'Stripe Technologies Inc', amount: 24500, status: 'sent',
    dateText: 'Nov 12, 2024 • Due Dec 12', hint: 'Due in 5 days', hintTone: 'info' },
  { id: 'inv-1091', number: 'INV-001091', client: 'Linear Orbit LLC', amount: 8400, status: 'paid',
    dateText: 'Nov 10, 2024 • Paid Nov 11', hint: 'Cleared via Stripe', hintTone: 'muted' },
  { id: 'inv-1090', number: 'INV-001090', client: 'Acme Global Retail', amount: 16750, status: 'overdue',
    dateText: 'Oct 28, 2024 • ', accentText: 'Due Nov 08', hint: '4 days overdue', hintTone: 'error' },
  { id: 'inv-1089', number: 'INV-001089', client: 'Figma Design Systems', amount: 32000, status: 'paid',
    dateText: 'Oct 24, 2024 • Paid Nov 01', hint: 'Cleared Wire', hintTone: 'muted' },
  { id: 'inv-1088', number: 'INV-001088', client: 'Vercel Inc', amount: 4120, status: 'draft',
    dateText: 'Oct 20, 2024 • Unsent', hint: 'Unposted', hintTone: 'subtle' },
];

export const FILTER_META: Record<Filter, { title: string; label: string; count: number }> = {
  all: { title: 'All Invoices', label: 'All', count: 124 },
  draft: { title: 'Draft', label: 'Draft', count: 14 },
  sent: { title: 'Sent', label: 'Sent', count: 4 },
  overdue: { title: 'Overdue', label: 'Overdue', count: 8 },
  paid: { title: 'Paid', label: 'Paid', count: 98 },
};

/** Order of the filter pills on the list screen. */
export const PILL_ORDER: Filter[] = ['all', 'sent', 'overdue', 'paid', 'draft'];
/** Order of the options in the view-switcher bottom sheet. */
export const SHEET_ORDER: Filter[] = ['all', 'draft', 'sent', 'overdue', 'paid'];

export const METRICS = { unpaid: 41250, overdue: 16750 };

export const STATUS_BADGE: Record<Status, { label: string; className: string }> = {
  sent: { label: 'Sent', className: 'bg-secondary-container text-on-secondary-container' },
  paid: { label: 'Paid', className: 'bg-surface-container-high text-on-surface' },
  overdue: { label: 'Overdue', className: 'bg-error-container text-error' },
  draft: { label: 'Draft', className: 'bg-surface-container-highest text-text-muted' },
};

export const HINT_CLASS: Record<HintTone, string> = {
  info: 'text-focus-ring font-medium',
  muted: 'text-text-muted',
  error: 'text-error',
  subtle: 'text-text-subtle',
};

export interface NavItem { label: string; icon: string }
export interface NavSection { heading?: string; items: NavItem[] }

export const NAV: NavSection[] = [
  { items: [
    { label: 'Home', icon: 'dashboard' },
    { label: 'Items', icon: 'inventory_2' },
    { label: 'Banking', icon: 'account_balance' },
  ] },
  { heading: 'Sales', items: [
    { label: 'Customers', icon: 'group' },
    { label: 'Invoices', icon: 'receipt_long' },
    { label: 'Payments Received', icon: 'payments' },
    { label: 'Credit Notes', icon: 'assignment_return' },
  ] },
  { heading: 'Purchases', items: [
    { label: 'Vendors', icon: 'store' },
    { label: 'Expenses', icon: 'receipt' },
    { label: 'Bills', icon: 'description' },
  ] },
  { items: [
    { label: 'Time Tracking', icon: 'schedule' },
    { label: 'Accountant', icon: 'calculate' },
    { label: 'Reports', icon: 'analytics' },
    { label: 'Documents', icon: 'folder' },
  ] },
];

export const DETAIL = {
  issuer: {
    name: 'Acme Corp US',
    address: ['548 Market Street, Suite 92000', 'San Francisco, CA 94104', 'Tax ID: US-EIN-94-8201948', 'billing@acmecorp.io'],
  },
  meta: [
    { label: 'Invoice Date', value: 'Nov 12, 2024' },
    { label: 'Terms', value: 'Net 30 Days' },
    { label: 'Due Date', value: 'Dec 12, 2024' },
    { label: 'P.O. Reference', value: 'PO-STR-2024-91' },
  ],
  billTo: {
    name: 'Stripe Technologies Inc',
    address: ['510 Townsend Street', 'San Francisco, CA 94103', 'United States', 'Attn: Accounts Payable (ap@stripe.com)'],
  },
  lines: [
    { name: 'Enterprise API Access (Tier 3)', desc: 'High-volume transactional event throughput (Up to 10M calls/mo)', qty: '1', rate: '$15,000.00', tax: 'CA Sales (8.25%)', amount: '$15,000.00' },
    { name: 'Dedicated Infrastructure Support', desc: 'Enterprise Cloud Architect tier retainer (November cycle)', qty: '50 hrs', rate: '$150.00', tax: 'Exempt (0%)', amount: '$7,500.00' },
    { name: 'Custom Webhook SLA Integration', desc: 'Redundant bridge gateway for zero-loss payment dispatching', qty: '1', rate: '$2,000.00', tax: 'CA Sales (8.25%)', amount: '$2,000.00' },
  ],
  totals: {
    subtotal: '$24,500.00',
    taxLabel: 'CA Sales Tax (8.25% on $17,000.00)',
    tax: '$1,402.50',
    adjustment: '$0.00',
    total: '$25,902.50',
    paid: '(-) $0.00',
    due: '$25,902.50',
  },
  notes: 'Thank you for your business. Please remit payments directly via ACH or wire transfer according to the wire coordinates attached.',
  payment: ['Routing: 121000358 • Account: 84902401824', 'Swift: ACMUS6S'],
  emailedTo: 'billing@stripe.com',
  emailedAt: 'Nov 12 at 10:45 AM',
  audit: [
    { title: 'Email sent to billing@stripe.com', when: 'Nov 12, 10:45 AM' },
    { title: 'Invoice marked as Sent', when: 'Nov 12, 10:45 AM' },
    { title: 'Invoice created by Sarah Jenkins', when: 'Nov 12, 10:30 AM' },
  ],
  attachments: ['wire-coordinates.pdf'],
};

export const AVATAR_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBdKr6SDxovWCXADP9Pl8Z7VqLJznex_vYy1Cnkz-77IFy8U8iAAVyiQ8Cq8OJNgZFqfL9b5qMqRnFZvWWALsQB-Ud9_MIiMY4bsuINBFDBsIWA7W3p4LmzjK4iaGvS2ctk7z-8_fF7VWjyCqLnDYpqJ9r-daaNCKuyQyiVBq8YQMEbugsZXMenqUjTFKm2_xHKF_XO45OEWMMHfqoVQXmUWXrLhP87lW_jiZFiKh-U';
export const LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrAplnbYhNeoFX4JosN-RlYdmnLxnsUYaMuOFm0GA0vjogD-tLOdWgAdWTlb3FxQnJDkP0zGhRw9EQJ-S44oHqeiSXWeheZ6GTd22FonIbsx6YXuCBFVccA5EmS8uu7NJ3Do1aqBRnabuw5AxGvDLxFw3d5gAOJgJDPNz-J5ApdH01E1NpuD7h0Olff1oxzk7leT1WriwDWKDz-ZHcu1HQRQC2yB16F-iVL_Gn07tXAx';

export const DETAIL_TABS: { key: DetailTab; label: string; desktopLabel: string }[] = [
  { key: 'preview', label: 'Preview', desktopLabel: 'Invoice Preview' },
  { key: 'payments', label: 'Payments (0)', desktopLabel: 'Payments History (0)' },
  { key: 'audit', label: 'Audit & Comments (3)', desktopLabel: 'Audit Trail & Comments (3)' },
  { key: 'files', label: 'Attachments (1)', desktopLabel: 'Attachments (1)' },
];
