import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "../../components/Icon";
import { Menu } from "../../components/ui/Menu";
import { useToast } from "../../components/Toast";
import {
  TAB_LABELS,
  TAB_ORDER,
  TERMS,
  AGING_OPTIONS,
  creditAvailable,
  creditUsed,
  type Customer,
} from "../../data/customers";
import { usePanelSwap } from "../../hooks/usePanelSwap";
import { animate, buzz, reduceMotion } from "../../lib/motion";
import {
  selectCustomer,
  setAging,
  setAllChecked,
  setSearch,
  setTab,
  setTerms,
  toggleChecked,
  useActiveCustomer,
  useCustomerCounts,
  useCustomerStore,
  useVisibleCustomers,
} from "../../store/customerStore";
import { AgingPill, FilterMenu, money } from "./parts";

/** Phone layout: invoice-style list, then a full-screen detail view per customer. */
export function CustomersMobile({
  onNew,
  openKey = 0,
}: {
  onNew: () => void;
  openKey?: number;
}) {
  const [detail, setDetail] = useState(false);
  const detailRef = useRef<HTMLElement>(null);
  const listY = useRef(0);
  const busy = useRef(false);

  const open = useCallback(() => {
    if (busy.current) return;
    listY.current = window.scrollY;
    history.pushState({ v: "customer" }, "");
    setDetail(true);
  }, []);

  // Parent bumps openKey (e.g. after creating a customer) to jump straight to the detail
  useEffect(() => {
    if (openKey > 0) open();
  }, [openKey, open]);

  // Slide the detail in once mounted; restore list scroll after it closes
  useEffect(() => {
    if (detail) {
      window.scrollTo(0, 0);
      if (!reduceMotion() && detailRef.current)
        animate(
          detailRef.current,
          [{ transform: "translateX(100%)" }, { transform: "none" }],
          { duration: 380 },
        );
    } else {
      window.scrollTo(0, listY.current);
    }
  }, [detail]);

  const close = useCallback(() => {
    const el = detailRef.current;
    if (!el || busy.current) return setDetail(false);
    busy.current = true;
    const done = () => {
      busy.current = false;
      setDetail(false);
    };
    if (reduceMotion()) return done();
    animate(el, [{ transform: "none" }, { transform: "translateX(100%)" }], {
      duration: 300,
    })
      .finished.catch(() => undefined)
      .then(done);
  }, []);
  const back = useCallback(() => {
    if (history.state && history.state.v === "customer") history.back();
    else close();
  }, [close]);

  useEffect(() => {
    window.addEventListener("popstate", close);
    return () => window.removeEventListener("popstate", close);
  }, [close]);

  return (
    <>
      <div hidden={detail}>
        <CustomerList onOpen={open} onNew={onNew} />
      </div>
      {detail && <CustomerDetail sectionRef={detailRef} onBack={back} />}
    </>
  );
}

