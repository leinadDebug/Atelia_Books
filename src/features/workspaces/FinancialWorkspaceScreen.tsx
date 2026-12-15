import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Icon } from "../../components/Icon";
import { useInvoiceStore } from "../invoices/store";
import { useWorkspace } from "../organizations/store";

type Payment = { id: number; customer: string; invoice: string; date: string; method: string; amount: number };

const samplePayments: Payment[] = [
  { id: 1, customer: "Stripe Technologies Inc", invoice: "INV-1048", date: "Feb 24, 2026", method: "ACH transfer", amount: 12800 },
  { id: 2, customer: "Linear Orbit LLC", invoice: "INV-1044", date: "Feb 22, 2026", method: "Card ···· 4242", amount: 6400 },
  { id: 3, customer: "Figma Design Systems", invoice: "INV-1039", date: "Feb 19, 2026", method: "Wire transfer", amount: 3750 },
];

const PAYMENT_STORAGE_KEY = "books-enterprise-demo-payments-v1";
function readPaymentsByOrganization(): Record<string, Payment[]> {
  if (typeof window === "undefined") return {};
  try {
    const saved = window.localStorage.getItem(PAYMENT_STORAGE_KEY);
    const parsed: unknown = saved ? JSON.parse(saved) : {};
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return Object.fromEntries(
      Object.entries(parsed).filter(([, entries]) =>
        Array.isArray(entries) && entries.every((entry) =>
          !!entry && typeof entry === "object" &&
          typeof entry.customer === "string" && typeof entry.invoice === "string" &&
          typeof entry.amount === "number" && Number.isFinite(entry.amount) && entry.amount > 0,
        ),
      ),
    ) as Record<string, Payment[]>;
  } catch {
    return {};
  }
}

const notes = [
  { number: "CN-2041", customer: "Acme Global Retail", date: "Feb 21, 2026", reason: "Service adjustment", amount: 1250, status: "Issued" },
  { number: "CN-2038", customer: "Linear Orbit LLC", date: "Feb 16, 2026", reason: "Duplicate line item", amount: 640, status: "Applied" },
  { number: "CN-2032", customer: "Vercel Inc", date: "Feb 08, 2026", reason: "Courtesy credit", amount: 300, status: "Draft" },
];

const accounts = [
  ["1000", "Operating Cash", "Bank", "$81,809.47"],
  ["1100", "Accounts Receivable", "Current Asset", "$142,850.00"],
  ["2000", "Accounts Payable", "Current Liability", "$38,420.00"],
  ["4000", "Subscription Revenue", "Income", "$486,200.00"],
  ["6100", "Cloud Infrastructure", "Expense", "$77,700.00"],
];

const documents = [
  { name: "Wire instructions — USD", type: "Banking", updated: "Feb 18, 2026", size: "PDF · 184 KB" },
  { name: "W-9 — Acme Corp US", type: "Tax forms", updated: "Jan 12, 2026", size: "PDF · 96 KB" },
  { name: "FY 2025 closing checklist", type: "Accounting", updated: "Jan 08, 2026", size: "XLSX · 42 KB" },
];

const currency = (amount: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);

