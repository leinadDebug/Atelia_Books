import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "../../components/Icon";
import { Menu } from "../../components/ui/Menu";
import { useToast } from "../../components/Toast";
import {
  CATEGORY_NAMES,
  PAID_NAMES,
  TAB_LABELS,
  TAB_ORDER,
  type Expense,
  type Mode,
} from "../../data/expenses";
import { animate, buzz, reduceMotion } from "../../lib/motion";
import {
  selectExpense,
  setAllChecked,
  setCategory,
  setPaid,
  setSearch,
  setStatus,
  setTab,
  toggleChecked,
  useActiveExpense,
  useExpenseCounts,
  useExpenseStore,
  useVisibleExpenses,
} from "../../store/expenseStore";
import { FilterMenu, StatusPill, money } from "./parts";

/** Phone layout: invoice-style list, then a full-screen detail view per expense. */
export function ExpensesMobile({
  onNew,
  openKey = 0,
}: {
  onNew: (mode?: Mode) => void;
  openKey?: number;
}) {
  const [detail, setDetail] = useState(false);
  const detailRef = useRef<HTMLElement>(null);
  const listY = useRef(0);
  const busy = useRef(false);

  const open = useCallback(() => {
    if (busy.current) return;
    listY.current = window.scrollY;
    history.pushState({ v: "expense" }, "");
    setDetail(true);
  }, []);

  // Parent bumps openKey (after recording an expense) to jump straight to the detail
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
    if (history.state && history.state.v === "expense") history.back();
    else close();
  }, [close]);

  useEffect(() => {
    window.addEventListener("popstate", close);
    return () => window.removeEventListener("popstate", close);
  }, [close]);

  return (
    <>
      <div hidden={detail}>
        <ExpenseList onOpen={open} onNew={onNew} />
      </div>
      {detail && <ExpenseDetail sectionRef={detailRef} onBack={back} />}
    </>
  );
}

