import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "../../components/Icon";
import { useToast } from "../../components/Toast";
import type { NewExpense } from "../../store/expenseStore";
import { formatMoney } from "../../lib/motion";
import { BulkSections } from "./form/BulkExpense";
import { mileageTotals, singleTotals } from "./form/calc";
import {
  ACCOUNTS, APPROVAL_THRESHOLD, BULK_DEFAULTS, BULK_ROWS, CUSTOMERS, MODES, PAID_THROUGH, PAYEES, PAY_METHODS, VENDORS, blankForm,
  type ExpenseForm, type Mode,
} from "../../data/expenses";
import { MileageSections } from "./form/MileageExpense";
import { SingleExpenseSections, type Errors } from "./form/SingleExpense";
import { Pill, Row, SectionTitle, btnPrimary, btnQuiet, btnSoft, card } from "./form/ui";

/**
 * Record-expense document. Same page format as NewInvoice / NewBill / NewItem / NewCustomer / NewVendor:
 * sticky solid header, one rounded card of bordered sections, a sticky summary column, mobile action bar.
 */

const EXPENSE_NUMBER = "EXP-2024-0089";

const fmtDate = (iso: string) =>
  iso ? new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";

type Kind = "post" | "draft" | "another";

export function NewExpenseScreen({
  onClose,
  onSave,
  initialMode = "single",
}: {
  initialMode?: Mode;
  onClose: () => void;
  /** Receives one record (single / mileage) or one per selected row (bulk). For "another" the parent should keep the form open. */
  onSave?: (r: NewExpense[], kind: "post" | "draft" | "another") => void;
}) {
  const { toast } = useToast();
  const topRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>(initialMode);
  const [f, setF] = useState<ExpenseForm>(blankForm);
  const [errors, setErrors] = useState<Errors>({});
  const [draftSaved, setDraftSaved] = useState(false);
  const [receipt, setReceipt] = useState(true);
  const [files, setFiles] = useState<string[]>([]);
  const [picked, setPicked] = useState<Set<string>>(() => new Set(BULK_ROWS.map((r) => r.id)));
  const [isPhone, setIsPhone] = useState(() => window.matchMedia("(max-width: 1023px)").matches);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const on = () => setIsPhone(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const set = <K extends keyof ExpenseForm>(k: K, v: ExpenseForm[K]) => {
    setF((p) => ({ ...p, [k]: v }));
    setErrors({});
  };

  const leave = () => {
    if (history.state?.v === "new-expense") history.back();
    else onClose();
  };

  useEffect(() => {
    if (history.state?.v !== "new-expense") history.pushState({ v: "new-expense" }, "");
    const onPop = () => onClose();
    window.addEventListener("popstate", onPop);
    // Full-page form: let the shell hide its top bar on phones (see .focus-screen in index.css)
    document.documentElement.classList.add("focus-screen");
    return () => {
      window.removeEventListener("popstate", onPop);
      document.documentElement.classList.remove("focus-screen");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const single = useMemo(() => singleTotals(f), [f]);
  const mile = useMemo(() => mileageTotals(f), [f]);
  const batch = BULK_ROWS.filter((r) => picked.has(r.id));
  const batchTotal = batch.reduce((s, r) => s + r.amount, 0);

  const validate = () => {
    const e: Errors = {};
    if (mode === "single") {
      if (single.amount <= 0) e.amount = "Enter the expense amount";
      if (!f.account) e.account = "Choose an expense account";
      if (!f.paidThrough) e.paidThrough = "Choose how it was paid";
    } else if (mode === "mileage") {
      if (mile.miles <= 0) e.miles = "End reading must be higher than start";
      if (!f.payee) e.payee = "Choose who to reimburse";
    } else if (batch.length === 0) e.bulk = "Select at least one transaction";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = (kind: Kind) => {
    if (!validate()) {
      window.setTimeout(
        () => document.querySelector<HTMLElement>('p[role="alert"]')?.scrollIntoView({ block: "center" }),
        0,
      );
      return;
    }
    const amount = mode === "single" ? single.total : mode === "mileage" ? mile.payout : batchTotal;
    onSave?.(buildRecords(kind === "draft"), kind);
    if (kind === "draft") {
      setDraftSaved(true);
      toast(`${EXPENSE_NUMBER} saved as a draft`);
      return;
    }
    toast(
      mode === "bulk"
        ? `${batch.length} expenses imported · ${formatMoney(batchTotal)}`
        : `${EXPENSE_NUMBER} posted · ${formatMoney(amount)}`,
    );
    if (kind === "another") {
      setF({ ...blankForm(), amount: "", ref: "", narrative: "", odoStart: "", odoEnd: "", purpose: "" });
      setReceipt(false);
      setDraftSaved(false);
      topRef.current?.scrollTo?.({ top: 0 });
      window.scrollTo({ top: 0 });
      return;
    }
    // With onSave the parent closes the screen (one history.back); standalone we close ourselves.
    if (!onSave) leave();
  };

  const buildRecords = (draft: boolean): NewExpense[] => {
    const customer = CUSTOMERS.find((c) => c.id === (mode === "single" ? f.customer : f.mileCustomer))?.label;
    if (mode === "single") {
      return [{
        mode: "single",
        status: draft ? "draft" : single.total > APPROVAL_THRESHOLD ? "pending" : "posted",
        amount: single.total,
        tax: single.tax,
        vendor: VENDORS.find((v) => v.id === f.vendor)?.label.replace(/ \(.*\)$/, "") ?? f.vendor,
        category: ACCOUNTS.find((a) => a.id === f.account)?.label ?? f.account,
        paidThrough: PAID_THROUGH.find((a) => a.id === f.paidThrough)?.label ?? f.paidThrough,
        date: fmtDate(f.date),
        billable: f.billable,
        customer: f.billable ? customer : undefined,
        reference: f.ref || undefined,
        notes: f.narrative || undefined,
      }];
    }
    if (mode === "mileage") {
      return [{
        mode: "mileage",
        status: draft ? "draft" : "posted",
        amount: mile.payout,
        tax: 0,
        vendor: PAYEES.find((p) => p.id === f.payee)?.label.split(" (")[0] ?? f.payee,
        category: "6115 — Automobile & Mileage",
        paidThrough: PAY_METHODS.find((m) => m.id === f.payMethod)?.label ?? f.payMethod,
        date: fmtDate(f.tripDate),
        billable: f.mileCustomer !== "internal",
        customer: f.mileCustomer !== "internal" ? customer : undefined,
        notes: `${mile.miles.toFixed(1)} mi${f.purpose ? ` · ${f.purpose}` : ""}`,
      }];
    }
    const bank = BULK_DEFAULTS.find((b) => b.id === f.defaultAccount)?.label ?? f.defaultAccount;
    return batch.map((r) => ({
      mode: "single" as const,
      status: draft ? ("draft" as const) : ("posted" as const),
      amount: r.amount,
      tax: 0,
      vendor: r.vendor,
      category: r.category.replace(" • ", " — "),
      paidThrough: bank,
      date: r.date,
      billable: false,
    }));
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

  const postLabel = mode === "single" ? "Save & Post Expense" : mode === "mileage" ? "Submit Mileage" : `Import ${batch.length} transactions`;
  const postShort = mode === "bulk" ? "Import" : mode === "mileage" ? "Submit" : "Post";

  const acct = ACCOUNTS.find((a) => a.id === f.account)?.label.replace(" — ", " ") ?? f.account;
  const bank = PAID_THROUGH.find((a) => a.id === f.paidThrough)?.label ?? f.paidThrough;
  const payee = PAYEES.find((p) => p.id === f.payee)?.label.split(" (")[0] ?? f.payee;
  const needsApproval = mode === "single" && single.total > APPROVAL_THRESHOLD;

  const page = (
    <div
      ref={topRef}
      className="max-lg:fixed max-lg:inset-0 max-lg:z-[60] max-lg:overflow-y-auto lg:h-full lg:overflow-y-auto lg:pane bg-surface"
    >
      <div className="sticky top-0 z-30 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
        <div className="max-w-[2024px] mx-auto px-4 lg:px-6 py-3 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 t-cap text-text-muted">
              <button type="button" onClick={leave} className="lg:hidden -ml-2 min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg pressable" aria-label="Back to expenses">
                <Icon name="arrow_back" className="text-[22px] text-text-primary" />
              </button>
              <span className="hidden lg:inline">Purchases</span>
              <span className="hidden lg:inline">/</span>
              <button type="button" onClick={leave} className="hover:text-text-primary">Expenses</button>
              <span>/</span>
              <span className="text-text-primary font-medium">Record Expense</span>
              <span className="t-meta px-1.5 py-0.5 rounded bg-surface-container font-mono">{EXPENSE_NUMBER}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <h1 className="t-h2 text-text-primary tracking-tight">Record Expense</h1>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-surface-container-low text-text-muted t-cap">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2e7d32]" />
                {draftSaved ? "Draft saved" : "Draft"}
              </span>
              <span className="t-meta px-2 py-0.5 rounded-full bg-surface-container-high text-text-primary">USD ($)</span>
              <span className="hidden xl:inline t-cap text-text-subtle">* Required</span>
            </div>
          </div>
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <button type="button" className={btnQuiet} onClick={leave}>Cancel</button>
            <button type="button" className={btnSoft} onClick={() => save("draft")}>
              <Icon name="bookmark_border" className="text-[18px]" />
              Save Draft
              <kbd className="ml-1 px-1.5 rounded bg-black/5 t-meta">⌘S</kbd>
            </button>
            {mode !== "bulk" && (
              <button type="button" className={btnSoft} onClick={() => save("another")}>
                <Icon name="add_circle" className="text-[18px]" />
                Save &amp; Add Another
              </button>
            )}
            <button type="button" className={btnPrimary} onClick={() => save("post")}>
              <Icon name="check_circle" className="text-[18px]" />
              {postLabel}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[2024px] mx-auto px-4 lg:px-6 py-4 lg:py-6 flex flex-col gap-4 pb-28 lg:pb-10">
        {/* Mode switcher */}
        <div role="tablist" aria-label="Expense type" className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-white border border-border-hairline shadow-[0_4px_24px_rgba(0,0,0,0.06)] max-w-xl">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={mode === m.id}
              onClick={() => { setMode(m.id); setErrors({}); }}
              className={`min-h-11 lg:min-h-10 rounded-lg t-label inline-flex items-center justify-center gap-1.5 transition-colors ${mode === m.id ? "bg-[#0A0A0B] text-white" : "text-text-muted hover:text-text-primary hover:bg-surface-hover"}`}
            >
              <Icon name={m.icon} className="text-[18px] max-sm:hidden" />
              {m.label}
            </button>
          ))}
        </div>

        {/* Receipt notice */}
        {mode === "single" && receipt && (
          <div className="rounded-xl bg-white p-3 sm:p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center shrink-0">
                <Icon name="description" className="text-[20px]" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="t-label text-text-primary truncate">AWS_Billing_Statement_Dec.pdf</span>
                  <Pill tone="ok">OCR parsed · 99.8%</Pill>
                </div>
                <p className="t-cap text-text-muted mt-0.5">
                  Extracted <b className="text-text-primary">$1,420.00</b> via Amazon Web Services · 1.42 MB · SHA-256 verified.
                </p>
                <p className="t-cap text-text-subtle mt-0.5 inline-flex items-center gap-1">
                  <Icon name="security" className="text-[14px]" />
                  Under the {formatMoney(APPROVAL_THRESHOLD)} approval threshold · instant GL post
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button type="button" className={`${btnSoft} !min-h-9`} onClick={() => toast("Original PDF opened")}>
                <Icon name="visibility" className="text-[16px]" />
                View original
              </button>
              <button type="button" className={`${btnSoft} !min-h-9`} onClick={() => setReceipt(false)}>
                <Icon name="cloud_upload" className="text-[16px]" />
                Replace
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
          <div className={`lg:col-span-8 ${card}`}>
            {mode === "single" && <SingleExpenseSections f={f} set={set} errors={errors} />}
            {mode === "mileage" && <MileageSections f={f} set={set} errors={errors} />}
            {mode === "bulk" && (
              <BulkSections
                f={f}
                set={set}
                errors={errors}
                files={files}
                onFiles={(n) => { setFiles((p) => [...p, ...n]); setErrors({}); }}
                rows={BULK_ROWS}
                picked={picked}
                onToggle={(id) => setPicked((p) => { const n = new Set(p); if (n.has(id)) n.delete(id); else n.add(id); return n; })}
                onToggleAll={(on) => setPicked(on ? new Set(BULK_ROWS.map((r) => r.id)) : new Set())}
                onSample={() => toast("Sample CSV template downloaded")}
              />
            )}
          </div>

          {/* Summary */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-3">
            <div className="rounded-xl bg-surface-container-low/60 p-4 border border-border-hairline/80">
              <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-border-hairline/70">
                <SectionTitle icon="account_balance">
                  {mode === "bulk" ? "Batch summary" : "Ledger impact"}
                </SectionTitle>
                <span className="inline-flex items-center gap-1 t-cap text-[#2e7d32] shrink-0">
                  <Icon name="check_circle" className="text-[16px]" />
                  Balanced
                </span>
              </div>

              <div className="flex flex-col gap-2 t-cap">
                {mode === "single" && (
                  <>
                    <Row label={`Dr ${acct}`} value={formatMoney(single.net)} />
                    <Row label="Dr 2200 Tax recoverable" value={formatMoney(single.tax)} />
                    <Row label={`Cr ${bank}`} value={formatMoney(single.total)} />
                  </>
                )}
                {mode === "mileage" && (
                  <>
                    <Row label="Distance" value={`${mile.miles.toFixed(1)} mi`} />
                    <Row label="Dr 6115 Automobile & mileage" value={formatMoney(mile.payout)} />
                    <Row label={`Cr Payable · ${payee}`} value={formatMoney(mile.payout)} />
                  </>
                )}
                {mode === "bulk" && (
                  <>
                    <Row label="Transactions selected" value={`${batch.length} of ${BULK_ROWS.length}`} />
                    <Row label="Duplicates flagged" value="0" />
                  </>
                )}
              </div>

              <div className="mt-3 p-4 rounded-xl bg-white border border-border-hairline">
                <span className="t-meta uppercase tracking-wider text-text-muted font-semibold">
                  {mode === "bulk" ? "Batch total" : mode === "mileage" ? "Reimbursement" : "Trial balance"}
                </span>
                <p className="text-[32px] leading-none font-semibold tracking-tight text-text-primary mt-2 tabular-nums">
                  {formatMoney(mode === "single" ? single.total : mode === "mileage" ? mile.payout : batchTotal)}
                </p>
                {mode === "single" && (
                  <p className="t-cap text-text-muted mt-1">
                    {needsApproval ? "Over threshold · routed for approval" : "Instant GL post"}
                  </p>
                )}
                <div className="hidden lg:flex flex-col gap-2 pt-4 mt-4 border-t border-border-hairline">
                  <button type="button" className={`${btnPrimary} w-full`} onClick={() => save("post")}>
                    <Icon name="check_circle" className="text-[18px]" />
                    {postLabel}
                  </button>
                  <div className={`grid gap-2 ${mode === "bulk" ? "grid-cols-1" : "grid-cols-2"}`}>
                    <button type="button" className={btnSoft} onClick={() => save("draft")}>Save Draft</button>
                    {mode !== "bulk" && (
                      <button type="button" className={btnSoft} onClick={() => save("another")}>Save &amp; Add</button>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div className="rounded-xl bg-surface-container-low p-3 flex items-center gap-3">
              <Icon name="security" className="text-[20px] text-[#2e7d32] shrink-0" />
              <p className="t-cap text-text-muted">
                SOX audit trail active. Posting is signed under{" "}
                <strong className="text-text-primary font-semibold">sarah.jenkins@acme.io</strong>.
              </p>
            </div>
          </aside>
        </div>
      </div>

      <div
        className="lg:hidden fixed inset-x-0 bottom-0 z-30 bg-white shadow-[0_-1px_0_#E5E5E8] px-4 pt-3 flex items-center gap-2"
        style={{ paddingBottom: "calc(.75rem + var(--safe-b))" }}
      >
        <button type="button" className={`${btnSoft} flex-1`} onClick={() => save("draft")}>Save draft</button>
        <button type="button" className={`${btnPrimary} flex-[1.4]`} onClick={() => save("post")}>
          <Icon name="check_circle" className="text-[18px]" />
          {postShort} · {formatMoney(mode === "single" ? single.total : mode === "mileage" ? mile.payout : batchTotal)}
        </button>
      </div>
    </div>
  );

  // On phones render at <body> level so no ancestor padding/transform shifts the fixed sheet.
  return isPhone ? createPortal(page, document.body) : page;
}