function CustomerList({
  onOpen,
  onNew,
}: {
  onOpen: () => void;
  onNew: () => void;
}) {
  const { toast } = useToast();
  const rows = useVisibleCustomers();
  const all = useCustomerStore((s) => s.customers);
  const counts = useCustomerCounts();
  const tab = useCustomerStore((s) => s.tab);
  const search = useCustomerStore((s) => s.search);
  const terms = useCustomerStore((s) => s.terms);
  const aging = useCustomerStore((s) => s.aging);
  const checked = useCustomerStore((s) => s.checked);
  const [filters, setFilters] = useState(false);

  const pillsRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    pillsRef.current
      ?.querySelector<HTMLElement>(".pill.active")
      ?.scrollIntoView({
        inline: "center",
        block: "nearest",
        behavior: reduceMotion() ? "auto" : "smooth",
      });
  }, [tab]);

  const outstanding = all.reduce((s, c) => s + Math.max(0, c.balance), 0);
  const overdueCount = all.filter((c) => c.overdue).length;
  const allOn = rows.length > 0 && rows.every((c) => checked.has(c.id));
  const activeFilters = [terms, aging].filter(Boolean).length;
  const picked = rows.filter((c) => checked.has(c.id)).length;

  return (
    <section
      className="px-4 pt-4"
      style={{ paddingBottom: "calc(2rem + var(--safe-b))" }}
    >
      <div className="w-full min-h-[48px] flex items-center gap-2 px-4 rounded-xl bg-white shadow-sm">
        <span className="t-h2 text-text-primary truncate">Customers</span>
        <span className="t-meta px-2 py-0.5 rounded-full bg-surface-container">
          {counts.all}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-3">
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="t-meta uppercase tracking-wider text-text-subtle">
            Outstanding
          </p>
          <p className="t-h2 text-text-primary mt-1">{money(outstanding)}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="t-meta uppercase tracking-wider text-text-subtle">
            Overdue
          </p>
          <p className="t-h2 text-error mt-1">{overdueCount}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 mt-3">
        <button
          type="button"
          className="btn btn-primary flex-1"
          onClick={onNew}
        >
          <Icon name="add" className="text-[20px]" />
          New Customer
        </button>
        <button
          type="button"
          className="btn btn-ghost w-12 !px-0"
          aria-label="Import or export"
          onClick={() => toast("Import / export opened")}
        >
          <Icon name="swap_vert" className="text-[20px] text-text-subtle" />
        </button>
        <button
          type="button"
          className="btn btn-ghost w-12 !px-0"
          aria-label="Statement run"
          onClick={() => toast("Statement run opened")}
        >
          <Icon
            name="calendar_month"
            className="text-[20px] text-text-subtle"
          />
        </button>
      </div>

      <div className="mt-4 bg-white rounded-2xl border border-border-hairline shadow-[0_4px_24px_rgba(0,0,0,0.06)] overflow-hidden">
        <div className="p-3 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Icon
                name="search"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[20px] text-text-subtle pointer-events-none"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                type="search"
                inputMode="search"
                enterKeyHint="search"
                placeholder="Search customers"
                aria-label="Search customers"
                className="w-full min-h-[48px] bg-surface-container-low rounded-lg pl-10 pr-3 field text-text-primary placeholder:text-text-subtle outline-none focus:bg-white focus:ring-2 focus:ring-focus-ring/30"
              />
            </div>
            <button
              type="button"
              aria-label="More filters"
              aria-expanded={filters}
              onClick={() => setFilters((v) => !v)}
              className={`tap flex items-center justify-center rounded-lg pressable ${filters || activeFilters > 0 ? "bg-inverse-surface text-white" : "bg-surface-container-low text-text-muted"}`}
            >
              <Icon name="filter_list" className="text-[20px]" />
            </button>
          </div>

          {filters && (
            <div className="pop grid grid-cols-2 gap-2">
              <FilterMenu
                label="Payment terms"
                all="All terms"
                options={TERMS}
                value={terms}
                onChange={setTerms}
              />
              <FilterMenu
                label="Aging"
                all="All statuses"
                options={AGING_OPTIONS}
                value={aging}
                onChange={setAging}
              />
            </div>
          )}

          <div
            ref={pillsRef}
            className="scroll-x flex items-center gap-2 -mx-3 px-3"
            role="tablist"
            aria-label="Filter customers"
          >
            {TAB_ORDER.map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                className={`pill ${tab === t ? "active" : ""}`}
                onClick={() => {
                  buzz(5);
                  setTab(t);
                }}
              >
                {TAB_LABELS[t]} {counts[t]}
              </button>
            ))}
          </div>
        </div>

        <div className="px-2 bg-surface-container-low/60 flex items-center justify-between">
          <label className="flex items-center gap-1 min-h-[48px] px-2 cursor-pointer">
            <input
              type="checkbox"
              className="w-5 h-5 accent-black"
              checked={allOn}
              onChange={(e) => {
                buzz(8);
                setAllChecked(
                  rows.map((c) => c.id),
                  e.target.checked,
                );
              }}
            />
            <span className="t-meta uppercase tracking-wider text-text-muted pl-2">
              {picked > 0 ? `${picked} selected` : "Select all"}
            </span>
          </label>
          {picked > 0 ?
            <Menu
              label="Bulk actions"
              triggerClassName="min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg text-text-muted"
              trigger={<Icon name="more_horiz" className="text-[20px]" />}
              items={[
                {
                  label: "Send statements",
                  icon: "send",
                  onSelect: () => toast(`Statements queued · ${picked}`),
                },
                {
                  label: "Clear selection",
                  icon: "close",
                  onSelect: () =>
                    setAllChecked(
                      rows.map((c) => c.id),
                      false,
                    ),
                },
              ]}
            />
          : <span className="t-cap text-text-muted pr-2">
              Showing {rows.length} of {counts.all}
            </span>
          }
        </div>

        <ul className="divide-y divide-surface-container-low">
          {rows.map((c) => (
            <li key={c.id} className="px-3 py-3 flex items-start gap-3">
              <input
                type="checkbox"
                aria-label={`Select ${c.name}`}
                checked={checked.has(c.id)}
                onChange={() => {
                  buzz(5);
                  toggleChecked(c.id);
                }}
                className="mt-1 w-5 h-5 accent-black shrink-0"
              />
              <button
                type="button"
                className="flex-1 min-w-0 text-left pressable"
                onClick={() => {
                  buzz(6);
                  selectCustomer(c.id);
                  onOpen();
                }}
              >
                <span className="flex justify-between gap-2 items-start">
                  <span className="min-w-0">
                    <span className="block t-title text-text-primary truncate">
                      {c.name}
                    </span>
                    <span className="block t-cap text-text-muted">
                      {c.id} · {c.sector}
                    </span>
                  </span>
                  <span className="block t-title font-semibold text-text-primary shrink-0 tabular-nums">
                    {money(c.balance)}
                  </span>
                </span>
                <span className="flex items-center justify-between gap-2 mt-1.5">
                  <AgingPill c={c} />
                  <span className="t-cap text-text-subtle shrink-0">
                    {c.terms}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        {rows.length === 0 && (
          <p className="p-6 text-center t-cap text-text-muted">
            No customers match this view.
          </p>
        )}
      </div>
    </section>
  );
}

type DTab = "overview" | "invoices" | "payments" | "activity";
const DTABS: { id: DTab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "invoices", label: "Invoices" },
  { id: "payments", label: "Payments" },
  { id: "activity", label: "Activity" },
];

