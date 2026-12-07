import { useState } from "react";
import { Icon } from "../../components/Icon";
import { useToast } from "../../components/Toast";

const jump = (id: string) =>
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: "smooth", block: "start" });

const FEEDS: [string, string, "ok" | "error"][] = [
  ["SVB", "Live · 18m ago", "ok"],
  ["Chase", "Live · 2h ago", "ok"],
  ["Stripe", "Live", "ok"],
  ["PayPal", "Disconnected", "error"],
];

function FooterLink({
  children,
  onClick,
}: {
  children: string;
  onClick: () => void;
}) {
  return (
    <div className="pt-3 border-t border-border-hairline">
      <button
        type="button"
        onClick={onClick}
        className="inline-flex items-center gap-0.5 min-h-10 t-cap font-semibold text-text-primary pressable"
      >
        {children}
        <Icon name="arrow_forward" className="text-[14px]" />
      </button>
    </div>
  );
}

export function TreasuryOverview() {
  const { toast } = useToast();
  const [synced, setSynced] = useState("Last synced 18m ago");
  const [spin, setSpin] = useState(false);

  const refresh = () => {
    if (spin) return;
    setSpin(true);
    window.setTimeout(() => {
      setSpin(false);
      setSynced("Last synced just now");
      toast("All feeds refreshed");
    }, 900);
  };

  /* Phones: one number, one alert, two tiles. The breakdowns live on desktop. */
  const mobile = (
    <div className="lg:hidden flex flex-col gap-3">
      <div
        role="alert"
        className="rounded-xl bg-error-container/40 p-3 flex items-center gap-3"
      >
        <span className="shrink-0 w-9 h-9 rounded-lg bg-error-container text-on-error-container inline-flex items-center justify-center">
          <Icon name="warning" className="text-[20px]" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="t-label text-text-primary truncate">
            PayPal needs reconnecting
          </p>
          <p className="t-cap text-text-muted">Imports are paused</p>
        </div>
        <button
          type="button"
          className="btn btn-primary shrink-0"
          onClick={() => toast("PayPal reconnect started")}
        >
          Reconnect
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center justify-between">
          <span className="t-meta uppercase tracking-wider text-text-subtle">
            Total liquid assets
          </span>
          <button
            type="button"
            onClick={refresh}
            aria-label="Refresh all feeds"
            className="-mr-2 -mt-2 min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg text-text-muted pressable"
          >
            <Icon
              name="refresh"
              className={`text-[20px] ${spin ? "spin" : ""}`}
            />
          </button>
        </div>
        <p className="t-h2 text-text-primary tabular-nums -mt-1">$412,890.15</p>
        <p className="t-cap text-text-muted mt-0.5">Across 4 accounts</p>
        <div
          className="mt-3 flex h-2 gap-0.5 rounded-full overflow-hidden bg-surface-container-low"
          role="img"
          aria-label="Assets by account: SVB 67%, Barclays 29%, PayPal 4%"
        >
          <span className="bg-primary" style={{ width: "67.1%" }} />
          <span className="bg-neutral-400" style={{ width: "28.6%" }} />
          <span className="bg-amber-400" style={{ width: "4.3%" }} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => toast("Reconciliation opened · 7 transactions")}
          className="bg-white rounded-xl p-4 shadow-sm text-left pressable"
        >
          <p className="t-meta uppercase tracking-wider text-text-subtle">
            To reconcile
          </p>
          <p className="t-h2 text-text-primary mt-1 tabular-nums">+$12,680</p>
          <p className="t-cap text-text-muted mt-0.5">7 pending</p>
        </button>
        <button
          type="button"
          onClick={() => jump("bank-automation")}
          className="bg-white rounded-xl p-4 shadow-sm text-left pressable"
        >
          <p className="t-meta uppercase tracking-wider text-text-subtle">
            Live feeds
          </p>
          <p className="t-h2 text-text-primary mt-1 tabular-nums">3 of 4</p>
          <p className="t-cap text-error mt-0.5">1 disconnected</p>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {mobile}
      <section
        aria-labelledby="ov-title"
        className="hidden lg:block bg-white rounded-xl shadow-sm overflow-hidden"
      >
        <header className="px-4 py-3 bg-surface-container-low/60 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Icon name="query_stats" className="text-[18px] text-text-muted" />
            <h2
              id="ov-title"
              className="t-meta uppercase tracking-wider font-semibold text-text-primary truncate"
            >
              Treasury &amp; Feed Overview
            </h2>
          </div>
          <div className="flex items-center gap-1 text-text-muted shrink-0">
            <span role="status" aria-live="polite" className="t-meta">
              {synced}
            </span>
            <button
              type="button"
              onClick={refresh}
              aria-label="Refresh all feeds"
              className="min-h-10 min-w-10 inline-flex items-center justify-center rounded-lg pressable"
            >
              <Icon
                name="refresh"
                className={`text-[18px] ${spin ? "spin" : ""}`}
              />
            </button>
          </div>
        </header>

        <div
          role="alert"
          className="px-4 py-3.5 bg-error-container/40 flex flex-col md:flex-row md:items-center justify-between gap-3"
        >
          <div className="flex items-start md:items-center gap-3 min-w-0">
            <span className="shrink-0 w-9 h-9 rounded-lg bg-error-container text-on-error-container inline-flex items-center justify-center">
              <Icon name="warning" className="text-[20px]" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="t-label text-text-primary">
                  PayPal Corporate feed needs reconnecting
                </p>
                <span className="t-meta px-2 py-0.5 rounded bg-error-container text-on-error-container font-medium">
                  Expired 2 days ago
                </span>
              </div>
              <p className="mt-0.5 t-cap text-text-muted">
                Access token expired and transaction imports are paused. Last
                recorded balance:{" "}
                <span className="font-semibold text-text-primary tabular-nums">
                  $18,400.00
                </span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 max-md:[&>button]:flex-1">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => toast("Running feed diagnostics…")}
            >
              Troubleshoot
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => toast("PayPal reconnect started")}
            >
              <Icon name="key" className="text-[16px]" />
              Reconnect PayPal
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-border-hairline">
          {/* 1. Liquid assets */}
          <div className="p-4 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="t-meta uppercase tracking-wider text-text-muted font-medium">
                  Total liquid assets
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 text-amber-800 t-meta font-medium">
                  <Icon name="schedule" className="text-[13px]" />
                  Includes stale feed
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="t-h2 tabular-nums">$412,890.15</span>
                <span className="px-1.5 py-0.5 rounded bg-surface-container-low t-meta text-text-muted">
                  USD
                </span>
              </div>
              <p className="mt-1 t-cap text-text-muted">Across 4 accounts</p>
              <div className="mt-4">
                <div
                  className="flex h-2 gap-0.5 rounded-full overflow-hidden bg-surface-container-low"
                  role="img"
                  aria-label="Assets by account: SVB $284.5K (67%), Barclays $121.2K (29%), PayPal $18.4K (4%, stale)"
                >
                  <span className="bg-primary" style={{ width: "67.1%" }} />
                  <span className="bg-neutral-400" style={{ width: "28.6%" }} />
                  <span className="bg-amber-400" style={{ width: "4.3%" }} />
                </div>
                <ul className="mt-3 flex flex-col gap-1.5 t-cap">
                  {[
                    ["SVB", "$284,520.15", "67%", "bg-primary", false],
                    ["Barclays", "$121,184.00", "29%", "bg-neutral-400", false],
                    ["PayPal", "$18,400.00", "4%", "bg-amber-400", true],
                  ].map(([n, v, p, dot, stale]) => (
                    <li
                      key={n as string}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="inline-flex items-center gap-2 text-text-muted">
                        <i
                          className={`w-2 h-2 rounded-full inline-block ${dot}`}
                        />
                        {n}
                        {stale && (
                          <span className="text-amber-700 t-meta font-medium">
                            stale
                          </span>
                        )}
                      </span>
                      <span className="font-medium tabular-nums">
                        {v}{" "}
                        <span className="text-text-subtle font-normal">
                          · {p}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <FooterLink onClick={() => jump("bank-accounts")}>
              View all accounts
            </FooterLink>
          </div>

          {/* 2. Variance */}
          <div className="p-4 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="t-meta uppercase tracking-wider text-text-muted font-medium">
                  Unreconciled variance
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-container-low t-meta text-text-muted font-medium">
                  <Icon name="pending_actions" className="text-[13px]" />7
                  pending match
                </span>
              </div>
              <div className="mt-2">
                <span className="t-h2 tabular-nums">+$12,680.00</span>
              </div>
              <p className="mt-1 t-cap text-text-muted">
                Bank statement is higher than books
              </p>
              <div className="mt-4 p-3 rounded-lg bg-surface-container-low/70 space-y-1.5 t-cap">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-text-muted">SVB bank statement</span>
                  <span className="font-medium tabular-nums">$284,520.15</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-text-muted">General ledger books</span>
                  <span className="font-medium tabular-nums">$271,840.15</span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-border-hairline">
                  <span className="text-text-muted">Difference</span>
                  <span className="font-semibold tabular-nums">
                    +$12,680.00
                  </span>
                </div>
              </div>
            </div>
            <FooterLink
              onClick={() => toast("Reconciliation opened · 7 transactions")}
            >
              Match 7 transactions
            </FooterLink>
          </div>

          {/* 3. Feeds */}
          <div className="p-4 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="t-meta uppercase tracking-wider text-text-muted font-medium">
                  Active live feeds
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-container-low t-meta text-text-muted font-medium">
                  <Icon name="sync" className="text-[13px]" />
                  Plaid &amp; Token.io
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="t-h2 tabular-nums">3 of 4</span>
                <span className="t-cap text-text-muted">live</span>
              </div>
              <p className="mt-1 t-cap text-text-muted">1 feed disconnected</p>
              <ul
                className="mt-4 p-3 rounded-lg bg-surface-container-low/70 space-y-1.5 t-cap"
                aria-label="Feed status by provider"
              >
                {FEEDS.map(([n, s, tone]) => (
                  <li
                    key={n}
                    className="flex items-center justify-between gap-2"
                  >
                    <span
                      className={`inline-flex items-center gap-2 ${tone === "error" ? "font-medium text-error" : ""}`}
                    >
                      <i
                        className={`w-2 h-2 rounded-full inline-block ${tone === "error" ? "bg-error" : "bg-emerald-500"}`}
                      />
                      {n}
                    </span>
                    <span
                      className={
                        tone === "error" ?
                          "text-error font-medium"
                        : "text-text-muted"
                      }
                    >
                      {s}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <FooterLink onClick={() => jump("bank-automation")}>
              Manage feeds
            </FooterLink>
          </div>
        </div>
      </section>
    </>
  );
}
