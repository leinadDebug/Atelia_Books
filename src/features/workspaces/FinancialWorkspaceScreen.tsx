import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Icon } from "../../components/Icon";
import { recordInvoicePayment, showInvoices, showWorkspace, upsertInvoice, useInvoiceStore } from "../invoices/store";
import { useWorkspace } from "../organizations/store";
import { useOrganizationValue } from "../../store/useOrganizationValue";
import { setStatus as setBillStatus, useBillStore } from "../bills/store";
import { setStatus as setExpenseStatus, useExpenseStore } from "../expenses/store";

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
  const invoices = useInvoiceStore((state) => state.invoices);
  const [paymentsByOrganization, setPaymentsByOrganization] = useOrganizationValue<Record<string, Payment[]>>("payments-index", readPaymentsByOrganization());
  const payments = paymentsByOrganization[organizationId] ?? samplePayments;
  const totalPayments = payments.reduce((total, payment) => total + payment.amount, 0);
  const matchedPayments = payments.filter((payment) => invoices.some((invoice) => invoice.number === payment.invoice)).length;
  const openInvoiceBalance = invoices.reduce((total, invoice) => total + Math.max(0, invoice.amount - (invoice.paidAmount ?? (invoice.status === "paid" ? invoice.amount : 0))), 0);
  const [paymentDraft] = useState(() => {
    try {
      const raw = window.localStorage.getItem("books-enterprise-payment-draft-v1");
      return raw ? JSON.parse(raw) as { invoice?: string } : {};
    } catch {
      return {};
    }
  });
  const [formOpen, setFormOpen] = useState(Boolean(paymentDraft.invoice));
  const [saved, setSaved] = useState(false);
  const [formError, setFormError] = useState("");
  const [selectedInvoiceNumber, setSelectedInvoiceNumber] = useState(paymentDraft.invoice ?? invoices.find((invoice) => invoice.status !== "paid")?.number ?? "");
  const selectedInvoice = invoices.find((invoice) => invoice.number === selectedInvoiceNumber);
  useEffect(() => {
    if (paymentDraft.invoice) window.localStorage.removeItem("books-enterprise-payment-draft-v1");
  }, [paymentDraft.invoice]);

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
    const invoiceNumber = String(form.get("invoice") ?? "").trim();
    const amount = Number(form.get("amount"));
    const invoice = invoices.find((entry) => entry.number === invoiceNumber);
    if (!invoice || !Number.isFinite(amount) || amount <= 0) {
      setFormError("Choose an invoice and enter a valid payment amount.");
      return;
    }
    const balance = Math.max(0, invoice.amount - (invoice.paidAmount ?? (invoice.status === "paid" ? invoice.amount : 0)));
    if (amount > balance) {
      setFormError(`Payment exceeds this invoice's remaining balance of ${currency(balance)}.`);
      return;
    }
    recordInvoicePayment(invoice.id, amount);
    updatePayments((current) => [{ id: Date.now(), customer: invoice.client, invoice: invoice.number, date: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }), method: String(form.get("method") ?? "ACH transfer"), amount }, ...current]);
    setFormOpen(false);
    setFormError("");
    setSaved(true);
    window.setTimeout(() => setSaved(false), 3200);
  };

  return (
    <div className="flex flex-col gap-6 p-5 sm:p-8">
      <WorkspaceHeading title="Payments received" subtitle="Review customer payments and record transfers against open invoices." action={<button type="button" className="btn btn-primary" onClick={() => setFormOpen((open) => !open)}><Icon name="add" className="text-[18px]" /> Record payment</button>} />
      {saved && <p role="status" className="rounded-lg bg-surface-container-low px-4 py-3 t-cap text-text-primary">Payment recorded in this demo workspace.</p>}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Metric label="Payments recorded" value={currency(totalPayments)} note={`Across ${payments.length} customer payments`} />
        <Metric label="Open invoice balance" value={currency(openInvoiceBalance)} note="Across this organization&apos;s invoices" />
        <Metric label="Matched to invoices" value={`${matchedPayments} / ${payments.length}`} note="Records linked by invoice number" />
      </div>
      {formOpen && <form onSubmit={addPayment} className="grid gap-3 rounded-xl border border-border-hairline bg-white p-4 sm:grid-cols-5 sm:items-end">
        <div className="flex flex-col gap-1.5 t-meta text-text-muted"><span>Customer</span><span className="flex min-h-11 items-center rounded-lg bg-surface-container-low px-3 text-text-primary">{selectedInvoice?.client ?? "Choose an invoice"}</span></div>
        <label className="flex flex-col gap-1.5 t-meta text-text-muted">Invoice<select required name="invoice" value={selectedInvoiceNumber} onChange={(event) => { setSelectedInvoiceNumber(event.target.value); setFormError(""); }} className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary"><option value="">Select invoice</option>{invoices.map((invoice) => <option key={invoice.id} value={invoice.number} disabled={invoice.status === "paid"}>{invoice.number} · {invoice.client} · {currency(Math.max(0, invoice.amount - (invoice.paidAmount ?? 0)))}</option>)}</select></label>
        <label className="flex flex-col gap-1.5 t-meta text-text-muted">Amount<input required name="amount" type="number" min="0.01" max={selectedInvoice ? Math.max(0, selectedInvoice.amount - (selectedInvoice.paidAmount ?? 0)) : undefined} step="0.01" className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary" placeholder="0.00" /></label>
        <label className="flex flex-col gap-1.5 t-meta text-text-muted">Method<select name="method" className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary"><option>ACH transfer</option><option>Card</option><option>Wire transfer</option><option>Cash</option></select></label>
        <button type="submit" className="btn btn-primary">Save payment</button>
        {formError && <p role="alert" className="sm:col-span-5 t-cap text-error">{formError}</p>}
      </form>}
      <div className="overflow-hidden rounded-xl border border-border-hairline bg-white">
        <div className="flex items-center justify-between border-b border-border-hairline px-4 py-4 sm:px-5"><h2 className="t-title text-text-primary">Recent payments</h2><span className="t-meta text-text-muted">{payments.length} records</span></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[600px] text-left md:min-w-[720px]"><thead className="bg-surface-container-low t-meta uppercase tracking-wide text-text-subtle"><tr>{["Customer", "Invoice", "Date", "Method", "Amount"].map((label) => <th key={label} className={`px-3 py-3 font-medium sm:px-5 ${label === "Method" ? "hidden md:table-cell" : ""}`}>{label}</th>)}</tr></thead><tbody>{payments.map((payment) => <tr key={payment.id} className="border-t border-border-hairline t-cap text-text-muted"><td className="px-3 py-4 font-medium text-text-primary sm:px-5">{payment.customer}</td><td className="px-3 py-4 sm:px-5">{payment.invoice}</td><td className="px-3 py-4 sm:px-5">{payment.date}</td><td className="hidden px-5 py-4 md:table-cell">{payment.method}</td><td className="px-3 py-4 font-semibold text-text-primary sm:px-5">{currency(payment.amount)}</td></tr>)}</tbody></table></div>
      </div>
    </div>
  );
}

