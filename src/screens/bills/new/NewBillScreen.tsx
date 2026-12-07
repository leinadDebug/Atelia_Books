import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Icon } from "../../../components/Icon";
import { useToast } from "../../../components/Toast";
import { formatMoney } from "../../../lib/motion";
import { showBills, upsertBill } from "../../../store/billStore";
import type { Bill } from "../../../types";

/**
 * Create-bill document. This is not the app home — the bills workspace stays at
 * `screen === 'bills'`. Opened from New Bill on both layouts.
 */

const TAX_RATE = 0;
const BILL_ID = "bill-0413";
const BILL_NUMBER = "BILL-2024-0413";

const TERMS = [
  { id: "net30", label: "Net 30 (Dec 01, 2024)", due: "Dec 01, 2024" },
  { id: "receipt", label: "Due Upon Receipt", due: "Nov 01, 2024" },
  { id: "net15", label: "Net 15 (Nov 16, 2024)", due: "Nov 16, 2024" },
  { id: "net60", label: "Net 60 (Dec 31, 2024)", due: "Dec 31, 2024" },
] as const;

const GL_ACCOUNTS = [
  { id: "6120", label: "6120 - Cloud Infrastructure" },
  { id: "6125", label: "6125 - Tech Support Services" },
  { id: "6130", label: "6130 - Software & SaaS" },
  { id: "6210", label: "6210 - Professional Services" },
] as const;

type GlId = (typeof GL_ACCOUNTS)[number]["id"];

interface LineItem {
  id: string;
  name: string;
  description: string;
  glId: GlId;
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
    name: "EC2 On-Demand Compute - US-East-1",
    description: "Instance runtime: 4,320 compute node hours",
    glId: "6120",
    qty: 1,
    rate: 12200,
  },
  {
    id: "line-2",
    name: "S3 Enterprise Storage & Data Transfer",
    description: "Multi-region replication & ingress egress",
    glId: "6120",
    qty: 1,
    rate: 4850,
  },
  {
    id: "line-3",
    name: "Dedicated Support Enterprise Tier",
    description: "15-minute response SLA coverage",
    glId: "6125",
    qty: 1,
    rate: 1400,
  },
];

const AUDIT_TRAIL = [
  {
    id: "ocr",
    icon: "auto_awesome",
    title: "AI OCR ingestion matched 3/3 items",
    by: " with PO-9921",
    at: "Nov 12, 2024 at 02:18 PM",
  },
  {
    id: "mail",
    icon: "mail",
    title: "Invoice received",
    by: " via ap@acme.corp from aws-billing@amazon.com",
    at: "Nov 01, 2024 at 08:00 AM",
  },
] as const;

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

