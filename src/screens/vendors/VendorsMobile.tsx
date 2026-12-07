import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "../../components/Icon";
import { Menu } from "../../components/ui/Menu";
import { useToast } from "../../components/Toast";
import {
  AGING_OPTIONS,
  TAB_LABELS,
  TAB_ORDER,
  TERMS,
  type Vendor,
} from "../../data/vendors";
import { usePanelSwap } from "../../hooks/usePanelSwap";
import { animate, buzz, reduceMotion } from "../../lib/motion";
import {
  selectVendor,
  setAging,
  setAllChecked,
  setSearch,
  setTab,
  setTerms,
  toggleChecked,
  useActiveVendor,
  useVendorCounts,
  useVendorStore,
  useVisibleVendors,
} from "../../store/vendorStore";
import { AgingPill, FilterMenu, money } from "./parts";

/** Phone layout: invoice-style list, then a full-screen detail view per vendor. */
export function VendorsMobile({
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
    history.pushState({ v: "vendor" }, "");
    setDetail(true);
  }, []);

  // Parent bumps openKey (after creating a vendor) to jump straight to the detail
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
    if (history.state && history.state.v === "vendor") history.back();
    else close();
  }, [close]);

  useEffect(() => {
    window.addEventListener("popstate", close);
    return () => window.removeEventListener("popstate", close);
  }, [close]);

  return (
    <>
      <div hidden={detail}>
        <VendorList onOpen={open} onNew={onNew} />
      </div>
      {detail && <VendorDetail sectionRef={detailRef} onBack={back} />}
    </>
  );
}