type SalesOrder = { number: string; customer: string; reference: string; date: string; amount: number; status: string };

function SalesOrdersWorkspace() {
  const [orders, setOrders] = useOrganizationValue<SalesOrder[]>("sales-orders", []);
  const invoices = useInvoiceStore((state) => state.invoices);
  const [formOpen, setFormOpen] = useState(() => {
    try {
      return window.localStorage.getItem("books-enterprise-new-sales-order-v1") === "1";
    } catch {
      return false;
    }
  });
  useEffect(() => {
    if (formOpen) window.localStorage.removeItem("books-enterprise-new-sales-order-v1");
  }, [formOpen]);
  const convertToInvoice = (order: SalesOrder) => {
    if (order.status === "Invoiced") return;
    const sequence = Math.max(0, ...invoices.map((invoice) => Number(invoice.number.replace(/\D/g, "")) || 0)) + 1;
    const invoiceNumber = `INV-${String(sequence).padStart(6, "0")}`;
    upsertInvoice({ id: `inv-${sequence}`, number: invoiceNumber, client: order.customer, amount: order.amount, status: "draft", dateText: `${new Date().toLocaleDateString("en-US")} · From ${order.number}`, hint: "Created from sales order", hintTone: "subtle" });
    setOrders((current) => current.map((entry) => entry.number === order.number ? { ...entry, status: "Invoiced" } : entry));
    showInvoices();
  };
  const addOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const customer = String(form.get("customer") ?? "").trim();
    const reference = String(form.get("reference") ?? "").trim();
    const amount = Number(form.get("amount"));
    if (!customer || !Number.isFinite(amount) || amount <= 0) return;
    const serial = Math.max(0, ...orders.map((order) => Number(order.number.replace("SO-", "")) || 0)) + 1;
    setOrders((current) => [{ number: `SO-${String(serial).padStart(4, "0")}`, customer, reference, date: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }), amount, status: "Draft" }, ...current]);
    setFormOpen(false);
  };
  return <div className="flex flex-col gap-6 p-5 sm:p-8">
    <WorkspaceHeading title="Sales orders" subtitle="Capture approved customer orders before converting them into invoices." action={<button type="button" className="btn btn-primary" onClick={() => setFormOpen((open) => !open)} aria-expanded={formOpen}><Icon name="add" className="text-[18px]" /> New order</button>} />
    {formOpen && <form onSubmit={addOrder} className="grid gap-3 rounded-xl border border-border-hairline bg-white p-4 sm:grid-cols-4 sm:items-end"><label className="flex flex-col gap-1.5 t-meta text-text-muted">Customer<input required name="customer" maxLength={100} className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary" placeholder="Customer name" /></label><label className="flex flex-col gap-1.5 t-meta text-text-muted">Purchase order reference<input name="reference" maxLength={40} className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary" placeholder="PO-1001" /></label><label className="flex flex-col gap-1.5 t-meta text-text-muted">Order total<input required name="amount" type="number" min="0.01" step="0.01" className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary" placeholder="0.00" /></label><button type="submit" className="btn btn-primary">Save order</button></form>}
    <section className="overflow-hidden rounded-xl border border-border-hairline bg-white"><div className="flex items-center justify-between border-b border-border-hairline px-5 py-4"><h2 className="t-title text-text-primary">Order register</h2><span className="t-meta text-text-muted">{orders.length} orders</span></div><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left"><thead className="bg-surface-container-low t-meta uppercase tracking-wide text-text-subtle"><tr>{["Order", "Customer", "PO reference", "Date", "Status", "Total", "Actions"].map((label) => <th key={label} className="px-5 py-3 font-medium">{label}</th>)}</tr></thead><tbody>{orders.map((order) => <tr key={order.number} className="border-t border-border-hairline t-cap text-text-muted"><td className="px-5 py-4 font-medium text-text-primary">{order.number}</td><td className="px-5 py-4">{order.customer}</td><td className="px-5 py-4">{order.reference || "—"}</td><td className="px-5 py-4">{order.date}</td><td className="px-5 py-4">{order.status}</td><td className="px-5 py-4 font-semibold text-text-primary">{currency(order.amount)}</td><td className="px-5 py-4"><button type="button" className="btn btn-soft !min-h-9" disabled={order.status === "Invoiced"} onClick={() => convertToInvoice(order)}>{order.status === "Invoiced" ? "Invoiced" : "Create invoice"}</button></td></tr>)}</tbody></table>{orders.length === 0 && <p className="px-5 py-10 text-center t-cap text-text-muted">No sales orders yet. Create one to start the order-to-invoice workflow.</p>}</div></section>
  </div>;
}

