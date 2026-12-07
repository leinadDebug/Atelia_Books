import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Icon } from "../../../components/Icon";
import { useToast } from "../../../components/Toast";
import { formatMoney } from "../../../lib/motion";
import { showInvoices, upsertInvoice } from "../../../features/invoices/store";
import type { Invoice } from "../../../types";

/**
 * Create-invoice document. This is not the app home — the invoices workspace stays at
 * `screen === 'invoices'`. Opened from New Invoice on both layouts.
 */

const TAX_RATE = 0.0825;
const RETAINER_AVAILABLE = 8420;
const INVOICE_ID = "inv-1094";
const INVOICE_NUMBER = "INV-001094";

const TERMS = [
  { id: "net30", label: "Net 30 (Dec 15, 2024)", due: "Dec 15, 2024" },
  { id: "receipt", label: "Due Upon Receipt", due: "Nov 15, 2024" },
  { id: "net15", label: "Net 15 (Nov 30, 2024)", due: "Nov 30, 2024" },
  { id: "net60", label: "Net 60 (Jan 14, 2025)", due: "Jan 14, 2025" },
] as const;

interface LineItem {
  id: string;
  name: string;
  sku: string;
  description: string;
  qty: number;
  rate: number;
}

interface Attachment {
  id: string;
  name: string;
  meta: string;
}

const STARTER_LINES: LineItem[] = [
  {
    id: "line-1",
    name: "Enterprise API Access (Tier 3)",
    sku: "SKU-API-90",
    description:
      "High-volume transactional event throughput (10M calls/mo SLA)",
    qty: 1,
    rate: 15000,
  },
  {
    id: "line-2",
    name: "Dedicated Infrastructure Support",
    sku: "SKU-ENG-12",
    description:
      "Enterprise Cloud Architect Tier retainer (Sprint 43 deployment)",
    qty: 50,
    rate: 150,
  },
  {
    id: "line-3",
    name: "Custom Webhook SLA Integration",
    sku: "SKU-SRV-04",
    description: "Redundant bridge gateway for zero-loss payment dispatch",
    qty: 1,
    rate: 2000,
  },
];

const field =
  "w-full min-h-11 lg:min-h-10 px-3 rounded-lg bg-surface-container-low text-text-primary field outline-none focus:bg-white focus:ring-2 focus:ring-focus-ring/30";
const btnQuiet =
  "min-h-11 lg:min-h-10 px-3.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-hover font-semibold text-[14px] inline-flex items-center justify-center gap-1.5 transition-colors";
const btnSoft =
  "min-h-11 lg:min-h-10 px-3.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-text-primary font-semibold text-[14px] inline-flex items-center justify-center gap-1.5 transition-colors";
const btnPrimary =
  "min-h-11 lg:min-h-10 px-4 rounded-lg bg-[#0A0A0B] text-white hover:bg-inverse-surface font-semibold text-[14px] inline-flex items-center justify-center gap-2 transition-colors";

const money = (n: number) => Math.round(n * 100) / 100;

function SectionTitle({ icon, children }: { icon: string; children: string }) {
  return (
    <div className="flex items-center gap-2 min-w-0">
      <Icon name={icon} className="text-[20px] text-text-muted" />
      <h2 className="t-title text-text-primary font-semibold truncate">
        {children}
      </h2>
    </div>
  );
}