function VendorList({
  onOpen,
  onNew,
}: {
  onOpen: () => void;
  onNew: () => void;
}) {
  const { toast } = useToast();
  const rows = useVisibleVendors();
  const all = useVendorStore((s) => s.vendors);
  const counts = useVendorCounts();
  const tab = useVendorStore((s) => s.tab);
  const search = useVendorStore((s) => s.search);
  const terms = useVendorStore((s) => s.terms);
  const aging = useVendorStore((s) => s.aging);
  const checked = useVendorStore((s) => s.checked);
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

  const payable = all.reduce((s, v) => s + Math.max(0, v.balance), 0);
  const overdueCount = all.filter((v) => v.overdue).length;
  const allOn = rows.length > 0 && rows.every((v) => checked.has(v.id));
  const activeFilters = [terms, aging].filter(Boolean).length;
  const picked = rows.filter((v) => checked.has(v.id)).length;

  return (
    <section
      className="px-4 pt-4"
      style={{ paddingBottom: "calc(2rem + var(--safe-b))" }}
    >
      <div className="w-full min-h-[48px] flex items-center gap-2 px-4 rounded-xl bg-white shadow-sm">
        <span className="t-h2 text-text-primary truncate">Vendors</span>
        <span className="t-meta px-2 py-0.5 rounded-full bg-surface-container">
          {counts.all}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-3">
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="t-meta uppercase tracking-wider text-text-subtle">
            Payable
          </p>
          <p className="t-h2 text-text-primary mt-1">{money(payable)}</p>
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
          New Vendor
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
          aria-label="Payment run"
          onClick={() => toast("Payment run opened")}
        >
          <Icon name="payments" className="text-[20px] text-text-subtle" />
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
                placeholder="Search vendors"
                aria-label="Search vendors"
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
            aria-label="Filter vendors"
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
                  rows.map((v) => v.id),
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
                  label: "Pay selected",
                  icon: "payments",
                  onSelect: () => toast(`Payment batch drafted · ${picked}`),
                },
                {
                  label: "Clear selection",
                  icon: "close",
                  onSelect: () =>
                    setAllChecked(
                      rows.map((v) => v.id),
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
          {rows.map((v) => (
            <li
              key={v.id}
              className={`px-3 py-3 flex items-start gap-3 ${v.active ? "" : "opacity-60"}`}
            >
              <input
                type="checkbox"
                aria-label={`Select ${v.name}`}
                checked={checked.has(v.id)}
                onChange={() => {
                  buzz(5);
                  toggleChecked(v.id);
                }}
                className="mt-1 w-5 h-5 accent-black shrink-0"
              />
              <button
                type="button"
                className="flex-1 min-w-0 text-left pressable"
                onClick={() => {
                  buzz(6);
                  selectVendor(v.id);
                  onOpen();
                }}
              >
                <span className="flex justify-between gap-2 items-start">
                  <span className="min-w-0">
                    <span className="block t-title text-text-primary truncate">
                      {v.name}
                    </span>
                    <span className="block t-cap text-text-muted">
                      {v.id} · {v.category}
                    </span>
                  </span>
                  <span className="block t-title font-semibold text-text-primary shrink-0 tabular-nums">
                    {money(v.balance)}
                  </span>
                </span>
                <span className="flex items-center justify-between gap-2 mt-1.5">
                  <AgingPill v={v} />
                  <span className="t-cap text-text-subtle shrink-0">
                    {v.terms}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        {rows.length === 0 && (
          <p className="p-6 text-center t-cap text-text-muted">
            No vendors match this view.
          </p>
        )}
      </div>
    </section>
  );
}

type DTab = "overview" | "bills" | "payments" | "activity";
const DTABS: { id: DTab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "bills", label: "Bills" },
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

function VendorDetail({
  sectionRef,
  onBack,
}: {
  sectionRef: React.RefObject<HTMLElement>;
  onBack: () => void;
}) {
  const v: Vendor = useActiveVendor();
  const { toast } = useToast();
  const [tab, setTab] = useState<DTab>("overview");
  const panelRef = usePanelSwap<HTMLDivElement>(`${v.id}:${tab}`);
  const tabsRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const act = (a: string) => toast(`${a} · ${v.name}`);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    tabsRef.current
      ?.querySelector<HTMLElement>(".tab.active")
      ?.scrollIntoView({
        inline: "center",
        block: "nearest",
        behavior: reduceMotion() ? "auto" : "smooth",
      });
  }, [tab]);

  return (
    <section ref={sectionRef} aria-label={v.name}>
      <div
        className="sticky z-30 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.04)] flex items-center gap-1 px-2"
        style={{ top: "var(--sticky-top)", minHeight: 56 }}
      >
        <button
          type="button"
          onClick={onBack}
          className="tap flex items-center justify-center rounded-lg pressable"
          aria-label="Back to vendors"
        >
          <Icon name="arrow_back" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="t-title font-semibold text-text-primary leading-tight truncate">
            {v.name}
          </p>
          <p className="t-cap text-text-muted truncate">{v.id}</p>
        </div>
      </div>

      <div
        className="px-4 pt-4 flex flex-col gap-4"
        style={{ paddingBottom: "calc(112px + var(--safe-b))" }}
      >
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <p className="t-meta uppercase text-text-subtle">Total Payable</p>
            <p className="t-h2 text-text-primary mt-1">{money(v.balance)}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <p className="t-meta uppercase text-text-subtle">
              {v.overdue ? "Status" : "Terms"}
            </p>
            <p
              className={`t-h2 mt-1 ${v.overdue ? "text-error" : "text-text-primary"}`}
            >
              {v.overdue ? v.aging.replace(" Overdue", "") : v.terms}
            </p>
            {v.overdue && <p className="t-cap text-text-muted">overdue</p>}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {[
            ["edit", "Edit"],
            ["add_circle", "Bill"],
            ["payments", "Pay"],
            ["mark_email_read", "Statement"],
          ].map(([icon, label]) => (
            <button
              key={label}
              type="button"
              className="act"
              onClick={() =>
                act(
                  label === "Edit" ? "Edit vendor"
                  : label === "Bill" ? "New bill"
                  : label,
                )
              }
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
          aria-label="Vendor sections"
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
              <section className="bg-white rounded-2xl border border-border-hairline shadow-[0_4px_24px_rgba(0,0,0,0.06)] p-4 flex flex-col gap-2 t-cap">
                <p className="t-meta uppercase text-text-subtle">Payout</p>
                <div className="flex justify-between gap-3">
                  <span className="text-text-muted">Method</span>
                  <b>{v.payout}</b>
                </div>
                {v.payoutNote && (
                  <div className="flex justify-between gap-3">
                    <span className="text-text-muted">Account</span>
                    <b>{v.payoutNote}</b>
                  </div>
                )}
                <div className="flex justify-between gap-3">
                  <span className="text-text-muted">Auto-pay</span>
                  <b>{v.autoPay ? "On" : "Off"}</b>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-text-muted">Tax ID</span>
                  <b>
                    {v.taxId ?? <span className="text-error">Missing</span>}
                  </b>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-text-muted">Spend this year</span>
                  <b className="tabular-nums">{money(v.ytdSpend)}</b>
                </div>
              </section>

              <section className="bg-white rounded-2xl border border-border-hairline shadow-[0_4px_24px_rgba(0,0,0,0.06)] p-4 flex flex-col gap-1">
                <p className="t-meta uppercase text-text-subtle">Contact</p>
                <p className="t-title font-semibold text-text-primary mt-1">
                  {v.contact || "—"}
                </p>
                <p className="t-cap text-text-muted">
                  {v.title || "Primary contact"}
                </p>
                <a
                  href={`mailto:${v.email}`}
                  className="t-cap text-text-primary mt-1 min-h-8 inline-flex items-center break-all"
                >
                  {v.email}
                </a>
                {v.phone && (
                  <a
                    href={`tel:${v.phone.replace(/[^\d+]/g, "")}`}
                    className="t-cap text-text-primary min-h-8 inline-flex items-center"
                  >
                    {v.phone}
                  </a>
                )}
                {v.address && (
                  <p className="t-cap text-text-muted">{v.address}</p>
                )}
              </section>

              <div className="bg-white rounded-2xl border border-border-hairline shadow-[0_4px_24px_rgba(0,0,0,0.06)] p-4 flex items-center justify-between t-cap">
                <span className="text-text-muted">Category</span>
                <b>{v.category}</b>
              </div>
            </div>
          )}

          {tab === "bills" &&
            (v.bills?.length ?
              <ul className="bg-white rounded-2xl border border-border-hairline shadow-[0_4px_24px_rgba(0,0,0,0.06)] divide-y divide-surface-container-low overflow-hidden">
                {v.bills.map((b) => (
                  <li key={b.number} className="p-4 flex justify-between gap-3">
                    <div className="min-w-0">
                      <p className="t-label text-text-primary">{b.number}</p>
                      <p className="t-cap text-text-muted">{b.due}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="t-label tabular-nums">{money(b.amount)}</p>
                      <p className="t-meta text-text-subtle">{b.title}</p>
                    </div>
                  </li>
                ))}
              </ul>
            : <Empty
                icon="receipt_long"
                title="No open bills"
                text="Bills entered for this vendor will appear here."
              />)}
          {tab === "payments" && (
            <Empty
              icon="payments"
              title="No payments yet"
              text="Payments made to this vendor will appear here."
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
          onClick={() => act(v.overdue ? "Payment scheduled" : "New bill")}
        >
          <Icon
            name={v.overdue ? "payments" : "add_circle"}
            className="text-[20px]"
          />
          {v.overdue ? "Pay Overdue" : "New Bill"}
        </button>
        <button
          type="button"
          className="btn btn-ghost flex-1 !shadow-none border border-border-hairline"
          onClick={() => act(v.overdue ? "New bill" : "Record payment")}
        >
          <Icon
            name={v.overdue ? "add_circle" : "payments"}
            className="text-[20px]"
          />
          {v.overdue ? "New Bill" : "Record Payment"}
        </button>
      </div>
    </section>
  );
}
