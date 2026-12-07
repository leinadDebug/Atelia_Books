export type Mode = "single" | "mileage" | "bulk";

export const MODES: { id: Mode; label: string; icon: string }[] = [
  { id: "single", label: "Single", icon: "receipt_long" },
  { id: "mileage", label: "Mileage", icon: "directions_car" },
  { id: "bulk", label: "Bulk upload", icon: "folder_zip" },
];

export const ACCOUNTS = [
  { id: "6040", label: "6040 — Cloud & Hosting" },
  { id: "6050", label: "6050 — Software SaaS" },
  { id: "6110", label: "6110 — Travel & Ent" },
  { id: "6120", label: "6120 — Legal & Acctg" },
  { id: "6200", label: "6200 — Office Supplies" },
] as const;

export const PAID_THROUGH = [
  { id: "1010", label: "Silicon Valley Bank ••8812" },
  { id: "2010", label: "Chase Corporate ••3921" },
  { id: "1020", label: "Mercury Ops ••4018" },
  { id: "1030", label: "Petty Cash Locker (HQ)" },
] as const;

export const VENDORS = [
  { id: "AWS", label: "Amazon Web Services (AWS)" },
  { id: "SNOW", label: "Snowflake Computing" },
  { id: "GOOGLE", label: "Google Workspace" },
  { id: "DATADOG", label: "Datadog Inc" },
] as const;

export const TAX_METHODS = [
  { id: "exclusive", label: "Tax exclusive" },
  { id: "inclusive", label: "Tax inclusive" },
  { id: "exempt", label: "Out of scope" },
] as const;

export const TAX_RATES = [
  { id: "ca_sales", label: "State Sales Tax (8.25%)", rate: 0.0825 },
  { id: "standard_tax", label: "Standard VAT (20.0%)", rate: 0.2 },
  { id: "zero_tax", label: "Zero Rate (0%)", rate: 0 },
] as const;

export const CUSTOMERS = [
  { id: "acme", label: "Acme Cloud Services" },
  { id: "globex", label: "Globex Corp" },
  { id: "soylent", label: "Soylent Data LLC" },
] as const;

export const PROJECTS = [
  { id: "replatform", label: "Q4 Cloud Replatforming" },
  { id: "migration", label: "SOC-2 Migration" },
] as const;

export const VEHICLES = [
  { id: "personal", label: "Personal vehicle (reimbursable)" },
  { id: "fleet-01", label: "Company Fleet #01 • Ford Transit" },
  { id: "fleet-02", label: "Company Fleet #02 • Tesla Model Y" },
] as const;

export const PAYEES = [
  { id: "sarah", label: "Sarah Jenkins (Controller)" },
  { id: "david", label: "David Chen (Field Engineer)" },
  { id: "alex", label: "Alex Rivera (Operations)" },
] as const;

export const PAY_METHODS = [
  { id: "payroll", label: "Next payroll direct deposit" },
  { id: "svb", label: "Direct SVB ACH transfer" },
  { id: "check", label: "Accounts payable check" },
] as const;

export const MILEAGE_RATE = 0.67;
export const APPROVAL_THRESHOLD = 2500;

export const BULK_DEFAULTS = [
  { id: "1010", label: "Silicon Valley Bank ••8812" },
  { id: "2010", label: "Chase Corporate Master ••3921" },
] as const;
export const BULK_RULES = [
  { id: "ai", label: "AI smart match + historic vendor rules" },
  { id: "strict", label: "Exact vendor mapping only" },
  { id: "none", label: "Leave uncategorized for review" },
] as const;
export const BULK_DUPES = [
  { id: "flag", label: "Flag potential duplicates (±2 days, amount)" },
  { id: "skip", label: "Auto-skip duplicates" },
] as const;

export interface BulkRow {
  id: string;
  date: string;
  vendor: string;
  category: string;
  tax: string;
  amount: number;
}
export const BULK_ROWS: BulkRow[] = [
  { id: "b1", date: "Dec 17, 2024", vendor: "GitHub Enterprise", category: "6050 • Software SaaS", tax: "State Tax (8.25%)", amount: 420 },
  { id: "b2", date: "Dec 16, 2024", vendor: "Google Cloud Platform", category: "6040 • Cloud Infra", tax: "State Tax (8.25%)", amount: 1840.5 },
  { id: "b3", date: "Dec 15, 2024", vendor: "Slack Technologies", category: "6050 • Software SaaS", tax: "Zero Rate (0%)", amount: 312 },
  { id: "b4", date: "Dec 14, 2024", vendor: "Delta Air Lines", category: "6110 • Travel & Lodging", tax: "Exempt", amount: 916.6 },
];

export interface ExpenseForm {
  // single
  amount: string;
  date: string;
  account: string;
  paidThrough: string;
  vendor: string;
  ref: string;
  narrative: string;
  taxMethod: string;
  taxRate: string;
  billable: boolean;
  customer: string;
  project: string;
  markup: string;
  // mileage
  tripDate: string;
  vehicle: string;
  payee: string;
  payMethod: string;
  odoStart: string;
  odoEnd: string;
  mileCustomer: string;
  purpose: string;
  // bulk
  defaultAccount: string;
  rules: string;
  dupes: string;
}