export function NewBillScreen() {
  const { toast } = useToast();
  const fileInputId = useId();
  const savedId = useRef(BILL_ID);
  const lineSeq = useRef(4);

  const [lines, setLines] = useState<LineItem[]>(STARTER_LINES);
  const [po, setPo] = useState("PO-9921");
  const [billDate, setBillDate] = useState("Nov 01, 2024");
  const [payDate, setPayDate] = useState("Nov 20, 2024");
  const [termsId, setTermsId] = useState<(typeof TERMS)[number]["id"]>("net30");
  const [note, setNote] = useState(
    "Monthly cloud hosting and compute charges, matched against PO-9921. Approved for payment on the Nov 20 ACH run.",
  );
  const [scheduleBatch, setScheduleBatch] = useState(true);
  const [requireApproval, setRequireApproval] = useState(true);
  const [rails, setRails] = useState({ ach: true, wire: false, check: false });
  const [ocrOpen, setOcrOpen] = useState(true);
  const [attachments, setAttachments] = useState<Attachment[]>([
    {
      id: "inv",
      name: "AWS-INV-Nov2024-9921.pdf",
      meta: "2.4 MB • OCR scanned",
    },
  ]);
  const [draftSaved, setDraftSaved] = useState(false);

  const terms = TERMS.find((t) => t.id === termsId) ?? TERMS[0];

  const totals = useMemo(() => {
    const subtotal = money(
      lines.reduce((sum, line) => sum + line.qty * line.rate, 0),
    );
    const tax = money(subtotal * TAX_RATE);
    const total = money(subtotal + tax);
    const units = lines.reduce(
      (sum, line) => sum + (Number.isFinite(line.qty) ? line.qty : 0),
      0,
    );
    const byGl = GL_ACCOUNTS.map((account) => ({
      ...account,
      amount: money(
        lines
          .filter((line) => line.glId === account.id)
          .reduce((sum, line) => sum + line.qty * line.rate, 0),
      ),
    })).filter((row) => row.amount > 0);
    return { subtotal, tax, total, units, byGl };
  }, [lines]);

  const leave = () => {
    if (history.state?.v === "new-bill") history.back();
    else showBills();
  };

  useEffect(() => {
    if (history.state?.v !== "new-bill")
      history.pushState({ v: "new-bill" }, "");
    const onPop = () => showBills();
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

  const buildBill = (status: Bill["status"]): Bill => ({
    id: savedId.current,
    number: BILL_NUMBER,
    vendor: "Amazon Web Services Inc",
    amount: totals.total,
    status,
    dateText:
      status === "draft" ?
        `${billDate} • Unposted`
      : `${billDate} • Due ${terms.due}`,
    hint: status === "draft" ? "Unposted" : `Due ${terms.due}`,
    hintTone: status === "draft" ? "subtle" : "info",
  });

  const save = (status: Bill["status"]) => {
    if (lines.length === 0 || totals.subtotal <= 0) {
      toast("Add at least one line item before saving");
      return;
    }
    upsertBill(buildBill(status));
    if (status === "draft") {
      setDraftSaved(true);
      toast(`${BILL_NUMBER} saved as a draft`);
      return;
    }
    toast(`${BILL_NUMBER} saved and submitted for approval`);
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
                aria-label="Back to bills"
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
                Purchases
              </button>
              <span className="hidden lg:inline">/</span>
              <button
                type="button"
                onClick={leave}
                className="hover:text-text-primary"
              >
                Bills
              </button>
              <span>/</span>
              <span className="text-text-primary font-medium">New Bill</span>
              <span className="t-meta px-1.5 py-0.5 rounded bg-surface-container font-mono">
                {BILL_NUMBER}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-1 pl-0">
              <h1 className="t-h2 text-text-primary tracking-tight">
                Create Bill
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
              onClick={() => save("open")}
            >
              <Icon name="task_alt" className="text-[18px]" />
              Save &amp; Submit Bill
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[2024px] mx-auto px-4 lg:px-6 py-4 lg:py-6 flex flex-col gap-4 pb-28 lg:pb-10">
        {ocrOpen && (
          <div className="rounded-xl bg-white p-3 sm:p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center shrink-0">
                <Icon name="document_scanner" className="text-[20px]" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="t-label text-text-primary">
                    OCR scan matched 3 of 3 items
                  </span>
                  <span className="t-meta px-2 py-0.5 rounded bg-surface-container-high font-semibold">
                    {formatMoney(18450)}
                  </span>
                </div>
                <p className="t-cap text-text-muted mt-0.5">
                  AWS-INV-Nov2024-9921.pdf matched against Purchase Order
                  PO-9921 (3-way match verified).
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                className={`${btnSoft} !min-h-9`}
                onClick={() => toast("Source document opened for PO-9921")}
              >
                Review Scan
              </button>
              <button
                type="button"
                className={`${btnPrimary} !min-h-9`}
                onClick={() => {
                  addLine({
                    name: "Data Transfer Overage",
                    description: "Imported from OCR scan",
                    glId: "6120",
                    qty: 1,
                    rate: 0,
                  });
                  setOcrOpen(false);
                  toast("OCR line items imported onto this bill");
                }}
              >
                <Icon name="add_circle" className="text-[16px]" />
                Import to Bill
              </button>
            </div>
          </div>
        )}

        <div className="rounded-2xl bg-white shadow-[0_4px_24px_rgba(0,0,0,0.06)] border border-border-hairline overflow-hidden">
          <section className="p-4 sm:p-6 lg:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-border-hairline/70">
              <SectionTitle icon="receipt_long">
                Bill information &amp; vendor
              </SectionTitle>
              <span className="t-meta px-2.5 py-1 rounded-full bg-surface-container-highest">
                3-Way Match Verified
              </span>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="flex flex-col gap-4">
                <div>
                  <label className="block t-cap font-semibold text-text-primary mb-1">
                    Vendor
                  </label>
                  <div className="min-h-11 px-3 rounded-lg bg-surface-container-low flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="w-6 h-6 rounded-full bg-[#0A0A0B] text-white inline-flex items-center justify-center t-meta font-semibold shrink-0">
                        AW
                      </span>
                      <span className="t-label truncate">
                        Amazon Web Services, Inc.
                      </span>
                      <span className="t-cap text-text-muted shrink-0">
                        VEND-00412
                      </span>
                    </span>
                    <span className="t-meta px-1.5 py-0.5 rounded bg-surface-container-highest shrink-0">
                      1099 Eligible
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block t-cap font-medium text-text-muted mb-1">
                    Vendor billing contact
                  </label>
                  <div className="min-h-11 px-3 rounded-lg bg-surface-container-low flex items-center text-text-primary">
                    <Icon
                      name="mail"
                      className="text-[16px] text-text-muted mr-2"
                    />
                    <span className="truncate">aws-billing@amazon.com</span>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-surface-container-low">
                  <div className="flex items-center justify-between mb-1">
                    <span className="t-meta uppercase text-text-muted tracking-wider">
                      Vendor remittance profile
                    </span>
                    <Icon
                      name="domain"
                      className="text-[16px] text-text-muted"
                    />
                  </div>
                  <p className="t-cap text-text-primary leading-relaxed">
                    P.O. Box 84023
                    <br />
                    Seattle, WA 98124-8423
                    <br />
                    United States
                  </p>
                  <p className="t-cap text-text-muted mt-1">
                    Tax ID: XX-XXX9014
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
                      htmlFor="bill-date"
                      className="block t-cap font-medium text-text-muted mb-1"
                    >
                      Bill date
                    </label>
                    <div className="relative">
                      <input
                        id="bill-date"
                        className={`${field} pr-10`}
                        value={billDate}
                        onChange={(e) => setBillDate(e.target.value)}
                      />
                      <Icon
                        name="calendar_month"
                        className="text-[18px] text-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  <div>
                    <label
                      htmlFor="pay-date"
                      className="block t-cap font-medium text-text-muted mb-1"
                    >
                      Target pay date
                    </label>
                    <div className="relative">
                      <input
                        id="pay-date"
                        className={`${field} pr-10`}
                        value={payDate}
                        onChange={(e) => setPayDate(e.target.value)}
                      />
                      <Icon
                        name="calendar_clock"
                        className="text-[18px] text-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      />
                    </div>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-surface-container-low">
                  <div className="flex items-center justify-between mb-1">
                    <span className="t-meta uppercase text-text-muted tracking-wider">
                      Disbursement channel
                    </span>
                    <Icon name="lock" className="text-[16px] text-text-muted" />
                  </div>
                  <p className="t-cap text-text-primary leading-relaxed">
                    Account:{" "}
                    <span className="font-medium">
                      JPMorgan Chase (Operating #8812)
                    </span>
                    <br />
                    Terms:{" "}
                    <span className="font-medium">Net 30 (0% discount)</span>
                    <br />
                    Routing:{" "}
                    <span className="text-text-muted">
                      Encrypted &amp; verified
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="p-4 sm:p-6 lg:p-8 border-t border-border-hairline bg-surface/40">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <SectionTitle icon="format_list_bulleted">
                Line items &amp; cost center allocations
              </SectionTitle>
              <span className="t-cap text-text-muted">
                Matched against{" "}
                <span className="text-text-primary font-medium">{po}</span>{" "}
                lines
              </span>
            </div>
            <div className="hidden sm:grid grid-cols-12 gap-3 px-3 pb-2 t-meta uppercase tracking-wider text-text-muted">
              <div className="col-span-4">Item &amp; description</div>
              <div className="col-span-3">GL account</div>
              <div className="col-span-1 text-right">Qty</div>
              <div className="col-span-2 text-right">Unit rate</div>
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
                      <div className="sm:col-span-4 min-w-0">
                        <input
                          aria-label="Item name"
                          className="w-full min-w-0 bg-transparent t-label text-text-primary outline-none"
                          value={line.name}
                          onChange={(e) =>
                            patchLine(line.id, { name: e.target.value })
                          }
                        />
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
                      <div className="sm:col-span-3 relative">
                        <select
                          aria-label="GL account"
                          className="w-full h-10 pl-2 pr-8 rounded bg-white t-cap font-medium appearance-none outline-none focus:ring-2 focus:ring-focus-ring/30"
                          value={line.glId}
                          onChange={(e) =>
                            patchLine(line.id, {
                              glId: e.target.value as GlId,
                            })
                          }
                        >
                          {GL_ACCOUNTS.map((account) => (
                            <option key={account.id} value={account.id}>
                              {account.label}
                            </option>
                          ))}
                        </select>
                        <Icon
                          name="unfold_more"
                          className="text-[16px] text-text-muted absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none"
                        />
                      </div>
                      <label className="sm:col-span-1 flex sm:justify-end items-center gap-2">
                        <span className="sm:hidden t-cap text-text-muted">
                          Qty
                        </span>
                        <input
                          aria-label="Quantity"
                          type="number"
                          inputMode="decimal"
                          min={0}
                          step="0.5"
                          className="w-24 sm:w-full h-10 px-2 rounded bg-white text-right t-cap outline-none focus:ring-2 focus:ring-focus-ring/30"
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
                          aria-label="Unit rate"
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
                      description: "",
                      glId: "6120",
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
                      name: "Slack Technologies subscription",
                      description: "Recurring SaaS seats",
                      glId: "6130",
                      qty: 1,
                      rate: 3600,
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
                      Disbursement method
                    </SectionTitle>
                    <span className="t-cap text-text-muted shrink-0">
                      ACH Batch #091
                    </span>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Rail
                      checked={rails.ach}
                      onChange={(checked) =>
                        setRails((r) => ({ ...r, ach: checked }))
                      }
                      title="ACH direct credit"
                      badge="0% fee"
                      detail="Recommended for vendor payouts. Settlement in 1–2 business days."
                    />
                    <Rail
                      checked={rails.wire}
                      onChange={(checked) =>
                        setRails((r) => ({ ...r, wire: checked }))
                      }
                      title="Domestic and international wire"
                      badge="Same day"
                      detail="Use for urgent or overdue payables that need immediate release."
                    />
                    <Rail
                      checked={rails.check}
                      onChange={(checked) =>
                        setRails((r) => ({ ...r, check: checked }))
                      }
                      title="Paper check"
                      badge="3–5 days"
                      detail="Mailed to the vendor remittance address on file."
                    />
                  </div>
                  <div className="mt-3 p-3 rounded-lg bg-surface-container-low/70 flex flex-col gap-3">
                    <Toggle
                      checked={scheduleBatch}
                      onChange={setScheduleBatch}
                      icon="calendar_clock"
                      title="Add to next payment run"
                      detail="ACH Batch #091 closes Thursday at 4:00 PM EST."
                    />
                    <Toggle
                      checked={requireApproval}
                      onChange={setRequireApproval}
                      icon="task_alt"
                      title="Require approval before disbursement"
                      detail="Routes to the Controller for release authority."
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-border-hairline/70">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <SectionTitle icon="note_add">
                      Notes &amp; documents
                    </SectionTitle>
                    <span className="t-cap text-text-muted">
                      Internal, not sent to vendor
                    </span>
                  </div>
                  <label
                    htmlFor="bill-note"
                    className="block t-cap font-medium text-text-muted mb-1"
                  >
                    Internal note
                  </label>
                  <textarea
                    id="bill-note"
                    rows={3}
                    className={`${field} py-3 h-auto resize-y`}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                  <p className="t-cap font-medium text-text-muted mt-4 mb-1">
                    Source documents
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
                        Drop a vendor invoice here, or{" "}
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

                <div className="pt-2 border-t border-border-hairline/70">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <SectionTitle icon="history">
                      Audit activity trail
                    </SectionTitle>
                  </div>
                  <div className="flex flex-col gap-2.5 t-cap">
                    {AUDIT_TRAIL.map((entry) => (
                      <div key={entry.id} className="flex items-start gap-2.5">
                        <Icon
                          name={entry.icon}
                          className="text-[15px] text-text-muted mt-0.5"
                        />
                        <div>
                          <span className="text-text-primary font-medium">
                            {entry.title}
                          </span>
                          <span className="text-text-muted">{entry.by}</span>
                          <div className="t-meta text-text-muted">
                            {entry.at}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col gap-3">
                <div className="rounded-xl bg-surface-container-low/60 p-4 border border-border-hairline/80">
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-border-hairline/70">
                    <SectionTitle icon="calculate">Settlement</SectionTitle>
                    <span className="inline-flex items-center gap-1 t-cap text-[#2e7d32] shrink-0">
                      <Icon name="check_circle" className="text-[16px]" />
                      Matched
                    </span>
                  </div>
                  <div className="flex flex-col gap-2 t-cap">
                    <Row
                      label="Subtotal"
                      value={formatMoney(totals.subtotal)}
                    />
                    <Row
                      label="Taxes & assessments"
                      value={formatMoney(totals.tax)}
                    />
                    <Row
                      label="Total balance"
                      value={formatMoney(totals.total)}
                      strong
                    />
                  </div>
                  <div className="mt-3 p-3 rounded-lg bg-white border border-border-hairline/70">
                    <span className="t-meta uppercase tracking-wider text-text-muted font-semibold block mb-2">
                      General ledger posting preview
                    </span>
                    <div className="flex flex-col gap-1 t-cap">
                      {totals.byGl.map((row) => (
                        <div
                          key={row.id}
                          className="flex items-center justify-between gap-2 text-text-muted"
                        >
                          <span className="min-w-0 truncate">
                            <span className="font-medium text-text-primary mr-2">
                              Debit
                            </span>
                            {row.label}
                          </span>
                          <span className="font-mono text-text-primary shrink-0">
                            {formatMoney(row.amount)}
                          </span>
                        </div>
                      ))}
                      <div className="flex items-center justify-between gap-2 text-text-muted">
                        <span className="min-w-0 truncate">
                          <span className="font-medium text-text-primary mr-2">
                            Credit
                          </span>
                          2010 Accounts Payable
                        </span>
                        <span className="font-mono text-text-primary font-semibold shrink-0">
                          {formatMoney(totals.total)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 p-4 rounded-xl bg-white border border-border-hairline">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="t-meta uppercase tracking-wider text-text-muted font-semibold">
                        Total payable
                      </span>
                      <span className="t-cap text-text-muted">
                        By {terms.due}
                      </span>
                    </div>
                    <p className="text-[32px] leading-none font-semibold tracking-tight text-text-primary mt-2">
                      {formatMoney(totals.total)}
                    </p>
                    <p className="t-cap text-text-muted mt-1">
                      USD ({terms.label.split(" (")[0]}) • Pay on {payDate}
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
                        onClick={() => save("open")}
                      >
                        <Icon name="task_alt" className="text-[18px]" />
                        Save &amp; Submit Bill
                      </button>
                      <button
                        type="button"
                        className="min-h-11 t-cap text-text-muted hover:text-text-primary inline-flex items-center justify-center gap-1"
                        onClick={() =>
                          toast(
                            `Approval request for ${BILL_NUMBER} queued to the Controller`,
                          )
                        }
                      >
                        <Icon name="forward_to_inbox" className="text-[14px]" />
                        Request approval from Controller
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
                    Remittance routing encrypted &amp; verified. Changes are
                    signed under{" "}
                    <strong className="text-text-primary font-semibold">
                      ap@acme.corp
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
          onClick={() => save("open")}
        >
          <Icon name="task_alt" className="text-[18px]" />
          Submit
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
