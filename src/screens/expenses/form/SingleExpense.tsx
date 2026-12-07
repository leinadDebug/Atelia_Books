import { Icon } from "../../../components/Icon";
import { formatMoney } from "../../../lib/motion";
import { singleTotals } from "./calc";
import {
  ACCOUNTS, CUSTOMERS, PAID_THROUGH, PROJECTS, TAX_METHODS, TAX_RATES, VENDORS,
  type ExpenseForm,
} from "../../../data/expenses";
import { F, Pill, Select, SectionHead, field, fieldError, section } from "./ui";

export type Errors = Partial<Record<"amount" | "account" | "paidThrough" | "miles" | "payee" | "bulk", string>>;

interface Props {
  f: ExpenseForm;
  set: <K extends keyof ExpenseForm>(k: K, v: ExpenseForm[K]) => void;
  errors: Errors;
}

/** Sections 1–3 of the single-expense flow; the ledger preview lives in the screen's summary column. */
export function SingleExpenseSections({ f, set, errors }: Props) {
  const t = singleTotals(f);
  return (
    <>
      <section className={section}>
        <SectionHead icon="payments" title="Transaction & payment" aside={<Pill>Required</Pill>} />

        <div className="p-4 rounded-xl bg-surface-container-low flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="min-w-0">
            <label htmlFor="exp-amount" className="block t-meta uppercase tracking-wider text-text-muted font-medium mb-1">
              Total pre-tax amount <span className="text-error">*</span>
            </label>
            <div className="flex items-center gap-1.5">
              <span className="t-h2 text-text-primary">$</span>
              <input
                id="exp-amount"
                inputMode="decimal"
                value={f.amount}
                onChange={(e) => set("amount", e.target.value)}
                placeholder="0.00"
                aria-invalid={!!errors.amount}
                className={`w-40 sm:w-48 bg-transparent t-h2 text-text-primary outline-none rounded ${errors.amount ? fieldError : ""}`}
              />
            </div>
            {errors.amount && (
              <p role="alert" className="mt-1 t-meta text-error">
                {errors.amount}
              </p>
            )}
          </div>
          <div className="flex flex-col items-start sm:items-end gap-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white t-cap">
              <span className="w-2 h-2 rounded-full bg-[#2e7d32]" />
              <b className="text-text-primary">USD</b>
              <span className="text-text-muted">($) Base currency</span>
            </span>
            <span className="t-meta text-text-subtle">FX rate 1.0000 (pegged)</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-4">
          <F label="Date *" hint="FY24-Q4">
            <input type="date" className={field} value={f.date} onChange={(e) => set("date", e.target.value)} />
          </F>
          <F label="Expense account *" error={errors.account}>
            <Select value={f.account} onChange={(v) => set("account", v)} options={ACCOUNTS} invalid={!!errors.account} />
          </F>
          <F label="Paid through *" hint="Asset" error={errors.paidThrough}>
            <Select value={f.paidThrough} onChange={(v) => set("paidThrough", v)} options={PAID_THROUGH} invalid={!!errors.paidThrough} />
          </F>
          <F label="Vendor">
            <Select value={f.vendor} onChange={(v) => set("vendor", v)} options={VENDORS} />
          </F>
          <F label="Reference / invoice number">
            <input className={`${field} font-mono`} value={f.ref} placeholder="e.g. REC-00129" onChange={(e) => set("ref", e.target.value)} />
          </F>
          <F label="Description / narrative" hint="Internal audit record" className="sm:col-span-2 lg:col-span-3">
            <input className={field} value={f.narrative} onChange={(e) => set("narrative", e.target.value)} />
          </F>
        </div>
      </section>

      <section className={section}>
        <SectionHead icon="tune" title="Tax treatment" aside={<Pill>Calculated</Pill>} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <F label="Treatment method">
            <Select value={f.taxMethod} onChange={(v) => set("taxMethod", v)} options={TAX_METHODS} />
          </F>
          <F label="Applied tax rate">
            <Select
              value={f.taxRate}
              onChange={(v) => set("taxRate", v)}
              options={TAX_RATES.map((r) => ({ id: r.id, label: r.label }))}
            />
          </F>
        </div>
        <div className="mt-4 p-3 rounded-lg bg-surface-container-low flex flex-wrap items-center justify-between gap-2 t-cap text-text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Icon name="calculate" className="text-[16px] text-text-subtle" />
            Calculated tax: <b className="text-text-primary font-medium">{formatMoney(t.tax)}</b>
            {t.rate > 0 && <span>({(t.rate * 100).toFixed(2)}% recoverable)</span>}
          </span>
          <span>
            Net payable: <b className="text-text-primary">{formatMoney(t.total)}</b>
          </span>
        </div>
      </section>

      <section className="p-4 sm:p-6 lg:p-8">
        <SectionHead
          icon="assignment_turned_in"
          title="Billable pass-through & re-invoicing"
          aside={
            <label className="inline-flex items-center gap-2 t-cap text-text-primary cursor-pointer min-h-8">
              <input
                type="checkbox"
                checked={f.billable}
                onChange={(e) => set("billable", e.target.checked)}
                className="w-4 h-4 accent-[#0A0A0B]"
              />
              Billable to customer
            </label>
          }
        />
        {f.billable ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <F label="Customer">
                <Select value={f.customer} onChange={(v) => set("customer", v)} options={CUSTOMERS} />
              </F>
              <F label="Project code">
                <Select value={f.project} onChange={(v) => set("project", v)} options={PROJECTS} />
              </F>
              <F label="Markup %">
                <input
                  inputMode="decimal"
                  className={field}
                  value={f.markup}
                  onChange={(e) => set("markup", e.target.value)}
                />
              </F>
            </div>
            <div className="mt-4 p-3 rounded-lg bg-surface-container-low flex flex-wrap items-center justify-between gap-2 t-cap text-text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Icon name="receipt_long" className="text-[16px] text-text-subtle" />
                Client invoice amount: <b className="text-text-primary font-medium">{formatMoney(t.clientAmount)}</b>
              </span>
              <span className="text-[#2e7d32] font-medium">Margin {t.margin.toFixed(1)}%</span>
            </div>
          </>
        ) : (
          <p className="t-cap text-text-muted">This expense stays internal and won't be added to a customer invoice.</p>
        )}
      </section>
    </>
  );
}
