export type Tone = 'ok' | 'error' | 'muted';

export interface Balance {
    label: string;
    value: string;
    note: string;
    tone?: Tone;
}
export interface MenuDef {
    label: string;
    icon: string;
    danger?: boolean;
    divider?: boolean;
}
export interface BankAccount {
    id: string;
    /** Phone card: short name, account kind, one-line status */
    short: string;
    kind: string;
    note: { text: string; tone: Tone };
    name: string;
    tag?: string;
    icon: string;
    status: string;
    statusTone: 'ok' | 'error' | 'manual';
    subStatus?: string;
    meta: string[];
    balances: [Balance, Balance];
    primary: { label: string; icon?: string; solid: boolean };
    secondary: { label: string; icon?: string };
    menu: MenuDef[];
}

export const ACCOUNTS: BankAccount[] = [
    {
        id: 'svb',
        short: 'Silicon Valley Bank',
        kind: 'Checking',
        note: { text: 'Books differ by +$12,680.00', tone: 'error' },
        name: 'Silicon Valley Bank — Operating Checking',
        tag: '••4910',
        icon: 'account_balance',
        status: 'Active • Synced 18m ago',
        statusTone: 'ok',
        meta: ['Checking Account', 'USD ($)', 'Plaid Core Direct', '12 Active Rules'],
        balances: [
            { label: 'Statement Balance', value: '$284,520.15', note: 'As of Today, 09:30 AM' },
            { label: 'Books GL Balance', value: '$271,840.15', note: 'Diff: +$12,680.00', tone: 'error' },
        ],
        primary: { label: 'Reconcile (7)', solid: true },
        secondary: { label: 'Refresh', icon: 'refresh' },
        menu: [
            { label: 'View Feed Rules', icon: 'settings_input_component' },
            { label: 'Update Credentials', icon: 'vpn_key' },
            { label: 'Reconfigure Feed', icon: 'tune' },
            { label: 'Edit Ledger Account', icon: 'edit' },
            { label: 'Deactivate Feed', icon: 'power_off', danger: true, divider: true },
        ],
    },
    {
        id: 'chase',
        short: 'Chase Sapphire',
        kind: 'Credit card',
        note: { text: 'Reconciled', tone: 'ok' },
        name: 'Chase Sapphire Commercial — Card',
        tag: '••8812',
        icon: 'credit_card',
        status: 'Active • Synced 2h ago',
        statusTone: 'ok',
        meta: ['Corporate Credit Card', 'USD ($)', 'Chase Direct OAuth'],
        balances: [
            { label: 'Statement Balance', value: '-$14,250.00', note: 'Direct Statement Pull' },
            { label: 'Books GL Balance', value: '-$14,250.00', note: 'Reconciled', tone: 'ok' },
        ],
        primary: { label: 'View Entries', solid: false },
        secondary: { label: 'Refresh', icon: 'refresh' },
        menu: [
            { label: 'Update Credentials', icon: 'vpn_key' },
            { label: 'Cardholder Rules', icon: 'rule' },
            { label: 'Edit Account', icon: 'edit' },
        ],
    },
    {
        id: 'paypal',
        short: 'PayPal Corporate',
        kind: 'Payment gateway',
        note: { text: 'Sync paused · token expired', tone: 'error' },
        name: 'PayPal Corporate Balance',
        icon: 'warning',
        status: 'Token Expired',
        statusTone: 'error',
        subStatus: 'Needs Credential Update',
        meta: ['Payment Gateway', 'USD ($)', 'Authentication session lapsed 2d ago'],
        balances: [
            { label: 'Last Pulled Balance', value: '$18,400.00', note: 'Sync suspended', tone: 'error' },
            { label: 'Books GL Balance', value: '$18,400.00', note: 'Unsynced batches pending', tone: 'muted' },
        ],
        primary: { label: 'Update Credentials', icon: 'lock_reset', solid: true },
        secondary: { label: 'Troubleshoot' },
        menu: [
            { label: 'Deactivate Gateway Feed', icon: 'power_off' },
            { label: 'Switch to Manual Import', icon: 'upload_file' },
            { label: 'View Error Logs', icon: 'receipt_long' },
        ],
    },
    {
        id: 'barclays',
        short: 'Barclays Treasury',
        kind: 'EUR savings',
        note: { text: 'Manual import · last statement Nov 28', tone: 'muted' },
        name: 'Barclays Treasury (EUR)',
        tag: 'Multi-Currency Savings',
        icon: 'currency_exchange',
        status: 'Manual Import',
        statusTone: 'manual',
        meta: ['€1.00 = $1.082 USD', 'Spot rate updated 4h ago (ECB API)', 'Hedging Account'],
        balances: [
            { label: 'Native Balance (EUR)', value: '€112,000.00', note: 'Last statement: Nov 28' },
            { label: 'Reported in USD', value: '$121,184.00', note: 'At 1.0820 USD/EUR', tone: 'muted' },
        ],
        primary: { label: 'Import File', icon: 'file_upload', solid: false },
        secondary: { label: 'Reconcile' },
        menu: [
            { label: 'Add Currency Adjustment', icon: 'add_circle' },
            { label: 'Configure Open Banking Feed', icon: 'hub' },
            { label: 'FX Realized Gain/Loss Log', icon: 'query_stats' },
        ],
    },
];

export const RULES = [
    { id: 1, name: 'Auto-clear Stripe Merchant Deposits', when: ['Payee', 'contains', 'STRIPE'], then: ['Categorize to', '1020 - Stripe Clearing Account'], extra: ['Auto-approve', 'Enabled'], matched: 148 },
    { id: 2, name: 'Route AWS Hosting to Cloud Infrastructure', when: ['Description / Memo', 'matches', 'AMAZON WEB SERVICES'], then: ['Assign to', 'Expense: 6100 - Cloud Hosting & Compute'], extra: ['Cost Center', 'R&D Engineering'], matched: 24 },
    { id: 3, name: 'Payroll Tax Debits Transfer', when: ['Payee', 'equals', 'GUSTO PAYROLL'], then: ['Transfer to', '2100 - Accrued Payroll Liabilities'], extra: null, matched: 42 },
] as const;

export const RATES = [
    { pair: 'EUR / USD', rate: '1.0820', src: 'ECB' },
    { pair: 'GBP / USD', rate: '1.2645', src: 'BoE' },
    { pair: 'CAD / USD', rate: '0.7120', src: 'BoC' },
];

export const BANK_AUDIT = [
    { icon: 'check_circle', text: 'Chase Commercial (••8812) reconciled for period Oct 01 - Oct 31, 2024 by Sarah Jenkins.', when: 'Nov 28, 2024 • 14:22' },
    { icon: 'key', text: 'PayPal Feed token renewal attempt failed — OAuth secret rejected.', when: 'Nov 27, 2024 • 09:12' },
    { icon: 'file_download_done', text: 'Manual CSV Import for Barclays EUR statement ingested (28 transactions).', when: 'Nov 26, 2024 • 16:45' },
];