function WorkspaceHeading({ title, subtitle, action }: { title: string; subtitle: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="t-meta uppercase tracking-widest text-text-subtle">Finance operations</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-text-primary">{title}</h1>
        <p className="mt-2 max-w-2xl t-body text-text-muted">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

function Metric({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <section className="rounded-xl border border-border-hairline bg-white p-4 sm:p-5">
      <p className="t-meta uppercase tracking-wide text-text-subtle">{label}</p>
      <p className="mt-3 text-xl font-semibold tracking-tight text-text-primary">{value}</p>
      <p className="mt-1 t-cap text-text-muted">{note}</p>
    </section>
  );
}

function PaymentsWorkspace() {
  const organizationId = useWorkspace((state) => state.activeOrganizationId);
  const [paymentsByOrganization, setPaymentsByOrganization] = useState(readPaymentsByOrganization);
  const payments = paymentsByOrganization[organizationId] ?? samplePayments;
  const [formOpen, setFormOpen] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(PAYMENT_STORAGE_KEY, JSON.stringify(paymentsByOrganization));
    } catch {
      // Keep the current view usable when browser storage is unavailable.
    }
  }, [paymentsByOrganization]);

  const updatePayments = (update: (current: Payment[]) => Payment[]) =>
    setPaymentsByOrganization((current) => ({
      ...current,
      [organizationId]: update(current[organizationId] ?? samplePayments),
    }));

  const addPayment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const customer = String(form.get("customer") ?? "").trim();
    const invoice = String(form.get("invoice") ?? "").trim();
    const amount = Number(form.get("amount"));
    if (!customer || !invoice || !Number.isFinite(amount) || amount <= 0) return;
    updatePayments((current) => [{ id: Date.now(), customer, invoice, date: "Today", method: String(form.get("method") ?? "ACH transfer"), amount }, ...current]);
    setFormOpen(false);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 3200);
  };

  return (
    <div className="flex flex-col gap-6 p-5 sm:p-8">
      <WorkspaceHeading title="Payments received" subtitle="Review customer payments and record transfers against open invoices." action={<button type="button" className="btn btn-primary" onClick={() => setFormOpen((open) => !open)}><Icon name="add" className="text-[18px]" /> Record payment</button>} />
      {saved && <p role="status" className="rounded-lg bg-surface-container-low px-4 py-3 t-cap text-text-primary">Payment recorded in this demo workspace.</p>}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Metric label="Received this month" value="$84,300.00" note="Across 18 customer payments" />
        <Metric label="Awaiting deposit" value="$6,400.00" note="2 payments in transit" />
        <Metric label="Matched to invoices" value="96.8%" note="Reconcile remaining payments" />
      </div>
      {formOpen && <form onSubmit={addPayment} className="grid gap-3 rounded-xl border border-border-hairline bg-white p-4 sm:grid-cols-5 sm:items-end">
        <label className="flex flex-col gap-1.5 t-meta text-text-muted">Customer<input required name="customer" maxLength={100} className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary" placeholder="Company name" /></label>
        <label className="flex flex-col gap-1.5 t-meta text-text-muted">Invoice<input required name="invoice" maxLength={32} className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary" placeholder="INV-1052" /></label>
        <label className="flex flex-col gap-1.5 t-meta text-text-muted">Amount<input required name="amount" type="number" min="0.01" step="0.01" className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary" placeholder="0.00" /></label>
        <label className="flex flex-col gap-1.5 t-meta text-text-muted">Method<select name="method" className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary"><option>ACH transfer</option><option>Card</option><option>Wire transfer</option><option>Cash</option></select></label>
        <button type="submit" className="btn btn-primary">Save payment</button>
      </form>}
      <div className="overflow-hidden rounded-xl border border-border-hairline bg-white">
        <div className="flex items-center justify-between border-b border-border-hairline px-4 py-4 sm:px-5"><h2 className="t-title text-text-primary">Recent payments</h2><span className="t-meta text-text-muted">{payments.length} records</span></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[600px] text-left md:min-w-[720px]"><thead className="bg-surface-container-low t-meta uppercase tracking-wide text-text-subtle"><tr>{["Customer", "Invoice", "Date", "Method", "Amount"].map((label) => <th key={label} className={`px-3 py-3 font-medium sm:px-5 ${label === "Method" ? "hidden md:table-cell" : ""}`}>{label}</th>)}</tr></thead><tbody>{payments.map((payment) => <tr key={payment.id} className="border-t border-border-hairline t-cap text-text-muted"><td className="px-3 py-4 font-medium text-text-primary sm:px-5">{payment.customer}</td><td className="px-3 py-4 sm:px-5">{payment.invoice}</td><td className="px-3 py-4 sm:px-5">{payment.date}</td><td className="hidden px-5 py-4 md:table-cell">{payment.method}</td><td className="px-3 py-4 font-semibold text-text-primary sm:px-5">{currency(payment.amount)}</td></tr>)}</tbody></table></div>
      </div>
    </div>
  );
}

