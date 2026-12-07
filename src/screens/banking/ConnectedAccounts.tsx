import { useMemo, useRef, useState } from "react";
import { Icon } from "../../components/Icon";
import { Menu } from "../../components/ui/Menu";
import { useToast } from "../../components/Toast";
import { ACCOUNTS, type BankAccount } from "../../data/banking";

const iconBtn =
  "min-h-11 min-w-11 lg:min-h-9 lg:min-w-9 inline-flex items-center justify-center rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-hover transition-colors";

const noteTone = {
  ok: "text-text-primary font-medium",
  error: "text-error font-medium",
  muted: "text-text-muted",
} as const;

function AccountCard({ a }: { a: BankAccount }) {
  const { toast } = useToast();
  const bad = a.statusTone === "error";
  return (
    <article
      className={`rounded-xl p-4 flex flex-col justify-between gap-4 ${bad ? "bg-error-container/20" : "bg-surface-container-low/50"}`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${bad ? "bg-error-container text-on-error-container" : "bg-white text-text-primary"}`}
            >
              <Icon name={a.icon} className="text-[20px]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="t-label text-text-primary">{a.name}</h3>
                {a.tag && (
                  <span className="px-1.5 py-0.5 rounded bg-surface-container t-meta text-text-muted">
                    {a.tag}
                  </span>
                )}
              </div>
              <div className="mt-1">
                {bad ?
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded-full bg-error-container text-on-error-container t-meta font-semibold">
                      {a.status}
                    </span>
                    <span className="t-cap text-error font-medium">
                      {a.subStatus}
                    </span>
                  </div>
                : <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-surface-container t-meta text-text-primary">
                    {a.statusTone === "ok" && (
                      <span className="w-1.5 h-1.5 rounded-full bg-text-primary" />
                    )}
                    {a.status}
                  </span>
                }
              </div>
            </div>
          </div>
          <Menu
            label={`Actions for ${a.name}`}
            triggerClassName={`${iconBtn} -mt-2 -mr-2`}
            trigger={<Icon name="more_vert" className="text-[18px]" />}
            items={a.menu.map((m) => ({
              ...m,
              onSelect: () => toast(`${m.label} · ${a.name.split(" — ")[0]}`),
            }))}
          />
        </div>

        <p className="mt-3 t-cap text-text-muted flex flex-wrap gap-x-2 gap-y-0.5">
          {a.meta.map((m, i) => (
            <span key={m} className="inline-flex gap-2">
              {i > 0 && <span aria-hidden="true">•</span>}
              {m}
            </span>
          ))}
        </p>

        <div className="grid grid-cols-2 gap-3 mt-4 p-3 rounded-lg bg-white">
          {a.balances.map((b) => (
            <div key={b.label} className="flex flex-col min-w-0">
              <span className="t-meta uppercase text-text-muted">
                {b.label}
              </span>
              <span className="t-label font-semibold mt-0.5 tabular-nums">
                {b.value}
              </span>
              <span className={`t-meta ${noteTone[b.tone ?? "muted"]}`}>
                {b.note}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          className={`btn flex-1 ${a.primary.solid ? "btn-primary" : "btn-ghost"}`}
          onClick={() =>
            toast(`${a.primary.label} · ${a.name.split(" — ")[0]}`)
          }
        >
          {a.primary.icon && (
            <Icon name={a.primary.icon} className="text-[18px]" />
          )}
          {a.primary.label}
        </button>
        <button
          type="button"
          className="btn btn-ghost flex-1"
          onClick={() =>
            toast(`${a.secondary.label} · ${a.name.split(" — ")[0]}`)
          }
        >
          {a.secondary.icon && (
            <Icon name={a.secondary.icon} className="text-[18px]" />
          )}
          {a.secondary.label}
        </button>
      </div>
    </article>
  );
}

const noteCls = {
  ok: "text-text-primary",
  error: "text-error",
  muted: "text-text-muted",
} as const;
const noteDot = {
  ok: "bg-emerald-500",
  error: "bg-error",
  muted: "bg-text-subtle",
} as const;

/** Phone card: one balance, one status line, one action. Everything else lives in the menu. */
function MobileAccountCard({ a }: { a: BankAccount }) {
  const { toast } = useToast();
  const bad = a.statusTone === "error";
  const b = a.balances[0];
  const mask = a.tag?.startsWith("••") ? ` ${a.tag}` : "";
  return (
    <article className="snap-start shrink-0 w-[86%] bg-white rounded-xl shadow-sm p-4 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${bad ? "bg-error-container text-on-error-container" : "bg-surface-container-low text-text-primary"}`}
          >
            <Icon name={a.icon} className="text-[20px]" />
          </div>
          <div className="min-w-0">
            <p className="t-label text-text-primary truncate">{a.short}</p>
            <p className="t-cap text-text-muted truncate">
              {a.kind}
              {mask}
            </p>
          </div>
        </div>
        <Menu
          label={`Actions for ${a.short}`}
          triggerClassName={`${iconBtn} -mt-2 -mr-2`}
          trigger={<Icon name="more_vert" className="text-[18px]" />}
          items={[
            {
              label: "Refresh",
              icon: "refresh",
              onSelect: () => toast(`${a.short} refreshed`),
            },
            ...a.menu.map((m) => ({
              ...m,
              onSelect: () => toast(`${m.label} · ${a.short}`),
            })),
          ]}
        />
      </div>
      <div>
        <p className="t-meta uppercase tracking-wider text-text-subtle">
          {b.label}
        </p>
        <p className="t-h2 text-text-primary tabular-nums mt-0.5">{b.value}</p>
        <p
          className={`mt-1 inline-flex items-center gap-1.5 t-cap ${noteCls[a.note.tone]}`}
        >
          <i className={`w-1.5 h-1.5 rounded-full ${noteDot[a.note.tone]}`} />
          {a.note.text}
        </p>
      </div>
      <button
        type="button"
        className={`btn w-full ${a.primary.solid ? "btn-primary" : "btn-ghost"}`}
        onClick={() => toast(`${a.primary.label} · ${a.short}`)}
      >
        {a.primary.icon && (
          <Icon name={a.primary.icon} className="text-[18px]" />
        )}
        {a.primary.label}
      </button>
    </article>
  );
}