export function NewInvoiceScreen() {
  const { toast } = useToast();
  const fileInputId = useId();
  const savedId = useRef(INVOICE_ID);
  const lineSeq = useRef(4);

  const [lines, setLines] = useState<LineItem[]>(STARTER_LINES);
  const [po, setPo] = useState("PO-88492");
  const [invoiceDate, setInvoiceDate] = useState("Nov 15, 2024");
  const [termsId, setTermsId] = useState<(typeof TERMS)[number]["id"]>("net30");
  const [note, setNote] = useState(
    "Thank you for your ongoing partnership. This invoice covers Q4 Milestone deliveries and dedicated SLA engineering services per Master Services Agreement MSA-9921.",
  );
  const [applyRetainer, setApplyRetainer] = useState(true);
  const [autopay, setAutopay] = useState(true);
  const [lateFee, setLateFee] = useState(false);
  const [rails, setRails] = useState({ ach: true, card: true, wire: true });
  const [timesheetOpen, setTimesheetOpen] = useState(true);
  const [attachments, setAttachments] = useState<Attachment[]>([
    {
      id: "sow",
      name: "Stripe_SOW_Q4_Final_Executed.pdf",
      meta: "1.4 MB • Verified digital signature",
    },
  ]);
  const [draftSaved, setDraftSaved] = useState(false);

  const terms = TERMS.find((t) => t.id === termsId) ?? TERMS[0];

  const totals = useMemo(() => {
    const subtotal = money(
      lines.reduce((sum, line) => sum + line.qty * line.rate, 0),
    );
    const tax = money(subtotal * TAX_RATE);
    const gross = money(subtotal + tax);
    const retainer = applyRetainer ? Math.min(RETAINER_AVAILABLE, tax) : 0;
    const units = lines.reduce(
      (sum, line) => sum + (Number.isFinite(line.qty) ? line.qty : 0),
      0,
    );
    return {
      subtotal,
      tax,
      gross,
      retainer,
      net: money(gross - retainer),
      units,
    };
  }, [lines, applyRetainer]);

  const leave = () => {
    if (history.state?.v === "new-invoice") history.back();
    else showInvoices();
  };

  useEffect(() => {
    if (history.state?.v !== "new-invoice")
      history.pushState({ v: "new-invoice" }, "");
    const onPop = () => showInvoices();
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const patchLine = (id: string, patch: Partial<LineItem>) =>
    setLines((rows) =>
      rows.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    );

  const addLine = (line: Omit<LineItem, "id">) => {
    const id = `line-${lineSeq.current++}`;
    setLines((rows) => [...rows, { ...line, id }]);
  };

  const buildInvoice = (status: Invoice["status"]): Invoice => ({
    id: savedId.current,
    number: INVOICE_NUMBER,
    client: "Stripe Technologies Inc",
    amount: totals.net,
    status,
    dateText:
      status === "draft" ?
        `${invoiceDate} • Unsent`
      : `${invoiceDate} • Due ${terms.due}`,
    hint: status === "draft" ? "Unposted" : `Due ${terms.due}`,
    hintTone: status === "draft" ? "subtle" : "info",
  });

  const save = (status: Invoice["status"]) => {
    if (lines.length === 0 || totals.subtotal <= 0) {
      toast("Add at least one billable item before saving");
      return;
    }
    upsertInvoice(buildInvoice(status));
    if (status === "draft") {
      setDraftSaved(true);
      toast(`${INVOICE_NUMBER} saved as a draft`);
      return;
    }
    toast(`${INVOICE_NUMBER} saved and marked sent`);
    leave();
  };

  const saveRef = useRef(save);
  saveRef.current = save;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveRef.current("draft");
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="lg:h-full lg:overflow-y-auto lg:pane bg-surface">
      <div className="sticky top-0 z-30 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
        <div className="max-w-[2024px] mx-auto px-4 lg:px-6 py-3 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 t-cap text-text-muted">
              <button
                type="button"
                onClick={leave}
                className="lg:hidden -ml-2 min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg pressable"
                aria-label="Back to invoices"
              >
                <Icon
                  name="arrow_back"
                  className="text-[22px] text-text-primary"
                />
              </button>
              <button
                type="button"
                onClick={leave}
                className="hidden lg:inline hover:text-text-primary"
              >
                Sales
              </button>
              <span className="hidden lg:inline">/</span>
              <button
                type="button"
                onClick={leave}
                className="hover:text-text-primary"
              >
                Invoices
              </button>
              <span>/</span>
              <span className="text-text-primary font-medium">New Invoice</span>
              <span className="t-meta px-1.5 py-0.5 rounded bg-surface-container font-mono">
                {INVOICE_NUMBER}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-1 pl-0">
              <h1 className="t-h2 text-text-primary tracking-tight">
                Create Invoice
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-surface-container-low text-text-muted t-cap">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2e7d32]" />
                {draftSaved ? "Draft saved" : "Draft"}
              </span>
              <span className="t-meta px-2 py-0.5 rounded-full bg-surface-container-high text-text-primary">
                USD ($)
              </span>
            </div>
          </div>
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <button type="button" className={btnQuiet} onClick={leave}>
              Cancel
            </button>
            <button
              type="button"
              className={btnSoft}
              onClick={() => save("draft")}
            >
              <Icon name="bookmark_border" className="text-[18px]" />
              Save Draft
              <kbd className="px-1.5 py-0.5 rounded text-[11px] bg-surface-container font-mono text-text-muted">
                ⌘S
              </kbd>
            </button>
            <button
              type="button"
              className={btnPrimary}
              onClick={() => save("sent")}
            >
              <Icon name="send" className="text-[18px]" />
              Save &amp; Send Invoice
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[2024px] mx-auto px-4 lg:px-6 py-4 lg:py-6 flex flex-col gap-4 pb-28 lg:pb-10">
        {timesheetOpen && (
          <div className="rounded-xl bg-white p-3 sm:p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center shrink-0">
                <Icon name="schedule" className="text-[20px]" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="t-label text-text-primary">
                    34.5 unbilled timesheet hours
                  </span>
                  <span className="t-meta px-2 py-0.5 rounded bg-surface-container-high font-semibold">
                    {formatMoney(6210)}
                  </span>
                </div>
                <p className="t-cap text-text-muted mt-0.5">
                  Approved timesheets for Stripe Technologies Inc (Sprint 44 —
                  Cloud Migrations).
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2 max-w-full">
              <button
                type="button"
                className={`${btnSoft} !min-h-9 whitespace-nowrap`}
                onClick={() => toast("Timesheet log opened for Sprint 44")}
              >
                Review Logs
              </button>
              <button
                type="button"
                className={`${btnPrimary} !min-h-9 whitespace-nowrap`}
                onClick={() => {
                  addLine({
                    name: "Sprint 44 — Cloud Migrations",
                    sku: "TIME",
                    description: "Approved unbilled timesheet hours",
                    qty: 34.5,
                    rate: 180,
                  });
                  setTimesheetOpen(false);
                  toast("34.5 hours imported onto this invoice");
                }}
              >
                <Icon name="add_circle" className="text-[16px]" />
                Import to Invoice
              </button>
            </div>
          </div>
        )}

        <div className="rounded-2xl bg-white shadow-[0_4px_24px_rgba(0,0,0,0.06)] border border-border-hairline overflow-hidden">
          <section className="p-4 sm:p-6 lg:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-border-hairline/70">
              <SectionTitle icon="receipt">
                Invoice information &amp; client
              </SectionTitle>
              <span className="t-meta px-2.5 py-1 rounded-full bg-surface-container-highest">
                Stripe client sync active
              </span>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="flex flex-col gap-4">
                <div>
                  <label className="block t-cap font-semibold text-text-primary mb-1">
                    Client entity
                  </label>
                  <div className="min-h-11 px-3 rounded-lg bg-surface-container-low flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="w-6 h-6 rounded-full bg-[#0A0A0B] text-white inline-flex items-center justify-center t-meta font-semibold shrink-0">
                        ST
                      </span>
                      <span className="t-label truncate min-w-0">
                        Stripe Technologies Inc
                      </span>
                      <span className="t-cap text-text-muted shrink-0 hidden sm:inline">
                        CUST-00918
                      </span>
                    </span>
                    <span className="t-meta px-1.5 py-0.5 rounded bg-surface-container-highest shrink-0">
                      Enterprise
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block t-cap font-medium text-text-muted mb-1">
                    Billing contact
                  </label>
                  <div className="min-h-11 px-3 rounded-lg bg-surface-container-low flex items-center text-text-primary">
                    <Icon
                      name="mail"
                      className="text-[16px] text-text-muted mr-2"
                    />
                    <span className="truncate">billing-ops@stripe.com</span>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-surface-container-low">
                  <div className="flex items-center justify-between mb-1">
                    <span className="t-meta uppercase text-text-muted tracking-wider">
                      Billing address
                    </span>
                  </div>
                  <p className="t-cap text-text-primary leading-relaxed">
                    510 Townsend St
                    <br />
                    San Francisco, CA 94103
                    <br />
                    United States
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="po"
                      className="block t-cap font-medium text-text-muted mb-1"
                    >
                      Purchase order
                    </label>
                    <input
                      id="po"
                      className={`${field} font-mono`}
                      value={po}
                      onChange={(e) => setPo(e.target.value)}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="invoice-date"
                      className="block t-cap font-medium text-text-muted mb-1"
                    >
                      Invoice date
                    </label>
                    <div className="relative">
                      <input
                        id="invoice-date"
                        className={`${field} pr-10`}
                        value={invoiceDate}
                        onChange={(e) => setInvoiceDate(e.target.value)}
                      />
                      <Icon
                        name="calendar_month"
                        className="text-[18px] text-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="terms"
                    className="block t-cap font-medium text-text-muted mb-1"
                  >
                    Payment terms
                  </label>
                  <div className="relative">
                    <select
                      id="terms"
                      className={`${field} appearance-none pr-10`}
                      value={termsId}
                      onChange={(e) =>
                        setTermsId(
                          e.target.value as (typeof TERMS)[number]["id"],
                        )
                      }
                    >
                      {TERMS.map((term) => (
                        <option key={term.id} value={term.id}>
                          {term.label}
                        </option>
                      ))}
                    </select>
                    <Icon
                      name="unfold_more"
                      className="text-[18px] text-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    />
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-surface-container-low">
                  <div className="flex items-center justify-between mb-1">
                    <span className="t-meta uppercase text-text-muted tracking-wider">
                      Tax &amp; location
                    </span>
                    <Icon name="lock" className="text-[16px] text-text-muted" />
                  </div>
                  <p className="t-cap text-text-primary leading-relaxed">
                    Jurisdiction:{" "}
                    <span className="font-medium">US — California (SF)</span>
                    <br />
                    Standard combined rate:{" "}
                    <span className="font-medium">8.25%</span>
                    <br />
                    Tax exemption:{" "}
                    <span className="text-text-muted">None registered</span>
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="p-4 sm:p-6 lg:p-8 border-t border-border-hairline bg-surface/40">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <SectionTitle icon="format_list_bulleted">
                Deliverables &amp; billable items
              </SectionTitle>
              <span className="t-cap text-text-muted">
                Tax mode:{" "}
                <span className="text-text-primary font-medium">
                  Exclusive (8.25%)
                </span>
              </span>
            </div>
            <div className="hidden sm:grid grid-cols-12 gap-3 px-3 pb-2 t-meta uppercase tracking-wider text-text-muted">
              <div className="col-span-6">Item &amp; description</div>
              <div className="col-span-2 text-right">Qty</div>
              <div className="col-span-2 text-right">Rate</div>
              <div className="col-span-2 text-right">Total</div>
            </div>
            <div className="flex flex-col gap-2">
              {lines.map((line) => {
                const lineTotal = money(line.qty * line.rate);
                return (
                  <div
                    key={line.id}
                    className="p-3 rounded-lg bg-surface-container-low"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:items-center">
                      <div className="sm:col-span-6 min-w-0">
                        <div className="flex items-center gap-2">
                          <input
                            aria-label="Item name"
                            className="min-w-0 flex-1 bg-transparent t-label text-text-primary outline-none"
                            value={line.name}
                            onChange={(e) =>
                              patchLine(line.id, { name: e.target.value })
                            }
                          />
                          {line.sku && (
                            <span className="t-meta px-1.5 py-0.5 rounded bg-surface-container-highest text-text-muted font-mono shrink-0">
                              {line.sku}
                            </span>
                          )}
                        </div>
                        <input
                          aria-label="Item description"
                          className="w-full bg-transparent t-cap text-text-muted outline-none mt-0.5"
                          value={line.description}
                          placeholder="Description"
                          onChange={(e) =>
                            patchLine(line.id, { description: e.target.value })
                          }
                        />
                      </div>
                      <label className="sm:col-span-2 flex sm:justify-end items-center gap-2">
                        <span className="sm:hidden t-cap text-text-muted">
                          Qty
                        </span>
                        <input
                          aria-label="Quantity"
                          type="number"
                          inputMode="decimal"
                          min={0}
                          step="0.5"
                          className="w-24 h-10 px-2 rounded bg-white text-right t-cap outline-none focus:ring-2 focus:ring-focus-ring/30"
                          value={Number.isFinite(line.qty) ? line.qty : ""}
                          onChange={(e) =>
                            patchLine(line.id, {
                              qty:
                                e.target.value === "" ?
                                  0
                                : Number(e.target.value),
                            })
                          }
                        />
                      </label>
                      <label className="sm:col-span-2 flex sm:justify-end items-center gap-2">
                        <span className="sm:hidden t-cap text-text-muted">
                          Rate
                        </span>
                        <input
                          aria-label="Rate"
                          type="number"
                          inputMode="decimal"
                          min={0}
                          step="0.01"
                          className="w-28 h-10 px-2 rounded bg-white text-right t-cap font-mono outline-none focus:ring-2 focus:ring-focus-ring/30"
                          value={Number.isFinite(line.rate) ? line.rate : ""}
                          onChange={(e) =>
                            patchLine(line.id, {
                              rate:
                                e.target.value === "" ?
                                  0
                                : Number(e.target.value),
                            })
                          }
                        />
                      </label>
                      <div className="sm:col-span-2 flex items-center justify-between sm:justify-end gap-2">
                        <span className="t-label font-mono">
                          {formatMoney(lineTotal)}
                        </span>
                        <button
                          type="button"
                          className="min-h-11 min-w-11 sm:min-h-8 sm:min-w-8 inline-flex items-center justify-center rounded text-text-muted hover:text-error"
                          aria-label={`Remove ${line.name}`}
                          onClick={() =>
                            setLines((rows) =>
                              rows.filter((row) => row.id !== line.id),
                            )
                          }
                        >
                          <Icon name="close" className="text-[16px]" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  className={btnSoft}
                  onClick={() =>
                    addLine({
                      name: "New line item",
                      sku: "",
                      description: "",
                      qty: 1,
                      rate: 0,
                    })
                  }
                >
                  <Icon name="add" className="text-[16px]" />
                  Add blank row
                </button>
                <button
                  type="button"
                  className={btnSoft}
                  onClick={() =>
                    addLine({
                      name: "Priority Onboarding",
                      sku: "SKU-ONB-01",
                      description: "Guided enterprise onboarding sprint",
                      qty: 1,
                      rate: 3500,
                    })
                  }
                >
                  <Icon name="inventory_2" className="text-[16px]" />
                  Add from catalog
                </button>
              </div>
              <span className="t-cap text-text-muted">
                {lines.length} items • {totals.units} total units
              </span>
            </div>
          </section>

          <section className="p-4 sm:p-6 lg:p-8 border-t border-border-hairline">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 flex flex-col gap-6">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <SectionTitle icon="account_balance">
                      Payment methods
                    </SectionTitle>
                    <span className="t-cap text-text-muted shrink-0">
                      Zoho Payments
                    </span>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Rail
                      checked={rails.ach}
                      onChange={(checked) =>
                        setRails((r) => ({ ...r, ach: checked }))
                      }
                      title="Stripe ACH direct debit"
                      badge="0% fee"
                      detail="Recommended for B2B payouts over $5,000. Settlement in 1–2 business days."
                    />
                    <Rail
                      checked={rails.card}
                      onChange={(checked) =>
                        setRails((r) => ({ ...r, card: checked }))
                      }
                      title="Corporate Visa, Mastercard, AMEX"
                      badge="2.9% + $0.30"
                      detail="Enables Apple Pay and Google Pay on the client payment link."
                    />
                    <Rail
                      checked={rails.wire}
                      onChange={(checked) =>
                        setRails((r) => ({ ...r, wire: checked }))
                      }
                      title="Domestic and international wire"
                      badge="Routing attached"
                      detail="Beneficiary: Acme Corp operating account • Chase."
                    />
                  </div>
                  <div className="mt-3 p-3 rounded-lg bg-surface-container-low/70 flex flex-col gap-3">
                    <Toggle
                      checked={autopay}
                      onChange={setAutopay}
                      icon="autorenew"
                      title="Allow customer autopay enrollment"
                      detail="Stripe can store a default card or ACH account for later invoices."
                    />
                    <Toggle
                      checked={lateFee}
                      onChange={setLateFee}
                      icon="alarm"
                      title="Late fee, 1.5% monthly after 30 days"
                      detail="Adds a supplemental debit memo after 15 days past due."
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-border-hairline/70">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <SectionTitle icon="note_add">
                      Notes &amp; documents
                    </SectionTitle>
                    <span className="t-cap text-text-muted">
                      Visible on the client PDF
                    </span>
                  </div>
                  <label
                    htmlFor="customer-note"
                    className="block t-cap font-medium text-text-muted mb-1"
                  >
                    Customer note
                  </label>
                  <textarea
                    id="customer-note"
                    rows={3}
                    className={`${field} py-3 h-auto resize-y`}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                  <p className="t-cap font-medium text-text-muted mt-4 mb-1">
                    Attachments
                  </p>
                  <div className="flex flex-col gap-2">
                    {attachments.map((file) => (
                      <div
                        key={file.id}
                        className="p-2.5 rounded-lg bg-surface-container-low flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-8 h-8 rounded bg-surface-container flex items-center justify-center shrink-0">
                            <Icon name="description" className="text-[18px]" />
                          </div>
                          <div className="min-w-0">
                            <p className="t-label truncate">{file.name}</p>
                            <p className="t-cap text-text-muted truncate">
                              {file.meta}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="min-h-11 min-w-11 inline-flex items-center justify-center rounded text-text-muted hover:text-error"
                          aria-label={`Remove ${file.name}`}
                          onClick={() =>
                            setAttachments((files) =>
                              files.filter((item) => item.id !== file.id),
                            )
                          }
                        >
                          <Icon name="close" className="text-[18px]" />
                        </button>
                      </div>
                    ))}
                    <label
                      htmlFor={fileInputId}
                      className="min-h-[72px] rounded-lg bg-surface-container-low/70 hover:bg-surface-container-low flex items-center justify-center gap-2 cursor-pointer px-3 text-center"
                    >
                      <Icon
                        name="cloud_upload"
                        className="text-[20px] text-text-muted"
                      />
                      <span className="t-cap text-text-muted">
                        Drop a statement of work here, or{" "}
                        <span className="text-text-primary font-medium underline">
                          browse
                        </span>
                      </span>
                    </label>
                    <input
                      id={fileInputId}
                      type="file"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        if (!file) return;
                        setAttachments((files) => [
                          ...files,
                          {
                            id: `file-${file.name}-${files.length}`,
                            name: file.name,
                            meta: `${Math.max(1, Math.round(file.size / 1024))} KB • Added just now`,
                          },
                        ]);
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col gap-3">
                <div className="rounded-xl bg-surface-container-low/60 p-4 border border-border-hairline/80">
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-border-hairline/70">
                    <SectionTitle icon="calculate">Settlement</SectionTitle>
                    <span className="inline-flex items-center gap-1 t-cap text-[#2e7d32] shrink-0">
                      <Icon name="check_circle" className="text-[16px]" />
                      Tax ok
                    </span>
                  </div>
                  <div className="flex flex-col gap-2 t-cap">
                    <Row
                      label="Line items subtotal"
                      value={formatMoney(totals.subtotal)}
                    />
                    <Row
                      label="CA state and county tax (8.25%)"
                      value={formatMoney(totals.tax)}
                    />
                    <Row
                      label="Gross billing total"
                      value={formatMoney(totals.gross)}
                      strong
                    />
                  </div>
                  <label className="mt-3 p-3 rounded-lg bg-white border border-border-hairline/70 flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      className="mt-1 w-4 h-4 accent-[#0A0A0B]"
                      checked={applyRetainer}
                      onChange={(e) => setApplyRetainer(e.target.checked)}
                    />
                    <span className="flex-1 min-w-0">
                      <span className="t-label block">
                        Apply customer retainer
                      </span>
                      <span className="t-cap text-text-muted block">
                        Available {formatMoney(RETAINER_AVAILABLE)} from
                        RET-4011. Applied to tax.
                      </span>
                    </span>
                    <span className="font-mono text-[#2e7d32] font-semibold t-cap shrink-0">
                      −{formatMoney(totals.retainer)}
                    </span>
                  </label>
                  <div className="mt-3 p-4 rounded-xl bg-white border border-border-hairline">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="t-meta uppercase tracking-wider text-text-muted font-semibold">
                        Total net due
                      </span>
                      <span className="t-cap text-text-muted">
                        By {terms.due}
                      </span>
                    </div>
                    <p className="text-[32px] leading-none font-semibold tracking-tight text-text-primary mt-2">
                      {formatMoney(totals.net)}
                    </p>
                    <p className="t-cap text-text-muted mt-1">
                      Payable in USD by {terms.due}
                    </p>
                    <div className="pt-4 mt-4 border-t border-border-hairline flex flex-col gap-2">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          className={btnSoft}
                          onClick={() =>
                            toast("PDF preview uses the browser print dialog")
                          }
                        >
                          <Icon name="visibility" className="text-[16px]" />
                          Preview
                        </button>
                        <button
                          type="button"
                          className={btnSoft}
                          onClick={() => window.print()}
                        >
                          <Icon name="print" className="text-[16px]" />
                          Print
                        </button>
                      </div>
                      <button
                        type="button"
                        className={`${btnPrimary} w-full`}
                        onClick={() => save("sent")}
                      >
                        <Icon name="send" className="text-[18px]" />
                        Save &amp; Send Invoice
                      </button>
                      <button
                        type="button"
                        className="min-h-11 t-cap text-text-muted hover:text-text-primary inline-flex items-center justify-center gap-1"
                        onClick={() =>
                          toast(
                            `Test copy of ${INVOICE_NUMBER} queued to billing-lead@acmeworks.io`,
                          )
                        }
                      >
                        <Icon name="forward_to_inbox" className="text-[14px]" />
                        Send a test copy to yourself
                      </button>
                    </div>
                  </div>
                </div>
                <div className="rounded-xl bg-surface-container-low p-3 flex items-center gap-3">
                  <Icon
                    name="security"
                    className="text-[20px] text-[#2e7d32] shrink-0"
                  />
                  <p className="t-cap text-text-muted">
                    Audit log active. Changes are signed under{" "}
                    <strong className="text-text-primary font-semibold">
                      billing-lead@acmeworks.io
                    </strong>
                    .{po ? ` PO ${po}.` : ""}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      <div
        className="lg:hidden fixed inset-x-0 bottom-0 z-30 bg-white/95 backdrop-blur border-t border-border-hairline px-4 py-3 flex items-center gap-2"
        style={{ paddingBottom: "calc(0.75rem + var(--safe-b))" }}
      >
        <button
          type="button"
          className={`${btnSoft} flex-1`}
          onClick={() => save("draft")}
        >
          Save draft
        </button>
        <button
          type="button"
          className={`${btnPrimary} flex-[1.4]`}
          onClick={() => save("sent")}
        >
          <Icon name="send" className="text-[18px]" />
          Send
        </button>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 text-text-muted">
      <span>{label}</span>
      <span
        className={`font-mono text-text-primary shrink-0 ${strong ? "font-semibold" : ""}`}
      >
        {value}
      </span>
    </div>
  );
}

function Rail({
  checked,
  onChange,
  title,
  badge,
  detail,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  title: string;
  badge: string;
  detail: string;
}) {
  return (
    <label className="flex items-start gap-3 p-3 rounded-lg bg-surface-container-low/50 cursor-pointer">
      <input
        type="checkbox"
        className="mt-1 w-4 h-4 accent-[#0A0A0B]"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <span className="t-label">{title}</span>
          <span className="t-meta px-1.5 py-0.5 rounded bg-surface-container shrink-0">
            {badge}
          </span>
        </span>
        <span className="t-cap text-text-muted block mt-0.5">{detail}</span>
      </span>
    </label>
  );
}

function Toggle({
  checked,
  onChange,
  icon,
  title,
  detail,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  icon: string;
  title: string;
  detail: string;
}) {
  return (
    <label className="flex items-start gap-3 cursor-pointer">
      <Icon name={icon} className="text-[18px] text-text-muted mt-0.5" />
      <span className="flex-1 min-w-0">
        <span className="t-label block">{title}</span>
        <span className="t-cap text-text-muted block">{detail}</span>
      </span>
      <input
        type="checkbox"
        className="mt-1 w-4 h-4 accent-[#0A0A0B]"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
    </label>
  );
}