function Empty({
  icon,
  title,
  text,
}: {
  icon: string;
  title: string;
  text: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-border-hairline shadow-[0_4px_24px_rgba(0,0,0,0.06)] p-6 text-center flex flex-col items-center">
      <Icon name={icon} className="text-text-subtle text-[40px]" />
      <p className="t-title text-text-primary mt-3 font-semibold">{title}</p>
      <p className="t-cap text-text-muted mt-1">{text}</p>
    </div>
  );
}

function CustomerDetail({
  sectionRef,
  onBack,
}: {
  sectionRef: React.RefObject<HTMLElement>;
  onBack: () => void;
}) {
  const c: Customer = useActiveCustomer();
  const { toast } = useToast();
  const [tab, setTab] = useState<DTab>("overview");
  const panelRef = usePanelSwap<HTMLDivElement>(`${c.id}:${tab}`);
  const tabsRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const used = creditUsed(c);
  const act = (a: string) => toast(`${a} · ${c.name}`);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    tabsRef.current?.querySelector<HTMLElement>(".tab.active")?.scrollIntoView({
      inline: "center",
      block: "nearest",
      behavior: reduceMotion() ? "auto" : "smooth",
    });
  }, [tab]);

  return (
    <section ref={sectionRef} aria-label={c.name}>
      <div
        className="sticky z-30 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.04)] flex items-center gap-1 px-2"
        style={{
          top: "var(--sticky-top)",
          minHeight: 56,
        }}
      >
        <button
          type="button"
          onClick={onBack}
          className="tap flex items-center justify-center rounded-lg pressable"
          aria-label="Back to customers"
        >
          <Icon name="arrow_back" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="t-title font-semibold text-text-primary leading-tight truncate">
            {c.name}
          </p>
          <p className="t-cap text-text-muted truncate">{c.id}</p>
        </div>
      </div>

      <div
        className="px-4 pt-4 flex flex-col gap-4"
        style={{ paddingBottom: "calc(112px + var(--safe-b))" }}
      >
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <p className="t-meta uppercase text-text-subtle">Balance Due</p>
            <p className="t-h2 text-text-primary mt-1">{money(c.balance)}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <p className="t-meta uppercase text-text-subtle">
              {c.overdue ? "Status" : "Terms"}
            </p>
            <p
              className={`t-h2 mt-1 ${c.overdue ? "text-error" : "text-text-primary"}`}
            >
              {c.overdue ? c.aging.replace(" Overdue", "") : c.terms}
            </p>
            {c.overdue && <p className="t-cap text-text-muted">overdue</p>}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {[
            ["edit", "Edit"],
            ["add_circle", "Invoice"],
            ["credit_score", "Payment"],
            ["mark_email_read", "Statement"],
          ].map(([icon, label]) => (
            <button
              key={label}
              type="button"
              className="act"
              onClick={() => act(label === "Edit" ? "Edit customer" : label)}
            >
              <Icon name={icon} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div
          ref={tabsRef}
          className="scroll-x flex gap-2 -mx-4 px-4"
          role="tablist"
          aria-label="Customer sections"
        >
          {DTABS.map((x) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              aria-selected={tab === x.id}
              className={`tab ${tab === x.id ? "active" : ""}`}
              onClick={() => {
                if (tab !== x.id) {
                  buzz(5);
                  setTab(x.id);
                }
              }}
            >
              {x.label}
            </button>
          ))}
        </div>

        <div ref={panelRef} className="tabpanel">
          {tab === "overview" && (
            <div className="flex flex-col gap-3">
              <section className="bg-white rounded-2xl border border-border-hairline shadow-[0_4px_24px_rgba(0,0,0,0.06)] p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between t-meta uppercase text-text-subtle">
                  <span>Credit line</span>
                  <span>
                    {c.limit > 0 ? `${used}% used` : "Not configured"}
                  </span>
                </div>
                {c.limit > 0 && (
                  <>
                    <div className="h-1.5 bg-surface-container rounded-full overflow-hidden">
                      <div
                        className="h-full bg-text-primary rounded-full"
                        style={{ width: `${used}%` }}
                      />
                    </div>
                    <div className="flex justify-between t-cap text-text-muted">
                      <span>Available</span>
                      <span className="text-text-primary font-medium tabular-nums">
                        {money(creditAvailable(c))} of {money(c.limit)}
                      </span>
                    </div>
                  </>
                )}
                {c.unbilled != null && (
                  <div className="flex justify-between p-3 rounded-lg bg-surface-container-low t-cap">
                    <span>Unbilled work / timesheets</span>
                    <b className="tabular-nums">{money(c.unbilled)}</b>
                  </div>
                )}
              </section>

              <section className="bg-white rounded-2xl border border-border-hairline shadow-[0_4px_24px_rgba(0,0,0,0.06)] p-4 flex flex-col gap-1">
                <p className="t-meta uppercase text-text-subtle">
                  Billing contact
                </p>
                <p className="t-title font-semibold text-text-primary mt-1">
                  {c.contact || "—"}
                </p>
                <p className="t-cap text-text-muted">
                  {c.title || "Primary contact"}
                </p>
                <a
                  href={`mailto:${c.email}`}
                  className="t-cap text-text-primary mt-1 min-h-8 inline-flex items-center break-all"
                >
                  {c.email}
                </a>
                {c.phone && (
                  <a
                    href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}
                    className="t-cap text-text-primary min-h-8 inline-flex items-center"
                  >
                    {c.phone}
                  </a>
                )}
                {c.address && (
                  <p className="t-cap text-text-muted">{c.address}</p>
                )}
              </section>

              <div className="bg-white rounded-2xl border border-border-hairline shadow-[0_4px_24px_rgba(0,0,0,0.06)] p-4 flex items-center justify-between t-cap">
                <span className="text-text-muted">Client portal</span>
                <b>{c.portalActive ? "Enabled · SSO" : c.portal}</b>
              </div>
            </div>
          )}

          {tab === "invoices" &&
            (c.invoices?.length ?
              <ul className="bg-white rounded-2xl border border-border-hairline shadow-[0_4px_24px_rgba(0,0,0,0.06)] divide-y divide-surface-container-low overflow-hidden">
                {c.invoices.map((i) => (
                  <li key={i.number} className="p-4 flex justify-between gap-3">
                    <div className="min-w-0">
                      <p className="t-label text-text-primary">{i.number}</p>
                      <p className="t-cap text-text-muted">{i.due}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="t-label tabular-nums">{money(i.amount)}</p>
                      <p className="t-meta text-text-subtle">{i.title}</p>
                    </div>
                  </li>
                ))}
              </ul>
            : <Empty
                icon="receipt_long"
                title="No invoices yet"
                text="Invoices you create for this customer will appear here."
              />)}
          {tab === "payments" && (
            <Empty
              icon="payments"
              title="No payments recorded"
              text="Payments and credits for this customer will appear here."
            />
          )}
          {tab === "activity" && (
            <Empty
              icon="history"
              title="No activity yet"
              text="Notes and account activity will appear here."
            />
          )}
        </div>
      </div>

      <div
        className="detail-bar visible fixed bottom-0 inset-x-0 z-30 bg-white shadow-[0_-1px_0_#E5E5E8] px-4 pt-3 flex gap-2"
        style={{ paddingBottom: "calc(.75rem + var(--safe-b))" }}
      >
        <button
          type="button"
          className="btn btn-primary flex-1"
          onClick={() =>
            act(c.overdue ? "Payment reminder sent" : "New invoice")
          }
        >
          <Icon
            name={c.overdue ? "notifications_active" : "add_circle"}
            className="text-[20px]"
          />
          {c.overdue ? "Send Reminder" : "New Invoice"}
        </button>
        <button
          type="button"
          className="btn btn-ghost flex-1 !shadow-none border border-border-hairline"
          onClick={() => act("Record payment")}
        >
          <Icon name="payments" className="text-[20px]" />
          Record Payment
        </button>
      </div>
    </section>
  );
}