function AccountCarousel() {
  const ref = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const step = () => {
    const first = ref.current?.firstElementChild as HTMLElement | null;
    return first ? first.offsetWidth + 12 : 1;
  };
  return (
    <section className="lg:hidden" aria-label="Accounts">
      <div className="flex items-center justify-between px-1 mb-2">
        <h2 className="t-label text-text-primary">Accounts</h2>
        <span className="t-meta px-2 py-0.5 rounded-full bg-surface-container text-text-muted">
          {ACCOUNTS.length}
        </span>
      </div>
      <div
        ref={ref}
        onScroll={() =>
          setIdx(
            Math.min(
              ACCOUNTS.length - 1,
              Math.round((ref.current?.scrollLeft ?? 0) / step()),
            ),
          )
        }
        className="flex gap-3 overflow-x-auto snap-x snap-mandatory -mx-4 px-4 scroll-px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {ACCOUNTS.map((a) => (
          <MobileAccountCard key={a.id} a={a} />
        ))}
      </div>
      <div
        className="flex justify-center gap-1.5 mt-3"
        role="tablist"
        aria-label="Choose account"
      >
        {ACCOUNTS.map((a, i) => (
          <button
            key={a.id}
            type="button"
            role="tab"
            aria-selected={i === idx}
            aria-label={a.short}
            onClick={() =>
              ref.current?.scrollTo({ left: i * step(), behavior: "smooth" })
            }
            className="p-1.5"
          >
            <span
              className={`block h-1.5 rounded-full transition-all ${i === idx ? "w-5 bg-text-primary" : "w-1.5 bg-border-hairline"}`}
            />
          </button>
        ))}
      </div>
    </section>
  );
}

export function ConnectedAccounts() {
  const { toast } = useToast();
  const [q, setQ] = useState("");
  const rows = useMemo(() => {
    const n = q.trim().toLowerCase();
    return n ?
        ACCOUNTS.filter((a) =>
          `${a.name} ${a.tag ?? ""}`.toLowerCase().includes(n),
        )
      : ACCOUNTS;
  }, [q]);

  return (
    <>
      <AccountCarousel />
      <section
        id="bank-accounts"
        className="hidden lg:block bg-white rounded-xl shadow-sm overflow-hidden scroll-mt-20"
        aria-label="Connected ledgers and accounts"
      >
        <div className="px-4 py-3.5 bg-surface-container-low/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="t-label text-text-primary">
              Connected Ledgers &amp; Accounts
            </h2>
            <span className="t-meta px-2 py-0.5 rounded-full bg-surface-container text-text-muted">
              {ACCOUNTS.length} Total
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:flex-none">
              <Icon
                name="filter_list"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-text-subtle pointer-events-none"
              />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                type="search"
                placeholder="Filter accounts"
                aria-label="Filter accounts"
                className="w-full sm:w-52 min-h-11 lg:min-h-9 bg-white rounded-lg pl-9 pr-3 field placeholder:text-text-subtle outline-none focus:ring-2 focus:ring-focus-ring/30"
              />
            </div>
            <button
              type="button"
              className="btn btn-ghost whitespace-nowrap"
              onClick={() => toast("All feeds refreshed")}
            >
              <Icon name="sync" className="text-[18px]" />
              <span className="max-sm:hidden">Refresh All</span>
            </button>
          </div>
        </div>

        <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
          {rows.map((a) => (
            <AccountCard key={a.id} a={a} />
          ))}
          {rows.length === 0 && (
            <p className="lg:col-span-2 p-6 text-center t-cap text-text-muted">
              No accounts match.
            </p>
          )}
        </div>
      </section>
    </>
  );
}
