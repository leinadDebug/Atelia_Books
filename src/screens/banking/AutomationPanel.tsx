import { useState } from "react";
import { Icon } from "../../components/Icon";
import { useToast } from "../../components/Toast";
import { BANK_AUDIT, RATES, RULES } from "../../data/banking";
import { buzz } from "../../lib/motion";

type Tab = "rules" | "feeds" | "rates" | "audit";
const TABS: { id: Tab; label: string }[] = [
  { id: "rules", label: "Rules 12" },
  { id: "feeds", label: "Feeds" },
  { id: "rates", label: "Exchange rates" },
  { id: "audit", label: "Audit log" },
];

const smallBtn = "btn btn-ghost whitespace-nowrap";

export function AutomationPanel() {
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("rules");

  return (
    <section
      id="bank-automation"
      className="bg-white rounded-xl shadow-sm overflow-hidden scroll-mt-20"
      aria-label="Automation and rules"
    >
      <div className="p-3 sm:p-4 flex flex-col gap-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div
            className="scroll-x flex items-center gap-2 -mx-3 px-3 sm:-mx-4 sm:px-4 lg:mx-0 lg:px-0"
            role="tablist"
            aria-label="Automation sections"
          >
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                className={`pill ${tab === t.id ? "active" : ""}`}
                onClick={() => {
                  buzz(5);
                  setTab(t.id);
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
          {tab === "rules" && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => toast("New transaction rule opened")}
            >
              <Icon name="add" className="text-[18px]" />
              Add Rule
            </button>
          )}
        </div>

        {tab === "rules" && (
          <div className="flex flex-col gap-3">
            <div className="max-lg:hidden flex items-center justify-between gap-1 t-cap text-text-muted">
              <span>
                Rules match incoming bank transactions and apply categories and
                tax codes.
              </span>
              <span className="font-medium text-text-primary whitespace-nowrap">
                Priority: top to bottom
              </span>
            </div>
            <ul className="flex flex-col gap-2.5">
              {RULES.map((r) => (
                <li
                  key={r.id}
                  className="p-3.5 bg-surface-container-low/60 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="t-label text-text-primary">
                        {r.name}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-surface-container t-meta text-text-muted">
                        Rule #{r.id}
                      </span>
                    </div>
                    <p className="mt-1 t-cap text-text-muted flex flex-wrap gap-x-2 gap-y-0.5">
                      <span>
                        If{" "}
                        <strong className="text-text-primary font-medium">
                          {r.when[0]}
                        </strong>{" "}
                        {r.when[1]}{" "}
                        <code className="px-1 py-0.5 bg-white rounded font-mono text-[12px] text-text-primary">
                          {r.when[2]}
                        </code>
                      </span>
                      <span aria-hidden="true">→</span>
                      <span>
                        {r.then[0]}{" "}
                        <strong className="text-text-primary font-medium">
                          {r.then[1]}
                        </strong>
                      </span>
                      {r.extra && (
                        <span>
                          • {r.extra[0]}:{" "}
                          <strong className="text-text-primary font-medium">
                            {r.extra[1]}
                          </strong>
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 justify-between md:justify-end shrink-0">
                    <span className="t-meta text-text-muted mr-1">
                      Matched {r.matched} times
                    </span>
                    <button
                      type="button"
                      aria-label={`Edit ${r.name}`}
                      className="min-h-10 min-w-10 inline-flex items-center justify-center rounded-lg text-text-muted pressable"
                      onClick={() => toast(`Editing rule #${r.id}`)}
                    >
                      <Icon name="edit" className="text-[18px]" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${r.name}`}
                      className="min-h-10 min-w-10 inline-flex items-center justify-center rounded-lg text-text-muted hover:text-error pressable"
                      onClick={() => toast(`Rule #${r.id} deleted`)}
                    >
                      <Icon name="delete" className="text-[18px]" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {tab === "feeds" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-surface-container-low/60 flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center gap-2 t-label font-semibold text-text-primary">
                  <Icon name="hub" className="text-[20px]" />
                  Open Banking &amp; Token.io Gateway
                </div>
                <p className="mt-2 t-cap text-text-muted leading-relaxed">
                  Connect European and UK institutions directly through the PSD2
                  Open Banking API for real-time transaction webhooks.
                </p>
                <dl className="mt-4 flex flex-col gap-2 t-cap">
                  <div className="flex items-center justify-between gap-3 text-text-muted">
                    <dt>API Status</dt>
                    <dd className="text-text-primary font-medium text-right">
                      Operational (99.98% uptime)
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 text-text-muted">
                    <dt>Certificate valid until</dt>
                    <dd className="text-text-primary font-medium">
                      Aug 14, 2025
                    </dd>
                  </div>
                </dl>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="btn btn-primary flex-1"
                  onClick={() => toast("Webhook test sent")}
                >
                  Test Webhooks
                </button>
                <button
                  type="button"
                  className={`${smallBtn} flex-1`}
                  onClick={() => toast("Documentation opened")}
                >
                  Docs
                </button>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-surface-container-low/60 flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center gap-2 t-label font-semibold text-text-primary">
                  <Icon name="history" className="text-[20px]" />
                  Rollback &amp; Ingestion History
                </div>
                <p className="mt-2 t-cap text-text-muted leading-relaxed">
                  Imported a duplicate statement or a corrupted batch? Trigger a
                  safe undo checkpoint within 48 hours of import.
                </p>
                <p className="mt-4 p-2.5 rounded-lg bg-white t-cap">
                  <span className="font-medium text-text-primary">
                    Last batch:{" "}
                  </span>
                  <span className="text-text-muted">
                    SVB Direct Feed #2024-11-29T10:44:12Z (14 entries)
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className={`${smallBtn} flex-1 !text-error`}
                  onClick={() => toast("Last import batch undone")}
                >
                  Undo Last Batch
                </button>
                <button
                  type="button"
                  className={`${smallBtn} flex-1`}
                  onClick={() => toast("Downloading ingest logs…")}
                >
                  Logs
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === "rates" && (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <p className="t-cap text-text-muted">
                FX rates sync daily against ECB reference rates and central bank
                indices.
              </p>
              <button
                type="button"
                className={`${smallBtn} self-start`}
                onClick={() => toast("Exchange rates re-fetched")}
              >
                <Icon name="refresh" className="text-[18px]" />
                Re-fetch Rates
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {RATES.map((r) => (
                <div
                  key={r.pair}
                  className="p-3.5 bg-surface-container-low/60 rounded-xl"
                >
                  <div className="flex items-center justify-between">
                    <span className="t-label text-text-primary">{r.pair}</span>
                    <span className="t-meta text-text-muted">Spot</span>
                  </div>
                  <div className="mt-1 t-h2 tabular-nums">{r.rate}</div>
                  <div className="mt-1 t-cap text-text-muted">
                    Updated 4h ago • {r.src}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "audit" && (
          <ul className="flex flex-col gap-2 t-cap">
            {BANK_AUDIT.map((a) => (
              <li
                key={a.text}
                className="p-3 bg-surface-container-low/60 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-1.5"
              >
                <span className="flex items-start gap-3">
                  <Icon
                    name={a.icon}
                    className="text-[18px] text-text-muted shrink-0 mt-0.5"
                  />
                  <span>{a.text}</span>
                </span>
                <span className="text-text-subtle pl-[30px] sm:pl-0 sm:whitespace-nowrap">
                  {a.when}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
