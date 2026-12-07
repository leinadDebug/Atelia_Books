import { Icon } from "../../components/Icon";
import { useToast } from "../../components/Toast";
import type { Expense } from "../../data/expenses";
import { setStatus } from "../../store/expenseStore";
import { StatusPill, iconBtn, money } from "./parts";

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 t-cap">
      <span className="text-text-muted shrink-0">{label}</span>
      <span className="text-text-primary font-medium text-right min-w-0 break-words">{value}</span>
    </div>
  );
}

/** Desktop right-hand pane. Below 1280px it floats over the list instead of squeezing the table. */
export function ExpenseInspector({ expense: e, onClose }: { expense: Expense; onClose: () => void }) {
  const { toast } = useToast();
  const act = (a: string) => toast(`${a} · ${e.id}`);
  const net = e.amount - e.tax;

  return (
    <>
      <div className="xl:hidden fixed inset-0 z-[54] bg-black/30" onClick={onClose} aria-hidden="true" />
      <aside
        aria-label={`${e.id} details`}
        className="shrink-0 w-[410px] max-w-full bg-white rounded-2xl border border-border-hairline shadow-[0_4px_24px_rgba(0,0,0,0.06)] overflow-hidden max-xl:fixed max-xl:inset-y-0 max-xl:right-0 max-xl:z-[55] max-xl:rounded-none max-xl:overflow-y-auto xl:sticky xl:top-24 xl:self-start"
      >
        <div className="p-5 bg-surface-container-low flex items-start justify-between gap-3">
          <div className="flex gap-3 min-w-0">
            <span className="w-10 h-10 rounded-lg bg-text-primary text-white flex items-center justify-center font-bold shrink-0">{e.initials}</span>
            <div className="min-w-0">
              <h2 className="t-title font-semibold truncate">{e.vendor}</h2>
              <p className="t-cap text-text-muted">{e.id} · {e.date}</p>
            </div>
          </div>
          <div className="flex -mr-2 -mt-2">
            <button type="button" className={iconBtn} aria-label="Edit expense" onClick={() => act("Edit expense")}><Icon name="edit" className="text-[18px]" /></button>
            <button type="button" className={iconBtn} aria-label="Close" onClick={onClose}><Icon name="close" className="text-[18px]" /></button>
          </div>
        </div>

        <div className="p-5 flex flex-col gap-4">
          <section className="p-4 rounded-xl bg-surface-container-low flex flex-col gap-3">
            <div className="flex items-center justify-between t-meta uppercase text-text-subtle">
              <b>Total amount</b>
              <StatusPill e={e} />
            </div>
            <strong className="t-h2 tabular-nums">{money(e.amount)}</strong>
            <div className="flex flex-col gap-1.5">
              <Row label="Net" value={money(net)} />
              <Row label="Recoverable tax" value={money(e.tax)} />
            </div>
          </section>

          {e.status === "pending" && (
            <section className="p-4 rounded-xl bg-text-primary text-white flex flex-col gap-3">
              <b className="t-label">Awaiting approval</b>
              <p className="t-cap text-white/80">Over the $2,500 threshold. Approve to post it to the ledger.</p>
              <button type="button" onClick={() => { setStatus([e.id], "posted"); act("Approved & posted"); }}
                className="w-full min-h-11 bg-white text-text-primary rounded-lg t-label">Approve &amp; post</button>
            </section>
          )}
          {e.status === "draft" && (
            <button type="button" onClick={() => { setStatus([e.id], "posted"); act("Posted"); }} className="btn btn-primary w-full">
              <Icon name="check_circle" className="text-[18px]" />
              Post expense
            </button>
          )}

          <section className="p-4 rounded-xl bg-surface-container-low flex flex-col gap-1.5">
            <b className="t-meta uppercase text-text-subtle">Ledger</b>
            <Row label="Expense account" value={e.category} />
            <Row label="Paid through" value={e.paidThrough} />
            {e.reference && <Row label="Reference" value={e.reference} />}
            <Row label="Submitted by" value={e.submittedBy} />
          </section>

          {e.billable && (
            <section className="p-4 rounded-xl bg-surface-container-low flex flex-col gap-1.5">
              <b className="t-meta uppercase text-text-subtle">Billable</b>
              <Row label="Customer" value={e.customer ?? "—"} />
              <button type="button" className="btn btn-ghost mt-2" onClick={() => act("Added to next invoice")}>
                <Icon name="add_circle" className="text-[18px]" />
                Add to next invoice
              </button>
            </section>
          )}

          {e.notes && (
            <section className="p-4 rounded-xl bg-surface-container-low">
              <b className="t-meta uppercase text-text-subtle">Notes</b>
              <p className="t-cap text-text-muted mt-1">{e.notes}</p>
            </section>
          )}

          <div className="p-3 rounded-lg bg-surface-container-low flex items-center justify-between t-cap">
            <span className="inline-flex items-center gap-1.5 text-text-muted">
              <Icon name="description" className="text-[16px]" />
              Receipt
            </span>
            {e.receipt ? (
              <button type="button" className="text-text-primary font-medium" onClick={() => act("Receipt opened")}>View attached</button>
            ) : (
              <button type="button" className="text-focus-ring font-medium" onClick={() => act("Receipt picker")}>Attach</button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
