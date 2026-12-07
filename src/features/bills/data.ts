import type { Bill, BillFilter, BillStatus } from '../../types';

export const BILLS: Bill[] = [
    {
        id: 'bill-0412', number: 'BILL-2024-0412', vendor: 'Amazon Web Services Inc', amount: 18450, status: 'open',
        dateText: 'Nov 01, 2024 • Due Nov 20', hint: 'Due in 6 days', hintTone: 'info'
    },
    {
        id: 'bill-0409', number: 'BILL-2024-0409', vendor: 'Cooley LLP Legal Counsel', amount: 9200, status: 'overdue',
        dateText: 'Oct 11, 2024 • ', accentText: 'Due Nov 10', hint: 'Overdue (4d)', hintTone: 'error'
    },
    {
        id: 'bill-0415', number: 'BILL-2024-0415', vendor: 'Slack Technologies / Salesforce', amount: 3600, status: 'approved',
        dateText: 'Nov 03, 2024 • Due Dec 01', hint: 'Approved for payment', hintTone: 'muted'
    },
    {
        id: 'bill-0401', number: 'BILL-2024-0401', vendor: 'Google Workspace', amount: 2150, status: 'paid',
        dateText: 'Oct 02, 2024 • Paid Oct 28', hint: 'Cleared via ACH', hintTone: 'muted'
    },
    {
        id: 'bill-0398', number: 'BILL-2024-0398', vendor: 'WeWork Office Lease', amount: 6800, status: 'draft',
        dateText: 'Oct 20, 2024 • Unposted', hint: 'Unposted', hintTone: 'subtle'
    },
];

export const BILL_FILTER_META: Record<BillFilter, { title: string; label: string; count: number }> = {
    all: { title: 'All Bills', label: 'All', count: 28 },
    draft: { title: 'Draft', label: 'Draft', count: 3 },
    open: { title: 'Open / Unpaid', label: 'Open / Unpaid', count: 8 },
    approved: { title: 'Awaiting Approval', label: 'Awaiting Approval', count: 4 },
    overdue: { title: 'Overdue', label: 'Overdue', count: 3 },
    paid: { title: 'Paid', label: 'Paid', count: 13 },
};

/** Order of the filter pills on the list screen. */
export const BILL_PILL_ORDER: BillFilter[] = ['all', 'approved', 'open', 'overdue', 'paid', 'draft'];
/** Order of the options in the view-switcher bottom sheet. */
export const BILL_SHEET_ORDER: BillFilter[] = ['all', 'draft', 'approved', 'open', 'overdue', 'paid'];

export const BILL_METRICS = { unpaid: 74850, overdue: 14200, unbilled: 5420, scheduled: 28500 };

export const BILL_STATUS_BADGE: Record<BillStatus, { label: string; className: string }> = {
    open: { label: 'Open', className: 'bg-surface-container-high text-on-surface' },
    approved: { label: 'Approved', className: 'bg-secondary-container text-on-secondary-fixed' },
    paid: { label: 'Paid', className: 'bg-surface-container-high text-on-surface' },
    overdue: { label: 'Overdue', className: 'bg-error-container text-on-error-container' },
    draft: { label: 'Draft', className: 'bg-surface-container-highest text-text-muted' },
};

export const BILL_DETAIL_TABS: { key: 'preview' | 'payments' | 'audit' | 'files'; label: string; desktopLabel: string }[] = [
    { key: 'preview', label: 'Preview', desktopLabel: 'Bill Document' },
    { key: 'payments', label: 'Payments (0)', desktopLabel: 'Payment Records (0)' },
    { key: 'audit', label: 'Audit & Approval (3)', desktopLabel: 'Audit Trail & Approval (3)' },
    { key: 'files', label: 'Attachments (1)', desktopLabel: 'Attachments (1)' },
];

export const BILL_DETAIL = {
    issuer: {
        name: 'Amazon Web Services Inc',
        address: ['410 Terry Avenue North', 'Seattle, WA 98109', 'Tax ID: US-EIN-91-1646860', 'ap-invoices@amazon.com'],
    },
    meta: [
        { label: 'Bill Date', value: 'Nov 01, 2024' },
        { label: 'Terms', value: 'Net 30 Days' },
        { label: 'Due Date', value: 'Nov 20, 2024' },
        { label: 'P.O. Reference', value: 'PO-AWS-2024-884' },
    ],
    billTo: {
        name: 'Acme Corp US',
        address: ['548 Market Street, Suite 92000', 'San Francisco, CA 94104', 'United States', 'Attn: Accounts Payable (ap@acmecorp.io)'],
    },
    lines: [
        { name: 'Amazon Elastic Compute Cloud (EC2)', desc: 'Production compute nodes - c6i.4xlarge cluster us-east-1', qty: '720 hrs', rate: '$14.50', tax: 'Exempt (0%)', amount: '$10,440.00' },
        { name: 'Amazon Simple Storage Service (S3) & CloudFront', desc: 'Standard storage tier & global edge delivery network egress', qty: '1', rate: '$4,210.00', tax: 'Exempt (0%)', amount: '$4,210.00' },
        { name: 'Amazon Relational Database Service (RDS)', desc: 'Multi-AZ Aurora PostgreSQL production cluster', qty: '1', rate: '$3,800.00', tax: 'Exempt (0%)', amount: '$3,800.00' },
    ],
    totals: {
        subtotal: '$18,450.00',
        taxLabel: 'State/Local Tax Exempt (0%)',
        tax: '$0.00',
        adjustment: '$0.00',
        total: '$18,450.00',
        paid: '(-) $0.00',
        due: '$18,450.00',
    },
    notes: 'Approved expense per Infrastructure Budget FY24-Q4. Payment terms Net 30, direct automated ACH debit.',
    payment: ['Payable to: Amazon Web Services Inc', 'Account: **** 4819 • Routing: 121000358'],
    audit: [
        { title: 'Bill uploaded via automated vendor feed', when: 'Nov 01, 09:15 AM' },
        { title: 'GL Accounts assigned (6120 - Cloud Infrastructure)', when: 'Nov 01, 10:20 AM' },
        { title: 'Approved by Controller (Sarah Jenkins)', when: 'Nov 02, 02:40 PM' },
    ],
    attachments: ['aws-tax-invoice-nov2024.pdf'],
};