function CreditNotesWorkspace() {
  const [creditNotes, setCreditNotes] = useOrganizationValue("credit-notes", notes);
  const [formOpen, setFormOpen] = useState(false);
  const [message, setMessage] = useState("");
  const issuedCreditTotal = creditNotes.filter((note) => note.status === "Issued").reduce((total, note) => total + note.amount, 0);
  const openCreditTotal = creditNotes.filter((note) => note.status === "Draft").reduce((total, note) => total + note.amount, 0);
  const appliedCreditTotal = creditNotes.filter((note) => note.status === "Applied").reduce((total, note) => total + note.amount, 0);
  const addCreditNote = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const customer = String(form.get("customer") ?? "").trim();
    const reason = String(form.get("reason") ?? "").trim();
    const amount = Number(form.get("amount"));
    if (!customer || !reason || !Number.isFinite(amount) || amount <= 0) return;
    const nextNumber = Math.max(2041, ...creditNotes.map((note) => Number(note.number.replace("CN-", "")) || 0)) + 1;
    setCreditNotes((current) => [{ number: `CN-${nextNumber}`, customer, date: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }), reason, amount, status: "Draft" }, ...current]);
    setFormOpen(false);
    setMessage("Draft credit note saved to this organization.");
    window.setTimeout(() => setMessage(""), 3000);
  };
  return (
    <div className="flex flex-col gap-6 p-5 sm:p-8">
      <WorkspaceHeading title="Credit notes" subtitle="Track issued credits, applied balances, and customer adjustments." action={<button type="button" className="btn btn-primary" onClick={() => setFormOpen((open) => !open)} aria-expanded={formOpen}><Icon name="add" className="text-[18px]" /> New credit note</button>} />
      {message && <p role="status" className="rounded-lg bg-surface-container-low px-4 py-3 t-cap text-text-primary">{message}</p>}
      {formOpen && <form onSubmit={addCreditNote} className="grid gap-3 rounded-xl border border-border-hairline bg-white p-4 sm:grid-cols-4 sm:items-end"><label className="flex flex-col gap-1.5 t-meta text-text-muted">Customer<input required name="customer" maxLength={100} className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary" placeholder="Customer name" /></label><label className="flex flex-col gap-1.5 t-meta text-text-muted">Reason<input required name="reason" maxLength={120} className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary" placeholder="Adjustment reason" /></label><label className="flex flex-col gap-1.5 t-meta text-text-muted">Amount<input required name="amount" type="number" min="0.01" step="0.01" className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary" placeholder="0.00" /></label><button type="submit" className="btn btn-primary">Save draft</button></form>}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3"><Metric label="Issued" value={currency(issuedCreditTotal)} note={`${creditNotes.filter((note) => note.status === "Issued").length} notes`} /><Metric label="Open balance" value={currency(openCreditTotal)} note="Draft credits available to apply" /><Metric label="Applied" value={currency(appliedCreditTotal)} note="Against customer invoices" /></div>
      <div className="overflow-hidden rounded-xl border border-border-hairline bg-white"><div className="flex items-center justify-between border-b border-border-hairline px-4 py-4 sm:px-5"><h2 className="t-title text-text-primary">Credit note register</h2><span className="t-meta text-text-muted">{creditNotes.length} records</span></div><div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left"><thead className="bg-surface-container-low t-meta uppercase tracking-wide text-text-subtle"><tr>{["Number", "Customer", "Date", "Reason", "Status", "Amount"].map((label) => <th key={label} className="px-5 py-3 font-medium">{label}</th>)}</tr></thead><tbody>{creditNotes.map((note) => <tr key={note.number} className="border-t border-border-hairline t-cap text-text-muted"><td className="px-5 py-4 font-medium text-text-primary">{note.number}</td><td className="px-5 py-4">{note.customer}</td><td className="px-5 py-4">{note.date}</td><td className="px-5 py-4">{note.reason}</td><td className="px-5 py-4"><span className="statusbadge bg-surface-container-low text-text-primary">{note.status}</span></td><td className="px-5 py-4 font-semibold text-text-primary">{currency(note.amount)}</td></tr>)}</tbody></table></div></div>
    </div>
  );
}

type TimeEntry = { id: string; project: string; customer: string; description: string; seconds: number; savedAt: string };

