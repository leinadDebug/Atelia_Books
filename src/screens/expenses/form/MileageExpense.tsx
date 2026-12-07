import { formatMoney } from "../../../lib/motion";
import { mileageTotals } from "./calc";
import { CUSTOMERS, MILEAGE_RATE, PAYEES, PAY_METHODS, VEHICLES, type ExpenseForm } from "../../../data/expenses";
import type { Errors } from "./SingleExpense";
import { F, Pill, Select, SectionHead, field, fieldError, section } from "./ui";

interface Props {
  f: ExpenseForm;
  set: <K extends keyof ExpenseForm>(k: K, v: ExpenseForm[K]) => void;
  errors: Errors;
}

export function MileageSections({ f, set, errors }: Props) {
  const m = mileageTotals(f);
  const clients = [...CUSTOMERS, { id: "internal", label: "Internal / non-billable" }];
  return (
    <>
      <section className={section}>
        <SectionHead
          icon="directions_car"
          title="Mileage reimbursement log"
          aside={<Pill tone="info">IRS standard rate ${MILEAGE_RATE.toFixed(2)} / mi</Pill>}
        />
        <div className="p-4 rounded-xl bg-surface-container-low flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <p className="t-meta uppercase tracking-wider text-text-muted font-medium mb-1">Calculated reimbursement</p>
            <p className="t-h2 text-text-primary tabular-nums">{formatMoney(m.payout)}</p>
            <p className="t-cap text-text-subtle mt-0.5">
              {m.miles.toFixed(1)} mi × ${MILEAGE_RATE.toFixed(2)}
            </p>
          </div>
          <div className="px-3 py-2 rounded-lg bg-white text-right">
            <span className="t-meta text-text-subtle block">GL account</span>
            <span className="t-cap font-semibold text-text-primary">6115 • Automobile &amp; Mileage</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-4">
          <F label="Trip date *">
            <input type="date" className={field} value={f.tripDate} onChange={(e) => set("tripDate", e.target.value)} />
          </F>
          <F label="Vehicle designation">
            <Select value={f.vehicle} onChange={(v) => set("vehicle", v)} options={VEHICLES} />
          </F>
          <F label="Reimbursement payee *" error={errors.payee}>
            <Select value={f.payee} onChange={(v) => set("payee", v)} options={PAYEES} invalid={!!errors.payee} />
          </F>
          <F label="Payment method">
            <Select value={f.payMethod} onChange={(v) => set("payMethod", v)} options={PAY_METHODS} />
          </F>
        </div>
      </section>

      <section className="p-4 sm:p-6 lg:p-8">
        <SectionHead icon="route" title="Distance & purpose" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-surface-container-low">
          <F label="Odometer start">
            <input type="number" inputMode="decimal" className={`${field} bg-white`} value={f.odoStart} onChange={(e) => set("odoStart", e.target.value)} />
          </F>
          <F label="Odometer end" error={errors.miles}>
            <input
              type="number"
              inputMode="decimal"
              aria-invalid={!!errors.miles}
              className={`${field} bg-white ${errors.miles ? fieldError : ""}`}
              value={f.odoEnd}
              onChange={(e) => set("odoEnd", e.target.value)}
            />
          </F>
          <F label="Net distance (miles)">
            <input readOnly className={`${field} font-semibold`} value={`${m.miles.toFixed(1)} mi`} />
          </F>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          <F label="Billable client assignment">
            <Select value={f.mileCustomer} onChange={(v) => set("mileCustomer", v)} options={clients} />
          </F>
          <F label="Trip purpose / route notes">
            <input className={field} value={f.purpose} placeholder="e.g. San Jose data center diagnostics" onChange={(e) => set("purpose", e.target.value)} />
          </F>
        </div>
      </section>
    </>
  );
}