export const blankForm = (): ExpenseForm => ({
  amount: "1,420.00",
  date: "2024-12-18",
  account: "6040",
  paidThrough: "1010",
  vendor: "AWS",
  ref: "INV-AWS-902148",
  narrative:
    "Production cluster scaling & egress charges for Q4 peak load testing. Approved under DevOps monthly infrastructure allotment.",
  taxMethod: "exclusive",
  taxRate: "ca_sales",
  billable: true,
  customer: "acme",
  project: "replatform",
  markup: "10",
  tripDate: "2024-12-18",
  vehicle: "personal",
  payee: "sarah",
  payMethod: "payroll",
  odoStart: "42110",
  odoEnd: "42252",
  mileCustomer: "acme",
  purpose: "Roundtrip audit inspection at San Jose enterprise data center facility.",
  defaultAccount: "1010",
  rules: "ai",
  dupes: "flag",
});

/* ───────────── Expense list model (directory / inspector) ───────────── */

export type ExpenseStatus = "draft" | "pending" | "posted";
export type ExpenseTab = "all" | "draft" | "pending" | "posted" | "billable";

export const TAB_ORDER: ExpenseTab[] = ["all", "draft", "pending", "posted", "billable"];
export const TAB_LABELS: Record<ExpenseTab, string> = {
  all: "All",
  draft: "Drafts",
  pending: "Pending",
  posted: "Posted",
  billable: "Billable",
};
export const STATUS_LABEL: Record<ExpenseStatus, string> = {
  draft: "Draft",
  pending: "Awaiting approval",
  posted: "Posted",
};

export interface Expense {
  id: string;
  mode: "single" | "mileage";
  date: string; // display, e.g. "Dec 18, 2024"
  vendor: string; // vendor or payee
  initials: string;
  category: string; // expense account label
  paidThrough: string;
  amount: number; // total incl. tax
  tax: number;
  status: ExpenseStatus;
  billable: boolean;
  customer?: string;
  reference?: string;
  notes?: string;
  receipt: boolean;
  submittedBy: string;
}

export const CATEGORY_NAMES = ACCOUNTS.map((a) => a.label);
export const PAID_NAMES = PAID_THROUGH.map((a) => a.label);

export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

export const SEED_EXPENSES: Expense[] = [
  { id: "EXP-2024-0088", mode: "single", date: "Dec 17, 2024", vendor: "GitHub Enterprise", initials: "GE", category: "6050 — Software SaaS", paidThrough: "Chase Corporate ••3921", amount: 454.65, tax: 34.65, status: "posted", billable: false, reference: "GH-44120", receipt: true, submittedBy: "Sarah Jenkins" },
  { id: "EXP-2024-0087", mode: "single", date: "Dec 16, 2024", vendor: "Google Cloud Platform", initials: "GC", category: "6040 — Cloud & Hosting", paidThrough: "Silicon Valley Bank ••8812", amount: 1992.41, tax: 151.91, status: "posted", billable: true, customer: "Acme Cloud Services", reference: "GCP-77310", receipt: true, submittedBy: "David Chen" },
  { id: "EXP-2024-0086", mode: "single", date: "Dec 15, 2024", vendor: "Delta Air Lines", initials: "DA", category: "6110 — Travel & Ent", paidThrough: "Chase Corporate ••3921", amount: 3120, tax: 0, status: "pending", billable: true, customer: "Globex Corp", reference: "DL-9921", notes: "Client onsite, Q4 kickoff. Over the $2,500 threshold.", receipt: true, submittedBy: "Alex Rivera" },
  { id: "EXP-2024-0085", mode: "mileage", date: "Dec 14, 2024", vendor: "Sarah Jenkins", initials: "SJ", category: "6115 — Automobile & Mileage", paidThrough: "Next payroll", amount: 95.14, tax: 0, status: "posted", billable: true, customer: "Acme Cloud Services", notes: "142.0 mi · San Jose data center audit", receipt: false, submittedBy: "Sarah Jenkins" },
  { id: "EXP-2024-0084", mode: "single", date: "Dec 13, 2024", vendor: "Slack Technologies", initials: "ST", category: "6050 — Software SaaS", paidThrough: "Mercury Ops ••4018", amount: 312, tax: 0, status: "draft", billable: false, reference: "SL-2210", receipt: false, submittedBy: "Sarah Jenkins" },
  { id: "EXP-2024-0083", mode: "single", date: "Dec 12, 2024", vendor: "Staples", initials: "SP", category: "6200 — Office Supplies", paidThrough: "Petty Cash Locker (HQ)", amount: 86.2, tax: 6.55, status: "posted", billable: false, receipt: true, submittedBy: "Alex Rivera" },
  { id: "EXP-2024-0082", mode: "single", date: "Dec 10, 2024", vendor: "Datadog Inc", initials: "DI", category: "6040 — Cloud & Hosting", paidThrough: "Silicon Valley Bank ••8812", amount: 2780, tax: 0, status: "pending", billable: false, reference: "DD-5531", notes: "Annual APM renewal.", receipt: true, submittedBy: "David Chen" },
];