function CreditNotesWorkspace() {
  return (
    <div className="flex flex-col gap-6 p-5 sm:p-8">
      <WorkspaceHeading title="Credit notes" subtitle="Track issued credits, applied balances, and customer adjustments." action={<button type="button" className="btn btn-primary"><Icon name="add" className="text-[18px]" /> New credit note</button>} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3"><Metric label="Issued this month" value="$4,180.00" note="6 credit notes" /><Metric label="Open balance" value="$1,550.00" note="Available to apply" /><Metric label="Applied" value="$2,630.00" note="Against customer invoices" /></div>
      <div className="overflow-hidden rounded-xl border border-border-hairline bg-white"><div className="flex items-center justify-between border-b border-border-hairline px-4 py-4 sm:px-5"><h2 className="t-title text-text-primary">Credit note register</h2><button type="button" className="btn btn-soft !min-h-9"><Icon name="filter_list" className="text-[18px]" /> Filter</button></div><div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left"><thead className="bg-surface-container-low t-meta uppercase tracking-wide text-text-subtle"><tr>{["Number", "Customer", "Date", "Reason", "Status", "Amount"].map((label) => <th key={label} className="px-5 py-3 font-medium">{label}</th>)}</tr></thead><tbody>{notes.map((note) => <tr key={note.number} className="border-t border-border-hairline t-cap text-text-muted"><td className="px-5 py-4 font-medium text-text-primary">{note.number}</td><td className="px-5 py-4">{note.customer}</td><td className="px-5 py-4">{note.date}</td><td className="px-5 py-4">{note.reason}</td><td className="px-5 py-4"><span className="statusbadge bg-surface-container-low text-text-primary">{note.status}</span></td><td className="px-5 py-4 font-semibold text-text-primary">{currency(note.amount)}</td></tr>)}</tbody></table></div></div>
    </div>
  );
}

