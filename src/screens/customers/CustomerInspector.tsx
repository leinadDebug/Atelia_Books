import { Icon } from "../../components/Icon";
import { useToast } from "../../components/Toast";
import {
  creditAvailable,
  creditUsed,
  type Customer,
} from "../../data/customers";
import { AgingPill, iconBtn, money } from "./parts";

/** Desktop right-hand pane. Below 1280px it floats over the list instead of squeezing the table. */
export function CustomerInspector({
  customer: c,
  onClose,
}: {
  customer: Customer;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const act = (a: string) => toast(`${a} · ${c.name}`);
  const used = creditUsed(c);

  return (
    <>
      <div
        className="xl:hidden fixed inset-0 z-[54] bg-black/30"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        aria-label={`${c.name} details`}
        className="shrink-0 w-[410px] bg-white rounded-2xl border border-border-hairline shadow-[0_4px_24px_rgba(0,0,0,0.06)] overflow-hidden max-xl:fixed max-xl:inset-y-0 max-xl:right-0 max-xl:z-[55] max-xl:rounded-none max-xl:overflow-y-auto xl:sticky xl:top-24 xl:self-start"
      >
        <div className="p-5 bg-surface-container-low flex items-start justify-between gap-3">
          <div className="flex gap-3 min-w-0">
            <span className="w-10 h-10 rounded-lg bg-text-primary text-white flex items-center justify-center font-bold shrink-0">
              {c.initials}
            </span>
            <div className="min-w-0">
              <h2 className="t-title font-semibold truncate">{c.name}</h2>
              <p className="t-cap text-text-muted">
                {c.id} · EIN: {c.ein || "Not provided"}
              </p>
            </div>
          </div>
          <div className="flex -mr-2 -mt-2">
            <button
              type="button"
              className={iconBtn}
              aria-label="Edit customer"
              onClick={() => act("Edit customer")}
            >
              <Icon name="edit" className="text-[18px]" />
            </button>
            <button
              type="button"
              className={iconBtn}
              aria-label="Close"
              onClick={onClose}
            >
              <Icon name="close" className="text-[18px]" />
            </button>
          </div>
        </div>

        <div className="px-5 py-3 bg-surface flex gap-2">
          {[
            ["add_circle", "Invoice"],
            ["credit_score", "Payment"],
            ["mark_email_read", "Statement"],
          ].map(([ic, t]) => (
            <button
              key={t}
              type="button"
              onClick={() => act(t)}
              className="btn btn-ghost flex-1"
            >
              <Icon name={ic} className="text-[18px]" />
              {t}
            </button>
          ))}
        </div>

        <div className="p-5 flex flex-col gap-4">
          <section className="p-4 rounded-xl bg-surface-container-low flex flex-col gap-3">
            <div className="flex items-center justify-between t-meta uppercase text-text-subtle">
              <b>Total balance due</b>
              {c.overdue && <span className="text-error">{c.aging}</span>}
            </div>
            <div className="flex items-baseline justify-between">
              <strong className="t-h2 tabular-nums">{money(c.balance)}</strong>
              <span className="t-cap text-text-muted">Terms: {c.terms}</span>
            </div>
            <div className="t-cap text-text-muted">
              <div className="flex justify-between">
                <span>Credit line used: {used}%</span>
                <span>
                  Available:{" "}
                  {c.limit > 0 ? money(creditAvailable(c)) : "Not configured"}
                </span>
              </div>
              <div className="h-1.5 bg-surface-container rounded-full mt-2 overflow-hidden">
                <div
                  className="h-full bg-text-primary rounded-full"
                  style={{ width: `${used}%` }}
                />
              </div>
            </div>
            {c.unbilled != null && (
              <div className="flex justify-between bg-white rounded-lg p-2 t-cap">
                <span>Unbilled work / timesheets</span>
                <b className="tabular-nums">{money(c.unbilled)}</b>
              </div>
            )}
          </section>

          <section className="p-4 rounded-xl bg-surface-container-low flex flex-col gap-1">
            <b className="t-meta uppercase text-text-subtle">Billing contact</b>
            <p className="t-label font-semibold mt-1">{c.contact || "—"}</p>
            <p className="t-cap text-text-muted">
              {c.title || "Primary contact"}
            </p>
            <div className="t-cap text-text-muted">
              <a href={`mailto:${c.email}`} className="text-text-primary">
                {c.email}
              </a>
              {c.phone && <div>{c.phone}</div>}
              {c.address && <div>{c.address}</div>}
            </div>
          </section>

          <div className="flex items-center justify-between border-b border-border-hairline pb-2 t-cap">
            <b>Recent invoices ({c.invoices?.length ?? 0})</b>
            <span className="flex gap-3">
              <button
                type="button"
                className="text-text-muted hover:text-text-primary"
                onClick={() => act("Payments & credits")}
              >
                Payments
              </button>
              <button
                type="button"
                className="text-text-muted hover:text-text-primary"
                onClick={() => act("Activity & notes")}
              >
                Activity
              </button>
            </span>
          </div>
          {c.invoices?.length ?
            c.invoices.map((i) => (
              <div
                key={i.number}
                className="p-3 rounded-lg bg-surface-container-low flex justify-between gap-3"
              >
                <div className="min-w-0">
                  <b className="t-label">{i.number}</b>
                  <p className="t-cap text-text-muted">{i.due}</p>
                </div>
                <div className="text-right shrink-0">
                  <b className="t-label tabular-nums">{money(i.amount)}</b>
                  <p className="t-meta text-text-subtle">{i.title}</p>
                </div>
              </div>
            ))
          : <p className="t-cap text-text-muted text-center py-3">
              No invoices yet.
            </p>
          }

          {c.overdue && (
            <section className="p-4 rounded-xl bg-text-primary text-white flex flex-col gap-3">
              <b className="t-label">Send immediate reminder</b>
              <p className="t-cap text-white/80">
                Send the past-due statement and a payment link to {c.contact}{" "}
                and the AP department.
              </p>
              <button
                type="button"
                onClick={() => act("Payment reminder sent")}
                className="w-full min-h-11 bg-white text-text-primary rounded-lg t-label"
              >
                Send payment reminder
              </button>
            </section>
          )}

          <div className="p-3 rounded-lg bg-surface-container-low flex justify-between t-cap">
            <span>Client self-serve portal</span>
            <b>{c.portalActive ? "Enabled · SSO" : c.portal}</b>
          </div>
          {c.overdue && <AgingPill c={c} note />}
        </div>
      </aside>
    </>
  );
}