function TimeTrackingWorkspace() {
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [description, setDescription] = useState("Quarterly service review and capacity planning");
  const [entries, setEntries] = useOrganizationValue<TimeEntry[]>("time-entries", []);
  const hours = 18.5 + entries.reduce((total, entry) => total + entry.seconds / 3600, 0);
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [running]);
  const formatted = `${String(Math.floor(seconds / 3600)).padStart(2, "0")}:${String(Math.floor((seconds % 3600) / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const saveEntry = () => {
    if (seconds === 0 || !description.trim()) return;
    setEntries((current) => [{ id: `TIME-${Date.now()}`, project: "Platform reliability review", customer: "Acme Global Retail", description: description.trim(), seconds, savedAt: new Date().toISOString() }, ...current]);
    setSeconds(0);
    setRunning(false);
  };
  return (
    <div className="flex flex-col gap-6 p-5 sm:p-8">
      <WorkspaceHeading title="Time tracking" subtitle="Capture billable work by project and turn approved hours into invoice line items." />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3"><Metric label="Billable this week" value={`${hours.toFixed(1)} hrs`} note="Across 4 active projects" /><Metric label="Ready to invoice" value="12.0 hrs" note="$2,400.00 at current rates" /><Metric label="Unbilled value" value="$6,840.00" note="7 approved time entries" /></div>
      <section className="grid gap-6 rounded-xl border border-border-hairline bg-white p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-7">
        <div><p className="t-meta uppercase tracking-wide text-text-subtle">Active project</p><h2 className="mt-2 t-title text-text-primary">Platform reliability review</h2><p className="mt-1 t-cap text-text-muted">Acme Global Retail · Billable at $200 / hour</p><label className="mt-5 flex max-w-xl flex-col gap-1.5 t-meta text-text-muted">Work description<input className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary" value={description} maxLength={240} onChange={(event) => setDescription(event.target.value)} /></label></div>
        <div className="flex flex-col items-center gap-3"><p className="font-mono text-4xl font-semibold tracking-tight text-text-primary" aria-live="polite">{formatted}</p><div className="flex gap-2"><button type="button" className="btn btn-primary" onClick={() => setRunning((value) => !value)}><Icon name={running ? "pause" : "play_arrow"} className="text-[18px]" />{running ? "Pause timer" : "Start timer"}</button><button type="button" className="btn btn-soft" onClick={saveEntry} disabled={seconds === 0}>Save entry</button></div></div>
      </section>
      <section className="overflow-hidden rounded-xl border border-border-hairline bg-white"><div className="border-b border-border-hairline px-5 py-4"><h2 className="t-title text-text-primary">This week</h2></div><div className="divide-y divide-border-hairline">{[...entries.map((entry) => [entry.project, entry.customer, `${(entry.seconds / 3600).toFixed(2)} hrs`, currency(entry.seconds / 3600 * 200), entry.description] as string[]), ["Platform reliability review", "Acme Global Retail", "8.0 hrs", "$1,600.00", "Sample entry"], ["Q1 product planning", "Linear Orbit LLC", "6.5 hrs", "$1,300.00", "Sample entry"], ["Design system support", "Figma Design Systems", "4.0 hrs", "$800.00", "Sample entry"]].map((entry, index) => <div key={`${entry[0]}-${index}`} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><span><span className="block t-cap font-medium text-text-primary">{entry[0]}</span><span className="t-meta text-text-muted">{entry[1]}{entry[4] ? ` · ${entry[4]}` : ""}</span></span><span className="flex gap-6 t-cap text-text-muted"><span>{entry[2]}</span><span className="font-semibold text-text-primary">{entry[3]}</span></span></div>)}</div></section>
    </div>
  );
}

type JournalEntry = {
  id: string;
  date: string;
  memo: string;
  debitAccount: string;
  creditAccount: string;
  amount: number;
  status: "Draft" | "Awaiting approval" | "Approved" | "Rejected";
  createdAt: string;
  decisionAt?: string;
  decisionBy?: string;
  decisionNote?: string;
};

function JournalEntriesWorkspace() {
  const [journalEntries, setJournalEntries] = useOrganizationValue<JournalEntry[]>("journal-entries", []);
  const [formOpen, setFormOpen] = useState(false);
  const [formError, setFormError] = useState("");
  const [saved, setSaved] = useState(false);
  const [accountList] = useOrganizationValue<string[][]>("chart-of-accounts", accounts);
  const pendingCount = journalEntries.filter((entry) => entry.status === "Awaiting approval").length;
  const approvedCount = journalEntries.filter((entry) => entry.status === "Approved").length;
  const createEntry = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const memo = String(form.get("memo") ?? "").trim();
    const debitAccount = String(form.get("debitAccount") ?? "");
    const creditAccount = String(form.get("creditAccount") ?? "");
    const debit = Math.round(Number(form.get("debit")) * 100);
    const credit = Math.round(Number(form.get("credit")) * 100);
    if (!memo || !debitAccount || !creditAccount || debitAccount === creditAccount || !Number.isSafeInteger(debit) || debit <= 0 || debit !== credit) {
      setFormError("Choose different accounts and enter equal, positive debit and credit amounts.");
      return;
    }
    setJournalEntries((current) => [{
      id: `JE-${Date.now()}`,
      date: String(form.get("date") || new Date().toISOString().slice(0, 10)),
      memo,
      debitAccount,
      creditAccount,
      amount: debit / 100,
      status: "Awaiting approval",
      createdAt: new Date().toISOString(),
    }, ...current]);
    setFormError("");
    setFormOpen(false);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 3200);
  };
  return <div className="flex flex-col gap-6 p-5 sm:p-8">
    <WorkspaceHeading title="Journal entries" subtitle="Record balanced adjustments, accruals, and corrections, then route each entry for approval before posting." action={<button type="button" className="btn btn-primary" onClick={() => setFormOpen((open) => !open)} aria-expanded={formOpen}><Icon name="add" className="text-[18px]" /> New journal entry</button>} />
    {saved && <p role="status" className="rounded-lg bg-surface-container-low px-4 py-3 t-cap text-text-primary">Journal entry submitted to the approval queue.</p>}
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3"><Metric label="Awaiting approval" value={`${pendingCount}`} note="Entries held from posting" /><Metric label="Approved" value={`${approvedCount}`} note="Cleared by an approver" /><Metric label="Total journal entries" value={`${journalEntries.length}`} note="For this organization" /></div>
    {formOpen && <form onSubmit={createEntry} className="grid gap-3 rounded-xl border border-border-hairline bg-white p-4 sm:grid-cols-2 sm:p-5">
      <label className="flex flex-col gap-1.5 t-meta text-text-muted">Entry date<input required name="date" type="date" defaultValue={new Date().toISOString().slice(0, 10)} className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary" /></label>
      <label className="flex flex-col gap-1.5 t-meta text-text-muted">Description<input required name="memo" maxLength={160} className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary" placeholder="Month-end accrual" /></label>
      <label className="flex flex-col gap-1.5 t-meta text-text-muted">Debit account<select required name="debitAccount" className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary"><option value="">Select account</option>{accountList.map((account) => <option key={account[0]} value={`${account[0]} · ${account[1]}`}>{account[0]} · {account[1]}</option>)}</select></label>
      <label className="flex flex-col gap-1.5 t-meta text-text-muted">Credit account<select required name="creditAccount" className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary"><option value="">Select account</option>{accountList.map((account) => <option key={account[0]} value={`${account[0]} · ${account[1]}`}>{account[0]} · {account[1]}</option>)}</select></label>
      <label className="flex flex-col gap-1.5 t-meta text-text-muted">Debit<input required name="debit" type="number" min="0.01" step="0.01" className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary" placeholder="0.00" /></label>
      <label className="flex flex-col gap-1.5 t-meta text-text-muted">Credit<input required name="credit" type="number" min="0.01" step="0.01" className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary" placeholder="0.00" /></label>
      {formError && <p role="alert" className="sm:col-span-2 t-cap text-error">{formError}</p>}
      <div className="flex flex-wrap gap-2 sm:col-span-2"><button type="submit" className="btn btn-primary">Submit for approval</button><button type="button" className="btn btn-soft" onClick={() => { setFormOpen(false); setFormError(""); }}>Cancel</button></div>
    </form>}
    <section className="overflow-hidden rounded-xl border border-border-hairline bg-white"><div className="flex items-center justify-between border-b border-border-hairline px-4 py-4 sm:px-5"><h2 className="t-title text-text-primary">Journal register</h2><span className="t-meta text-text-muted">{journalEntries.length} entries</span></div><div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left"><thead className="bg-surface-container-low t-meta uppercase tracking-wide text-text-subtle"><tr>{["Entry", "Date", "Description", "Debit account", "Credit account", "Amount", "Status"].map((label) => <th key={label} className="px-4 py-3 font-medium">{label}</th>)}</tr></thead><tbody>{journalEntries.map((entry) => <tr key={entry.id} className="border-t border-border-hairline t-cap text-text-muted"><td className="px-4 py-4 font-mono text-text-primary">{entry.id}</td><td className="px-4 py-4">{entry.date}</td><td className="px-4 py-4 font-medium text-text-primary">{entry.memo}</td><td className="px-4 py-4">{entry.debitAccount}</td><td className="px-4 py-4">{entry.creditAccount}</td><td className="px-4 py-4 font-semibold text-text-primary">{currency(entry.amount)}</td><td className="px-4 py-4"><span className="statusbadge bg-surface-container-low text-text-primary">{entry.status}</span>{entry.decisionNote && <span className="mt-1 block t-meta">{entry.decisionNote}</span>}</td></tr>)}</tbody></table>{journalEntries.length === 0 && <p className="px-5 py-10 text-center t-cap text-text-muted">No journal entries yet. New entries must balance before they can be submitted.</p>}</div></section>
  </div>;
}

function BillExpenseApprovalQueue() {
  const allBills = useBillStore((state) => state.bills);
  const allExpenses = useExpenseStore((state) => state.expenses);
  const bills = allBills.filter((bill) => bill.status === "open" || bill.status === "overdue");
  const expenses = allExpenses.filter((expense) => expense.status === "pending");
  const [decisions, setDecisions] = useOrganizationValue<{ id: string; item: string; decision: string; decidedAt: string }[]>("source-approval-decisions", []);
  const recordDecision = (id: string, item: string, approve: boolean) => setDecisions((current) => [{ id: `${id}-${Date.now()}`, item, decision: approve ? "Approved" : "Returned to draft", decidedAt: new Date().toISOString() }, ...current].slice(0, 50));
  const decideBill = (id: string, number: string, approve: boolean) => { setBillStatus(id, approve ? "approved" : "draft"); recordDecision(id, `Bill · ${number}`, approve); };
  const decideExpense = (id: string, number: string, approve: boolean) => { setExpenseStatus([id], approve ? "posted" : "draft"); recordDecision(id, `Expense · ${number}`, approve); };
  if (bills.length === 0 && expenses.length === 0 && decisions.length === 0) return null;
  return <section className="overflow-hidden rounded-xl border border-border-hairline bg-white">
    <div className="flex items-center justify-between border-b border-border-hairline px-4 py-4 sm:px-5"><h2 className="t-title text-text-primary">Bills &amp; expenses</h2><span className="t-meta text-text-muted">{bills.length + expenses.length} pending</span></div>
    <div className="divide-y divide-border-hairline">
      {bills.map((bill) => <article key={bill.id} className="flex flex-col gap-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="t-meta font-mono text-text-subtle">Bill · {bill.number}</p><h3 className="mt-1 t-title font-semibold text-text-primary">{bill.vendor}</h3><p className="mt-1 t-cap text-text-muted">{bill.dateText}</p></div><p className="font-mono text-lg font-semibold text-text-primary">{currency(bill.amount)}</p></div>
        <div className="flex flex-wrap gap-2"><button type="button" className="btn btn-primary !min-h-10" onClick={() => decideBill(bill.id, bill.number, true)}>Approve bill</button><button type="button" className="btn btn-soft !min-h-10" onClick={() => decideBill(bill.id, bill.number, false)}>Return to draft</button></div>
      </article>)}
      {expenses.map((expense) => <article key={expense.id} className="flex flex-col gap-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="t-meta font-mono text-text-subtle">Expense · {expense.id} · {expense.submittedBy}</p><h3 className="mt-1 t-title font-semibold text-text-primary">{expense.vendor}</h3><p className="mt-1 t-cap text-text-muted">{expense.category} · {expense.date}</p></div><p className="font-mono text-lg font-semibold text-text-primary">{currency(expense.amount)}</p></div>
        <div className="flex flex-wrap gap-2"><button type="button" className="btn btn-primary !min-h-10" onClick={() => decideExpense(expense.id, expense.id, true)}>Approve &amp; post</button><button type="button" className="btn btn-soft !min-h-10" onClick={() => decideExpense(expense.id, expense.id, false)}>Return to draft</button></div>
      </article>)}
    </div>
    {decisions.length > 0 && <div className="border-t border-border-hairline"><div className="px-4 py-3 sm:px-5"><h3 className="t-label font-semibold text-text-primary">Bill &amp; expense decision history</h3></div><div className="divide-y divide-border-hairline">{decisions.map((entry) => <div key={entry.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5"><div><p className="t-cap font-medium text-text-primary">{entry.item}</p><p className="t-meta text-text-muted">{new Date(entry.decidedAt).toLocaleString()}</p></div><span className="statusbadge bg-surface-container-low text-text-primary">{entry.decision}</span></div>)}</div></div>}
  </section>;
}

function ApprovalsWorkspace() {
  const [journalEntries, setJournalEntries] = useOrganizationValue<JournalEntry[]>("journal-entries", []);
  const allBills = useBillStore((state) => state.bills);
  const allExpenses = useExpenseStore((state) => state.expenses);
  const bills = allBills.filter((bill) => bill.status === "open" || bill.status === "overdue");
  const expenses = allExpenses.filter((expense) => expense.status === "pending");
  const organization = useWorkspace((state) => state.organizations.find((entry) => entry.id === state.activeOrganizationId));
  const [noteFor, setNoteFor] = useState("");
  const [decisionNote, setDecisionNote] = useState("");
  const pending = journalEntries.filter((entry) => entry.status === "Awaiting approval");
  const history = journalEntries.filter((entry) => entry.status === "Approved" || entry.status === "Rejected");
  const decide = (entryId: string, status: "Approved" | "Rejected") => {
    setJournalEntries((current) => current.map((entry) => entry.id === entryId ? { ...entry, status, decisionAt: new Date().toISOString(), decisionBy: organization?.name ? `${organization.name} approver` : "Approver", decisionNote: decisionNote.trim() || undefined } : entry));
    setNoteFor("");
    setDecisionNote("");
  };
  return <div className="flex flex-col gap-6 p-5 sm:p-8">
    <WorkspaceHeading title="Approvals" subtitle="Review submitted bills, expenses, and journal entries, then record decisions in this organization-scoped queue." />
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3"><Metric label="Awaiting review" value={`${pending.length + bills.length + expenses.length}`} note="Journals, bills, and expenses" /><Metric label="Approved" value={`${journalEntries.filter((entry) => entry.status === "Approved").length}`} note="Journal entries cleared to post" /><Metric label="Rejected" value={`${journalEntries.filter((entry) => entry.status === "Rejected").length}`} note="Journal entries returned to preparers" /></div>
    <BillExpenseApprovalQueue />
    <section className="overflow-hidden rounded-xl border border-border-hairline bg-white"><div className="flex items-center justify-between border-b border-border-hairline px-4 py-4 sm:px-5"><h2 className="t-title text-text-primary">Waiting for your review</h2><span className="t-meta text-text-muted">{pending.length} pending</span></div><div className="divide-y divide-border-hairline">{pending.map((entry) => <article key={entry.id} className="flex flex-col gap-4 p-4 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="t-meta font-mono text-text-subtle">{entry.id} · {entry.date}</p><h3 className="mt-1 t-title font-semibold text-text-primary">{entry.memo}</h3><p className="mt-1 t-cap text-text-muted">Debit {entry.debitAccount} · Credit {entry.creditAccount}</p></div><p className="font-mono text-lg font-semibold text-text-primary">{currency(entry.amount)}</p></div>{noteFor === entry.id && <label className="flex flex-col gap-1.5 t-meta text-text-muted">Decision note<input value={decisionNote} onChange={(event) => setDecisionNote(event.target.value)} maxLength={180} className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary" placeholder="Optional context for the audit trail" /></label>}<div className="flex flex-wrap gap-2"><button type="button" className="btn btn-primary !min-h-10" onClick={() => noteFor === entry.id ? decide(entry.id, "Approved") : setNoteFor(entry.id)}>{noteFor === entry.id ? "Confirm approval" : "Approve entry"}</button><button type="button" className="btn btn-soft !min-h-10" onClick={() => noteFor === entry.id ? decide(entry.id, "Rejected") : setNoteFor(entry.id)}>{noteFor === entry.id ? "Confirm rejection" : "Reject and return"}</button>{noteFor === entry.id && <button type="button" className="btn btn-soft !min-h-10" onClick={() => { setNoteFor(""); setDecisionNote(""); }}>Cancel</button>}</div></article>)}{pending.length === 0 && <p className="px-5 py-10 text-center t-cap text-text-muted">Nothing is waiting for review. Submitted journal entries will appear here.</p>}</div></section>
    <section className="overflow-hidden rounded-xl border border-border-hairline bg-white"><div className="border-b border-border-hairline px-4 py-4 sm:px-5"><h2 className="t-title text-text-primary">Decision history</h2></div><div className="divide-y divide-border-hairline">{history.map((entry) => <div key={entry.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5"><div><p className="t-cap font-medium text-text-primary">{entry.id} · {entry.memo}</p><p className="mt-1 t-meta text-text-muted">{entry.decisionBy ?? "Approver"} · {entry.decisionAt ? new Date(entry.decisionAt).toLocaleString() : ""}{entry.decisionNote ? ` · ${entry.decisionNote}` : ""}</p></div><span className="statusbadge bg-surface-container-low text-text-primary">{entry.status}</span></div>)}{history.length === 0 && <p className="px-5 py-8 text-center t-cap text-text-muted">Approval decisions will be retained here.</p>}</div></section>
  </div>;
}

function AccountantWorkspace() {
  const [accountList, setAccountList] = useOrganizationValue("chart-of-accounts", accounts);
  const [formOpen, setFormOpen] = useState(false);
  const [search, setSearch] = useState("");
  const addAccount = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const code = String(form.get("code") ?? "").trim();
    const name = String(form.get("name") ?? "").trim();
    if (!code || !name || accountList.some((account) => account[0] === code)) return;
    const amount = Number(form.get("balance")) || 0;
    setAccountList((current) => [[code, name, String(form.get("type") ?? "Expense"), currency(amount)], ...current]);
    setFormOpen(false);
  };
  const visibleAccounts = accountList.filter((account) => account.join(" ").toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="flex flex-col gap-6 p-5 sm:p-8">
      <WorkspaceHeading title="Accountant" subtitle="Review the chart of accounts and keep the general ledger organized." action={<button type="button" className="btn btn-primary" onClick={() => setFormOpen((open) => !open)} aria-expanded={formOpen}><Icon name="add" className="text-[18px]" /> Add account</button>} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3"><Metric label="Active accounts" value={`${accountList.length}`} note="In this organization" /><Metric label="Uncategorized" value="14 items" note="$18,490.00 to review" /><Metric label="Last close" value="Feb 28, 2026" note="February books reconciled" /></div>
      {formOpen && <form onSubmit={addAccount} className="grid gap-3 rounded-xl border border-border-hairline bg-white p-4 sm:grid-cols-4 sm:items-end"><label className="flex flex-col gap-1.5 t-meta text-text-muted">Code<input required name="code" maxLength={12} className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary" placeholder="7000" /></label><label className="flex flex-col gap-1.5 t-meta text-text-muted">Account name<input required name="name" maxLength={80} className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary" placeholder="Office supplies" /></label><label className="flex flex-col gap-1.5 t-meta text-text-muted">Type<select name="type" className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary"><option>Expense</option><option>Income</option><option>Bank</option><option>Current Asset</option><option>Current Liability</option></select></label><label className="flex flex-col gap-1.5 t-meta text-text-muted">Opening balance<input name="balance" type="number" step="0.01" className="field min-h-11 rounded-lg bg-surface-container-low px-3 text-text-primary" placeholder="0.00" /></label><button type="submit" className="btn btn-primary">Save account</button></form>}
      <div className="overflow-hidden rounded-xl border border-border-hairline bg-white"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-hairline px-4 py-4 sm:px-5"><h2 className="t-title text-text-primary">Chart of accounts</h2><label className="flex items-center gap-2 t-meta text-text-muted"><Icon name="search" className="text-[18px]" /><input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search chart of accounts" className="field min-h-9 w-40 rounded-lg bg-surface-container-low px-3 text-text-primary" placeholder="Search accounts" /></label></div><div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left"><thead className="bg-surface-container-low t-meta uppercase tracking-wide text-text-subtle"><tr>{["Code", "Account", "Type", "Balance"].map((label) => <th key={label} className="px-5 py-3 font-medium">{label}</th>)}</tr></thead><tbody>{visibleAccounts.map((account) => <tr key={account[0]} className="border-t border-border-hairline t-cap text-text-muted"><td className="px-5 py-4 font-mono">{account[0]}</td><td className="px-5 py-4 font-medium text-text-primary">{account[1]}</td><td className="px-5 py-4">{account[2]}</td><td className="px-5 py-4 font-semibold text-text-primary">{account[3]}</td></tr>)}</tbody></table></div></div>
      <section className="rounded-xl border border-border-hairline bg-white p-5"><h2 className="t-title text-text-primary">Close and controls</h2><p className="mt-2 t-cap leading-relaxed text-text-muted">Prepare balanced journal entries, route them for review, and track every approval decision for this organization.</p><div className="mt-4 flex flex-wrap gap-2"><button type="button" className="btn btn-primary !min-h-10" onClick={() => showWorkspace("Journal Entries")}>Open journal entries</button><button type="button" className="btn btn-soft !min-h-10" onClick={() => showWorkspace("Approvals")}>Review approvals</button><button type="button" className="btn btn-soft !min-h-10" onClick={() => showWorkspace("Reports")}>View financial reports</button></div></section>
    </div>
  );
}

function ReportsWorkspace() {
  const [report, setReport] = useState("Profit & Loss");
  const reportTabs = ["Profit & Loss", "Balance Sheet", "AR Aging"];
  const rows = report === "Profit & Loss" ? [["Subscription revenue", "$486,200.00"], ["Professional services", "$84,600.00"], ["Total income", "$570,800.00"], ["Cloud infrastructure", "($77,700.00)"], ["Payroll & benefits", "($212,400.00)"], ["Operating income", "$280,700.00"]] : report === "Balance Sheet" ? [["Cash and cash equivalents", "$108,425.17"], ["Accounts receivable", "$142,850.00"], ["Total assets", "$318,224.17"], ["Accounts payable", "$38,420.00"], ["Retained earnings", "$279,804.17"]] : [["Current · 0–30 days", "$118,400.00"], ["31–60 days", "$14,200.00"], ["61–90 days", "$6,850.00"], ["Over 90 days", "$3,400.00"], ["Total receivables", "$142,850.00"]];
  const exportReport = () => {
    const csv = [["Line item", "Amount"], ...rows].map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(",")).join("\\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${report.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="flex flex-col gap-6 p-5 sm:p-8">
      <WorkspaceHeading title="Reports" subtitle="Explore key financial statements and receivables using the sample ledger." action={<button type="button" className="btn btn-soft" onClick={exportReport}><Icon name="download" className="text-[18px]" /> Export report</button>} />
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Financial reports">{reportTabs.map((tab) => <button key={tab} type="button" role="tab" aria-selected={report === tab} className={`tab ${report === tab ? "active" : ""}`} onClick={() => setReport(tab)}>{tab}</button>)}</div>
      <section className="overflow-hidden rounded-xl border border-border-hairline bg-white"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-hairline px-5 py-4"><div><h2 className="t-title text-text-primary">{report}</h2><p className="mt-1 t-meta text-text-muted">February 1 – 28, 2026 · USD</p></div><button type="button" className="btn btn-soft !min-h-9"><Icon name="calendar_month" className="text-[18px]" /> This month</button></div><div className="divide-y divide-border-hairline">{rows.map(([label, value], index) => <div key={label} className={`flex items-center justify-between gap-4 px-5 py-4 t-cap ${index === rows.length - 1 ? "font-semibold text-text-primary" : "text-text-muted"}`}><span>{label}</span><span className="font-mono">{value}</span></div>)}</div></section>
      <p className="rounded-lg bg-surface-container-low px-4 py-3 t-meta leading-relaxed text-text-muted">Illustrative sample figures only. They are not calculated from a verified accounting database.</p>
    </div>
  );
}

function DocumentsWorkspace() {
  const [addedFiles, setAddedFiles] = useOrganizationValue<string[]>("documents", []);
  return (
    <div className="flex flex-col gap-6 p-5 sm:p-8">
      <WorkspaceHeading title="Documents" subtitle="Keep tax forms, banking instructions, and close materials together for your finance team." action={<label className="btn btn-primary cursor-pointer"><Icon name="upload_file" className="text-[18px]" /> Add files<input type="file" multiple className="sr-only" onChange={(event) => { const names = Array.from(event.target.files ?? []).map((file) => file.name); if (names.length) setAddedFiles((current) => [...names, ...current]); event.currentTarget.value = ""; }} /></label>} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3"><Metric label="Documents" value={`${documents.length + addedFiles.length}`} note="In this browser preview" /><Metric label="Tax forms" value="4 files" note="W-9 and annual filings" /><Metric label="Storage" value="Local preview" note="Metadata saved per organization" /></div>
      <section className="overflow-hidden rounded-xl border border-border-hairline bg-white"><div className="border-b border-border-hairline px-5 py-4"><h2 className="t-title text-text-primary">Document vault</h2></div><div className="divide-y divide-border-hairline">{[...addedFiles.map((name) => ({ name, type: "Added in browser", updated: "Saved locally", size: "File metadata" })), ...documents].map((doc) => <div key={`${doc.name}-${doc.updated}`} className="flex flex-wrap items-center gap-3 px-5 py-4"><span className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-container-low text-text-muted"><Icon name="description" className="text-[20px]" /></span><div className="min-w-0 flex-1"><p className="truncate t-cap font-medium text-text-primary">{doc.name}</p><p className="mt-1 t-meta text-text-muted">{doc.type} · Updated {doc.updated}</p></div><span className="t-meta text-text-muted">{doc.size}</span>{addedFiles.includes(doc.name) && <button type="button" className="tap flex h-10 w-10 items-center justify-center rounded-lg text-text-muted hover:bg-surface-hover" aria-label={`Remove ${doc.name}`} onClick={() => setAddedFiles((current) => current.filter((name) => name !== doc.name))}><Icon name="close" /></button>}</div>)}</div></section>
      <p className="rounded-lg bg-surface-container-low px-4 py-3 t-meta leading-relaxed text-text-muted">Only selected file names are saved in this browser, scoped to the active organization. File contents are not uploaded.</p>
    </div>
  );
}

export function FinancialWorkspaceScreen() {
  const activeNav = useInvoiceStore((state) => state.activeNav);
  if (activeNav === "Payments Received") return <PaymentsWorkspace />;
  if (activeNav === "Sales Orders") return <SalesOrdersWorkspace />;
  if (activeNav === "Credit Notes") return <CreditNotesWorkspace />;
  if (activeNav === "Time Tracking") return <TimeTrackingWorkspace />;
  if (activeNav === "Approvals") return <ApprovalsWorkspace />;
  if (activeNav === "Journal Entries") return <JournalEntriesWorkspace />;
  if (activeNav === "Accountant") return <AccountantWorkspace />;
  if (activeNav === "Reports") return <ReportsWorkspace />;
  return <DocumentsWorkspace />;
}