function TimeTrackingWorkspace() {
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [hours, setHours] = useState(18.5);
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [running]);
  const formatted = `${String(Math.floor(seconds / 3600)).padStart(2, "0")}:${String(Math.floor((seconds % 3600) / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const saveEntry = () => {
    if (seconds === 0) return;
    setHours((value) => value + seconds / 3600);
    setSeconds(0);
    setRunning(false);
  };
  return (
    <div className="flex flex-col gap-6 p-5 sm:p-8">
      <WorkspaceHeading title="Time tracking" subtitle="Capture billable work by project and turn approved hours into invoice line items." />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3"><Metric label="Billable this week" value={`${hours.toFixed(1)} hrs`} note="Across 4 active projects" /><Metric label="Ready to invoice" value="12.0 hrs" note="$2,400.00 at current rates" /><Metric label="Unbilled value" value="$6,840.00" note="7 approved time entries" /></div>
      <section className="grid gap-6 rounded-xl border border-border-hairline bg-white p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-7">
        <div><p className="t-meta uppercase tracking-wide text-text-subtle">Active project</p><h2 className="mt-2 t-title text-text-primary">Platform reliability review</h2><p className="mt-1 t-cap text-text-muted">Acme Global Retail · Billable at $200 / hour</p><label className="mt-5 flex max-w-xl flex-col gap-1.5 t-meta text-text-muted">Work description<input className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary" defaultValue="Quarterly service review and capacity planning" /></label></div>
        <div className="flex flex-col items-center gap-3"><p className="font-mono text-4xl font-semibold tracking-tight text-text-primary" aria-live="polite">{formatted}</p><div className="flex gap-2"><button type="button" className="btn btn-primary" onClick={() => setRunning((value) => !value)}><Icon name={running ? "pause" : "play_arrow"} className="text-[18px]" />{running ? "Pause timer" : "Start timer"}</button><button type="button" className="btn btn-soft" onClick={saveEntry} disabled={seconds === 0}>Save entry</button></div></div>
      </section>
      <section className="overflow-hidden rounded-xl border border-border-hairline bg-white"><div className="border-b border-border-hairline px-5 py-4"><h2 className="t-title text-text-primary">This week</h2></div><div className="divide-y divide-border-hairline">{[["Platform reliability review", "Acme Global Retail", "8.0 hrs", "$1,600.00"], ["Q1 product planning", "Linear Orbit LLC", "6.5 hrs", "$1,300.00"], ["Design system support", "Figma Design Systems", "4.0 hrs", "$800.00"]].map((entry) => <div key={entry[0]} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><span><span className="block t-cap font-medium text-text-primary">{entry[0]}</span><span className="t-meta text-text-muted">{entry[1]}</span></span><span className="flex gap-6 t-cap text-text-muted"><span>{entry[2]}</span><span className="font-semibold text-text-primary">{entry[3]}</span></span></div>)}</div></section>
    </div>
  );
}

function AccountantWorkspace() {
  return (
    <div className="flex flex-col gap-6 p-5 sm:p-8">
      <WorkspaceHeading title="Accountant" subtitle="Review the chart of accounts and keep the general ledger organized." action={<button type="button" className="btn btn-primary"><Icon name="add" className="text-[18px]" /> Add account</button>} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3"><Metric label="Active accounts" value="42" note="Across 5 account types" /><Metric label="Uncategorized" value="14 items" note="$18,490.00 to review" /><Metric label="Last close" value="Feb 28, 2026" note="February books reconciled" /></div>
      <div className="overflow-hidden rounded-xl border border-border-hairline bg-white"><div className="flex items-center justify-between border-b border-border-hairline px-4 py-4 sm:px-5"><h2 className="t-title text-text-primary">Chart of accounts</h2><button type="button" className="btn btn-soft !min-h-9"><Icon name="search" className="text-[18px]" /> Search</button></div><div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left"><thead className="bg-surface-container-low t-meta uppercase tracking-wide text-text-subtle"><tr>{["Code", "Account", "Type", "Balance"].map((label) => <th key={label} className="px-5 py-3 font-medium">{label}</th>)}</tr></thead><tbody>{accounts.map((account) => <tr key={account[0]} className="border-t border-border-hairline t-cap text-text-muted"><td className="px-5 py-4 font-mono">{account[0]}</td><td className="px-5 py-4 font-medium text-text-primary">{account[1]}</td><td className="px-5 py-4">{account[2]}</td><td className="px-5 py-4 font-semibold text-text-primary">{account[3]}</td></tr>)}</tbody></table></div></div>
      <section className="rounded-xl border border-border-hairline bg-white p-5"><h2 className="t-title text-text-primary">Journal entry review</h2><p className="mt-2 t-cap leading-relaxed text-text-muted">No journal entries are waiting for approval. Use a journal entry to record accruals, corrections, and period-end adjustments.</p><button type="button" className="btn btn-soft mt-4 !min-h-10">View journal entries</button></section>
    </div>
  );
}

function ReportsWorkspace() {
  const [report, setReport] = useState("Profit & Loss");
  const reportTabs = ["Profit & Loss", "Balance Sheet", "AR Aging"];
  const rows = report === "Profit & Loss" ? [["Subscription revenue", "$486,200.00"], ["Professional services", "$84,600.00"], ["Total income", "$570,800.00"], ["Cloud infrastructure", "($77,700.00)"], ["Payroll & benefits", "($212,400.00)"], ["Operating income", "$280,700.00"]] : report === "Balance Sheet" ? [["Cash and cash equivalents", "$108,425.17"], ["Accounts receivable", "$142,850.00"], ["Total assets", "$318,224.17"], ["Accounts payable", "$38,420.00"], ["Retained earnings", "$279,804.17"]] : [["Current · 0–30 days", "$118,400.00"], ["31–60 days", "$14,200.00"], ["61–90 days", "$6,850.00"], ["Over 90 days", "$3,400.00"], ["Total receivables", "$142,850.00"]];
  return (
    <div className="flex flex-col gap-6 p-5 sm:p-8">
      <WorkspaceHeading title="Reports" subtitle="Explore key financial statements and receivables using the sample ledger." action={<button type="button" className="btn btn-soft"><Icon name="download" className="text-[18px]" /> Export report</button>} />
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Financial reports">{reportTabs.map((tab) => <button key={tab} type="button" role="tab" aria-selected={report === tab} className={`tab ${report === tab ? "active" : ""}`} onClick={() => setReport(tab)}>{tab}</button>)}</div>
      <section className="overflow-hidden rounded-xl border border-border-hairline bg-white"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-hairline px-5 py-4"><div><h2 className="t-title text-text-primary">{report}</h2><p className="mt-1 t-meta text-text-muted">February 1 – 28, 2026 · USD</p></div><button type="button" className="btn btn-soft !min-h-9"><Icon name="calendar_month" className="text-[18px]" /> This month</button></div><div className="divide-y divide-border-hairline">{rows.map(([label, value], index) => <div key={label} className={`flex items-center justify-between gap-4 px-5 py-4 t-cap ${index === rows.length - 1 ? "font-semibold text-text-primary" : "text-text-muted"}`}><span>{label}</span><span className="font-mono">{value}</span></div>)}</div></section>
      <p className="rounded-lg bg-surface-container-low px-4 py-3 t-meta leading-relaxed text-text-muted">Illustrative sample figures only. They are not calculated from a verified accounting database.</p>
    </div>
  );
}

function DocumentsWorkspace() {
  const [addedFiles, setAddedFiles] = useState<string[]>([]);
  return (
    <div className="flex flex-col gap-6 p-5 sm:p-8">
      <WorkspaceHeading title="Documents" subtitle="Keep tax forms, banking instructions, and close materials together for your finance team." action={<label className="btn btn-primary cursor-pointer"><Icon name="upload_file" className="text-[18px]" /> Add files<input type="file" multiple className="sr-only" onChange={(event) => { const names = Array.from(event.target.files ?? []).map((file) => file.name); if (names.length) setAddedFiles((current) => [...names, ...current]); }} /></label>} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3"><Metric label="Documents" value={`${documents.length + addedFiles.length}`} note="In this browser preview" /><Metric label="Tax forms" value="4 files" note="W-9 and annual filings" /><Metric label="Storage" value="Local preview" note="Files are not uploaded or shared" /></div>
      <section className="overflow-hidden rounded-xl border border-border-hairline bg-white"><div className="border-b border-border-hairline px-5 py-4"><h2 className="t-title text-text-primary">Document vault</h2></div><div className="divide-y divide-border-hairline">{[...addedFiles.map((name) => ({ name, type: "Added in this session", updated: "Just now", size: "Selected locally" })), ...documents].map((doc) => <div key={`${doc.name}-${doc.updated}`} className="flex flex-wrap items-center gap-3 px-5 py-4"><span className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-container-low text-text-muted"><Icon name="description" className="text-[20px]" /></span><div className="min-w-0 flex-1"><p className="truncate t-cap font-medium text-text-primary">{doc.name}</p><p className="mt-1 t-meta text-text-muted">{doc.type} · Updated {doc.updated}</p></div><span className="t-meta text-text-muted">{doc.size}</span><button type="button" className="tap flex h-10 w-10 items-center justify-center rounded-lg text-text-muted hover:bg-surface-hover" aria-label={`More actions for ${doc.name}`}><Icon name="more_horiz" /></button></div>)}</div></section>
      <p className="rounded-lg bg-surface-container-low px-4 py-3 t-meta leading-relaxed text-text-muted">Files selected here are only displayed in this browser session; this demo does not upload or persist file contents.</p>
    </div>
  );
}

export function FinancialWorkspaceScreen() {
  const activeNav = useInvoiceStore((state) => state.activeNav);
  if (activeNav === "Payments Received") return <PaymentsWorkspace />;
  if (activeNav === "Credit Notes") return <CreditNotesWorkspace />;
  if (activeNav === "Time Tracking") return <TimeTrackingWorkspace />;
  if (activeNav === "Accountant") return <AccountantWorkspace />;
  if (activeNav === "Reports") return <ReportsWorkspace />;
  return <DocumentsWorkspace />;
}