function ExpenseList({
  onOpen,
  onNew,
}: {
  onOpen: () => void;
  onNew: (mode?: Mode) => void;
}) {
  const { toast } = useToast();
  const rows = useVisibleExpenses();
  const all = useExpenseStore((s) => s.expenses);
  const counts = useExpenseCounts();
  const tab = useExpenseStore((s) => s.tab);
  const search = useExpenseStore((s) => s.search);
  const category = useExpenseStore((s) => s.category);
  const paid = useExpenseStore((s) => s.paid);
  const checked = useExpenseStore((s) => s.checked);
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

  const spend = all.reduce((s, e) => s + e.amount, 0);
  const allOn = rows.length > 0 && rows.every((e) => checked.has(e.id));
  const activeFilters = [category, paid].filter(Boolean).length;
  const picked = rows.filter((e) => checked.has(e.id)).length;

  return (
    <section
      className="px-4 pt-4"
      style={{ paddingBottom: "calc(2rem + var(--safe-b))" }}
    >
      <div className="w-full min-h-[48px] flex items-center gap-2 px-4 rounded-xl bg-white shadow-sm">
        <span className="t-h2 text-text-primary truncate">Expenses</span>
        <span className="t-meta px-2 py-0.5 rounded-full bg-surface-container">
          {counts.all}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-3">
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="t-meta uppercase tracking-wider text-text-subtle">
            Total spend
          </p>
          <p className="t-h2 text-text-primary mt-1">{money(spend)}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="t-meta uppercase tracking-wider text-text-subtle">
            Awaiting approval
          </p>
          <p className="t-h2 text-text-primary mt-1">{counts.pending}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 mt-3">
        <button
          type="button"
          className="btn btn-primary flex-1"
          onClick={() => onNew()}
        >
          <Icon name="add" className="text-[20px]" />
          Record Expense
        </button>
        <button
          type="button"
          className="btn btn-ghost w-12 !px-0"
          aria-label="Record mileage"
          onClick={() => onNew("mileage")}
        >
          <Icon
            name="directions_car"
            className="text-[20px] text-text-subtle"
          />
        </button>
        <button
          type="button"
          className="btn btn-ghost w-12 !px-0"
          aria-label="Import or export"
          onClick={() => toast("Import / export opened")}
        >
          <Icon name="swap_vert" className="text-[20px] text-text-subtle" />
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
                placeholder="Search expenses"
                aria-label="Search expenses"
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
                label="Expense account"
                all="All accounts"
                options={CATEGORY_NAMES}
                value={category}
                onChange={setCategory}
              />
              <FilterMenu
                label="Paid through"
                all="All sources"
                options={PAID_NAMES}
                value={paid}
                onChange={setPaid}
              />
            </div>
          )}

          <div
            ref={pillsRef}
            className="scroll-x flex items-center gap-2 -mx-3 px-3"
            role="tablist"
            aria-label="Filter expenses"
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
                  rows.map((x) => x.id),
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
                  label: "Post selected",
                  icon: "check_circle",
                  onSelect: () => {
                    setStatus([...checked], "posted");
                    setAllChecked(
                      rows.map((x) => x.id),
                      false,
                    );
                    toast(`Posted · ${picked}`);
                  },
                },
                {
                  label: "Clear selection",
                  icon: "close",
                  onSelect: () =>
                    setAllChecked(
                      rows.map((x) => x.id),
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
          {rows.map((e) => (
            <li key={e.id} className="px-3 py-3 flex items-start gap-3">
              <input
                type="checkbox"
                aria-label={`Select ${e.id}`}
                checked={checked.has(e.id)}
                onChange={() => {
                  buzz(5);
                  toggleChecked(e.id);
                }}
                className="mt-1 w-5 h-5 accent-black shrink-0"
              />
              <button
                type="button"
                className="flex-1 min-w-0 text-left pressable"
                onClick={() => {
                  buzz(6);
                  selectExpense(e.id);
                  onOpen();
                }}
              >
                <span className="flex justify-between gap-2 items-start">
                  <span className="min-w-0">
                    <span className="block t-title text-text-primary truncate">
                      {e.vendor}
                    </span>
                    <span className="block t-cap text-text-muted truncate">
                      {e.id} · {e.category.split(" — ")[1] ?? e.category}
                    </span>
                  </span>
                  <span className="block t-title font-semibold text-text-primary shrink-0 tabular-nums">
                    {money(e.amount)}
                  </span>
                </span>
                <span className="flex items-center justify-between gap-2 mt-1.5">
                  <StatusPill e={e} />
                  <span className="t-cap text-text-subtle shrink-0">
                    {e.date}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        {rows.length === 0 && (
          <p className="p-6 text-center t-cap text-text-muted">
            No expenses match this view.
          </p>
        )}
      </div>
    </section>
  );
}

function Line({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-text-muted shrink-0">{label}</span>
      <b className="text-right min-w-0 break-words">{value}</b>
    </div>
  );
}

const cardCls =
  "bg-white rounded-2xl border border-border-hairline shadow-[0_4px_24px_rgba(0,0,0,0.06)]";

function ExpenseDetail({
  sectionRef,
  onBack,
}: {
  sectionRef: React.RefObject<HTMLElement>;
  onBack: () => void;
}) {
  const e: Expense = useActiveExpense();
  const { toast } = useToast();
  const act = (a: string) => toast(`${a} · ${e.id}`);
  const post = () => {
    setStatus([e.id], "posted");
    act("Posted");
  };

  return (
    <section ref={sectionRef} aria-label={e.id}>
      <div
        className="sticky z-30 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.04)] flex items-center gap-1 px-2"
        style={{ top: "var(--sticky-top)", minHeight: 56 }}
      >
        <button
          type="button"
          onClick={onBack}
          className="tap flex items-center justify-center rounded-lg pressable"
          aria-label="Back to expenses"
        >
          <Icon name="arrow_back" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="t-title font-semibold text-text-primary leading-tight truncate">
            {e.vendor}
          </p>
          <p className="t-cap text-text-muted truncate">{e.id}</p>
        </div>
      </div>

      <div
        className="px-4 pt-4 flex flex-col gap-4"
        style={{ paddingBottom: "calc(112px + var(--safe-b))" }}
      >
        <div className="grid grid-cols-2 gap-3">
          <div className={`${cardCls} p-4`}>
            <p className="t-meta uppercase text-text-subtle">Total</p>
            <p className="t-h2 text-text-primary mt-1">{money(e.amount)}</p>
          </div>
          <div className={`${cardCls} p-4`}>
            <p className="t-meta uppercase text-text-subtle">Status</p>
            <div className="mt-2">
              <StatusPill e={e} />
            </div>
            <p className="t-cap text-text-muted mt-1">{e.date}</p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {[
            ["edit", "Edit"],
            ["cloud_upload", "Receipt"],
            ["content_copy", "Copy"],
            ["add_circle", "Invoice"],
          ].map(([icon, label]) => (
            <button
              key={label}
              type="button"
              className="act"
              onClick={() => act(label === "Edit" ? "Edit expense" : label)}
            >
              <Icon name={icon} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <section className={`${cardCls} p-4 flex flex-col gap-2 t-cap`}>
            <p className="t-meta uppercase text-text-subtle">Ledger</p>
            <Line label="Net" value={money(e.amount - e.tax)} />
            <Line label="Recoverable tax" value={money(e.tax)} />
            <Line label="Expense account" value={e.category} />
            <Line label="Paid through" value={e.paidThrough} />
            {e.reference && <Line label="Reference" value={e.reference} />}
            <Line label="Submitted by" value={e.submittedBy} />
          </section>
          {e.billable && (
            <section className={`${cardCls} p-4 flex flex-col gap-2 t-cap`}>
              <p className="t-meta uppercase text-text-subtle">Billable</p>
              <Line label="Customer" value={e.customer ?? "—"} />
            </section>
          )}
          {e.notes && (
            <section className={`${cardCls} p-4`}>
              <p className="t-meta uppercase text-text-subtle">Notes</p>
              <p className="t-cap text-text-muted mt-1">{e.notes}</p>
            </section>
          )}
          <div
            className={`${cardCls} p-4 flex items-center justify-between t-cap`}
          >
            <span className="text-text-muted">Receipt</span>
            <b>{e.receipt ? "Attached" : "None"}</b>
          </div>
        </div>
      </div>

      <div
        className="detail-bar visible fixed bottom-0 inset-x-0 z-30 bg-white shadow-[0_-1px_0_#E5E5E8] px-4 pt-3 flex gap-2"
        style={{ paddingBottom: "calc(.75rem + var(--safe-b))" }}
      >
        {e.status !== "posted" ?
          <button
            type="button"
            className="btn btn-primary flex-1"
            onClick={post}
          >
            <Icon name="check_circle" className="text-[20px]" />
            {e.status === "pending" ? "Approve & Post" : "Post Expense"}
          </button>
        : <button
            type="button"
            className="btn btn-primary flex-1"
            onClick={() => act("Added to next invoice")}
          >
            <Icon name="add_circle" className="text-[20px]" />
            Add to Invoice
          </button>
        }
        <button
          type="button"
          className="btn btn-ghost flex-1 !shadow-none border border-border-hairline"
          onClick={() => act("Receipt picker")}
        >
          <Icon name="cloud_upload" className="text-[20px]" />
          Attach Receipt
        </button>
      </div>
    </section>
  );
}
