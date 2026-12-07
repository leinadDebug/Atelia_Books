import { Icon } from "../../components/Icon";
import { useToast } from "../../components/Toast";
import type { Vendor } from "../../data/vendors";
import { AgingPill, iconBtn, money } from "./parts";

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="p-4 rounded-xl bg-surface-container-low flex flex-col gap-1.5 min-w-0">
      <h3 className="t-meta uppercase tracking-wider text-text-subtle font-semibold">
        {title}
      </h3>
      {children}
    </section>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 t-cap">
      <span className="text-text-muted shrink-0">{label}</span>
      <span className="text-text-primary font-medium text-right min-w-0 break-words">
        {value}
      </span>
    </div>
  );
}

/**
 * Wide detail pane (600px, two columns). At ≥1536px it sits beside the table;
 * below that it slides over the page so the table keeps its full width.
 */
export function VendorInspector({
  vendor: v,
  onClose,
}: {
  vendor: Vendor;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const act = (a: string) => toast(`${a} · ${v.name}`);

  return (
    <>
      <div
        className="2xl:hidden fixed inset-0 z-[54] bg-black/30"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        aria-label={`${v.name} details`}
        className="shrink-0 w-[600px] max-w-full bg-white rounded-2xl border border-border-hairline shadow-[0_4px_24px_rgba(0,0,0,0.06)] overflow-hidden max-2xl:fixed max-2xl:inset-y-0 max-2xl:right-0 max-2xl:z-[55] max-2xl:rounded-none max-2xl:overflow-y-auto 2xl:sticky 2xl:top-24 2xl:self-start 2xl:max-h-[calc(100vh-6rem)] 2xl:overflow-y-auto"
      >
        <div className="px-6 py-5 bg-surface-container-low flex items-start justify-between gap-3">
          <div className="flex gap-3 min-w-0">
            <span className="w-11 h-11 rounded-lg bg-text-primary text-white flex items-center justify-center font-bold shrink-0">
              {v.initials}
            </span>
            <div className="min-w-0">
              <h2 className="t-title font-semibold truncate">{v.name}</h2>
              <p className="t-cap text-text-muted">
                {v.id} · {v.category}
              </p>
            </div>
          </div>
          <div className="flex -mr-2 -mt-2">
            <button
              type="button"
              className={iconBtn}
              aria-label="Edit vendor"
              onClick={() => act("Edit vendor")}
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

        <div className="px-6 py-3 bg-surface flex gap-2">
          {[
            ["add_circle", "New bill"],
            ["payments", "Pay"],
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

        <div className="p-6 flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-4">
            <section className="p-4 rounded-xl bg-surface-container-low flex flex-col gap-2 min-w-0">
              <h3 className="t-meta uppercase tracking-wider text-text-subtle font-semibold">
                Total payable
              </h3>
              <strong className="t-h2 tabular-nums">{money(v.balance)}</strong>
              <AgingPill v={v} note />
            </section>
            <Card title="Spend">
              <strong className="t-h2 tabular-nums">{money(v.ytdSpend)}</strong>
              <p className="t-cap text-text-muted">Year to date</p>
              <p className="t-cap text-text-muted">Terms: {v.terms}</p>
            </Card>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Card title="Contact">
              <p className="t-label font-semibold">{v.contact || "—"}</p>
              <p className="t-cap text-text-muted">
                {v.title || "Primary contact"}
              </p>
              <a
                href={`mailto:${v.email}`}
                className="t-cap text-text-primary break-all"
              >
                {v.email}
              </a>
              {v.phone && <p className="t-cap text-text-muted">{v.phone}</p>}
              {v.address && (
                <p className="t-cap text-text-muted">{v.address}</p>
              )}
            </Card>
            <Card title="Payout &amp; tax">
              <Row label="Method" value={v.payout} />
              {v.payoutNote && <Row label="Account" value={v.payoutNote} />}
              <Row label="Auto-pay" value={v.autoPay ? "On" : "Off"} />
              <Row
                label="Tax ID"
                value={v.taxId ?? <span className="text-error">Missing</span>}
              />
            </Card>
          </div>

          <div>
            <div className="flex items-center justify-between border-b border-border-hairline pb-2 t-cap">
              <b>Recent bills ({v.bills?.length ?? 0})</b>
              <span className="flex gap-3">
                <button
                  type="button"
                  className="text-text-muted hover:text-text-primary"
                  onClick={() => act("Payments")}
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
            <div className="mt-3 flex flex-col gap-2">
              {v.bills?.length ?
                v.bills.map((b) => (
                  <div
                    key={b.number}
                    className="p-3 rounded-lg bg-surface-container-low flex justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <b className="t-label">{b.number}</b>
                      <p className="t-cap text-text-muted">{b.due}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <b className="t-label tabular-nums">{money(b.amount)}</b>
                      <p className="t-meta text-text-subtle">{b.title}</p>
                    </div>
                  </div>
                ))
              : <p className="t-cap text-text-muted text-center py-3">
                  No open bills.
                </p>
              }
            </div>
          </div>

          {v.overdue && (
            <section className="p-4 rounded-xl bg-text-primary text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <b className="t-label">Pay overdue bills</b>
                <p className="t-cap text-white/80 mt-0.5">
                  Schedule payment to {v.contact} via {v.payout.toLowerCase()}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => act("Payment scheduled")}
                className="min-h-11 px-4 bg-white text-text-primary rounded-lg t-label shrink-0"
              >
                Pay now
              </button>
            </section>
          )}
        </div>
      </aside>
    </>
  );
}
