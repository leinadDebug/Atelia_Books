import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "../../components/Icon";
import { useToast } from "../../components/Toast";
import {
  BILL_DETAIL,
  BILL_DETAIL_TABS,
  BILL_FILTER_META,
  BILL_PILL_ORDER,
  BILL_STATUS_BADGE,
} from "../../data/bills";
import { usePanelSwap } from "../../hooks/usePanelSwap";
import { animate, buzz, formatMoney, reduceMotion } from "../../lib/motion";
import {
  setActive,
  setDetailTab,
  setFilter,
  setStatus,
  toggleAll,
  toggleSelected,
  useActiveBill,
  useBillStore,
  useVisibleBills,
} from "../../store/billStore";
import { openNewBill } from "../../features/invoices/store";
import { BillDocumentPreview } from "./BillDocumentPreview";

/** Phone layout for Bills: mirrors the invoice ListScreen, with a full-screen detail view per bill. */
export function BillsMobile() {
  const [detail, setDetail] = useState(false);
  const detailRef = useRef<HTMLElement>(null);
  const listY = useRef(0);
  const busy = useRef(false);

  const open = useCallback(() => {
    if (busy.current) return;
    listY.current = window.scrollY;
    history.pushState({ v: "bill" }, "");
    setDetail(true);
  }, []);

  // Slide the detail in once it is mounted
  useEffect(() => {
    if (!detail) return;
    window.scrollTo(0, 0);
    if (!reduceMotion())
      animate(
        detailRef.current!,
        [{ transform: "translateX(100%)" }, { transform: "none" }],
        { duration: 380 },
      );
  }, [detail]);

  // Restore the list scroll position after the detail closes
  useEffect(() => {
    if (!detail) window.scrollTo(0, listY.current);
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
    if (history.state && history.state.v === "bill") history.back();
    else close();
  }, [close]);

  // Hardware / browser back closes the detail view
  useEffect(() => {
    window.addEventListener("popstate", close);
    return () => window.removeEventListener("popstate", close);
  }, [close]);

  return (
    <>
      <div hidden={detail}>
        <BillList onOpen={open} />
      </div>
      {detail && <BillDetail sectionRef={detailRef} onBack={back} />}
    </>
  );
}

function BillDetail({
  sectionRef,
  onBack,
}: {
  sectionRef: React.RefObject<HTMLElement>;
  onBack: () => void;
}) {
  const bill = useActiveBill();
  const tab = useBillStore((s) => s.detailTab);
  const { toast } = useToast();
  const badge = BILL_STATUS_BADGE[bill.status];
  const panelRef = usePanelSwap<HTMLDivElement>(`${bill.id}:${tab}`);
  const tabsRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  // Keep the active tab in view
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

  const approve = () => {
    buzz(10);
    setStatus(bill.id, "approved");
    toast(`Bill ${bill.number} marked as Approved`);
  };
  const markPaid = () => {
    buzz(10);
    setStatus(bill.id, "paid");
    toast(`Payment recorded for ${bill.number}`);
  };
  const paid = bill.status === "paid";
  const approved = bill.status === "approved";

  const actions: [string, string, () => void][] = [
    ["event", "Schedule", () => toast(`Payment scheduled for ${bill.vendor}`)],
    ["picture_as_pdf", "PDF", () => toast(`Downloaded ${bill.number}.pdf`)],
    ["print", "Print", () => toast("Printing bill document...")],
    [
      "cancel",
      "Void",
      () => {
        setStatus(bill.id, "draft");
        toast(`Bill ${bill.number} marked as void`);
      },
    ],
  ];

  return (
    <section ref={sectionRef} aria-label={`Bill ${bill.number}`}>
      {/* Sticky sub-header */}
      <div
        className="sticky z-30 bg-white/95 backdrop-blur shadow-[0_1px_0_#E5E5E8] flex items-center gap-1 px-2"
        style={{
          top: "var(--sticky-top)",
          minHeight: 56,
          transition: "top .35s var(--ease)",
        }}
      >
        <button
          type="button"
          onClick={onBack}
          className="tap flex items-center justify-center rounded-lg pressable"
          aria-label="Back to bills"
        >
          <Icon name="arrow_back" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="t-title font-semibold text-text-primary leading-tight">
            {bill.number}
          </p>
          <p className="t-cap text-text-muted truncate">{bill.vendor}</p>
        </div>
        <span
          className={`statusbadge uppercase tracking-wide mr-2 ${badge.className}`}
        >
          {badge.label}
        </span>
      </div>

      <div
        className="px-4 pt-4 flex flex-col gap-4"
        style={{ paddingBottom: "calc(112px + var(--safe-b))" }}
      >
        {/* Amount cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <p className="t-meta uppercase text-text-subtle">Total Amount</p>
            <p className="t-h2 text-text-primary mt-1">
              {formatMoney(bill.amount)}
            </p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <p className="t-meta uppercase text-text-subtle">Balance Due</p>
            <p className="t-h2 text-text-primary mt-1">
              {formatMoney(paid ? 0 : bill.amount)}
            </p>
          </div>
        </div>

        {/* Secondary actions */}
        <div className="grid grid-cols-4 gap-2">
          {actions.map(([icon, label, run]) => (
            <button key={label} type="button" className="act" onClick={run}>
              <Icon name={icon} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Tabs */}
        <div
          ref={tabsRef}
          className="scroll-x flex gap-2 -mx-4 px-4"
          role="tablist"
          aria-label="Bill sections"
        >
          {BILL_DETAIL_TABS.map((x) => (
            <button
              key={x.key}
              type="button"
              role="tab"
              aria-selected={tab === x.key}
              className={`tab ${tab === x.key ? "active" : ""}`}
              onClick={() => {
                if (tab !== x.key) {
                  buzz(5);
                  setDetailTab(x.key);
                }
              }}
            >
              {x.label}
            </button>
          ))}
        </div>

        <div ref={panelRef} className="tabpanel">
          {tab === "preview" && (
            <BillDocumentPreview
              bill={bill}
              onAudit={() => setDetailTab("audit")}
            />
          )}
          {tab === "payments" && (
            <div className="bg-white rounded-xl shadow-sm p-6 text-center flex flex-col items-center">
              <Icon name="payments" className="text-text-subtle text-[40px]" />
              <p className="t-title text-text-primary mt-3 font-semibold">
                {paid ? "Paid in Full" : "No payments executed yet"}
              </p>
              <p className="t-cap text-text-muted mt-1">
                {paid ?
                  `Full settlement of ${formatMoney(bill.amount)} was executed via Corporate ACH Direct Debit.`
                : "Automated ACH scheduled for payment upon manager sign-off."}
              </p>
            </div>
          )}
          {tab === "audit" && (
            <div className="bg-white rounded-xl shadow-sm p-4">
              <h3 className="t-title font-semibold text-text-primary mb-4">
                Audit Trail &amp; Approvals
              </h3>
              <ul className="flex flex-col gap-4 t-cap text-text-muted">
                {BILL_DETAIL.audit.map((a) => (
                  <li
                    key={a.title}
                    className="flex items-start gap-3 pb-3 border-b border-border-hairline last:border-none"
                  >
                    <Icon
                      name="check_circle"
                      className="text-emerald-600 text-[18px] shrink-0 mt-0.5"
                    />
                    <div>
                      <p className="text-text-primary font-medium">{a.title}</p>
                      <p className="t-meta text-text-subtle mt-0.5">{a.when}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {tab === "files" && (
            <div className="bg-white rounded-xl shadow-sm p-4 flex flex-col gap-3">
              <h3 className="t-title font-semibold text-text-primary">
                Attached Documents
              </h3>
              {BILL_DETAIL.attachments.map((f) => (
                <button
                  key={f}
                  type="button"
                  className="w-full min-h-[52px] flex items-center justify-between gap-3 px-4 rounded-lg bg-surface-container-low text-left pressable"
                  onClick={() => toast(`Opened attachment ${f}`)}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      name="picture_as_pdf"
                      className="text-error text-[20px] shrink-0"
                    />
                    <span className="t-body font-medium text-text-primary truncate">
                      {f}
                    </span>
                  </span>
                  <Icon
                    name="download"
                    className="text-text-subtle text-[18px] shrink-0"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Sticky primary actions (same bar as the invoice detail) */}
      <div
        className="detail-bar visible fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur shadow-[0_-1px_0_#E5E5E8] px-4 pt-3 flex gap-2"
        style={{ paddingBottom: "calc(.75rem + var(--safe-b))" }}
      >
        {paid ?
          <span className="btn btn-ghost flex-1 !shadow-none border border-border-hairline">
            <Icon name="verified" className="text-[20px] text-emerald-600" />
            Settled &amp; Reconciled
          </span>
        : <>
            <button
              type="button"
              className="btn btn-primary flex-1"
              onClick={approved ? markPaid : approve}
            >
              <Icon
                name={approved ? "payments" : "check_circle"}
                className="text-[20px]"
              />
              {approved ? "Record Payment" : "Approve Bill"}
            </button>
            <button
              type="button"
              className="btn btn-ghost flex-1 !shadow-none border border-border-hairline"
              onClick={() => toast(`Payment scheduled for ${bill.vendor}`)}
            >
              <Icon name="event" className="text-[20px]" />
              Schedule
            </button>
          </>
        }
      </div>
    </section>
  );
}

function BillList({ onOpen }: { onOpen: () => void }) {
  const visible = useVisibleBills();
  const filter = useBillStore((s) => s.filter);
  const selected = useBillStore((s) => s.selected);
  const [q, setQ] = useState("");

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
  }, [filter]);

  const needle = q.trim().toLowerCase();
  const bills =
    needle ?
      visible.filter((b) =>
        `${b.number} ${b.vendor}`.toLowerCase().includes(needle),
      )
    : visible;
  const allSelected =
    bills.length > 0 && bills.every((b) => selected.has(b.id));

  return (
    <section
      className="px-4 pt-4"
      style={{ paddingBottom: "calc(2rem + var(--safe-b))" }}
    >
      <div className="w-full min-h-[48px] flex items-center gap-2 px-4 rounded-xl bg-white shadow-sm">
        <span className="t-h2 text-text-primary truncate">Bills</span>
        <span className="t-meta px-2 py-0.5 rounded-full bg-surface-container">
          {visible.length}
        </span>
      </div>

      <div className="flex items-center gap-2 mt-3">
        <button
          type="button"
          className="btn btn-primary flex-1"
          onClick={openNewBill}
        >
          <Icon name="add" className="text-[20px]" />
          New Bill
        </button>
      </div>

      <div className="mt-4 bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="p-3 flex flex-col gap-2">
          <div className="relative">
            <Icon
              name="search"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[20px] text-text-subtle pointer-events-none"
            />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              type="search"
              inputMode="search"
              enterKeyHint="search"
              placeholder="Search bills, vendors"
              aria-label="Search bills"
              className="w-full min-h-[48px] bg-surface-container-low rounded-lg pl-10 pr-3 field text-text-primary placeholder:text-text-subtle outline-none focus:bg-white focus:ring-2 focus:ring-focus-ring/30"
            />
          </div>

          <div
            ref={pillsRef}
            className="scroll-x flex items-center gap-2 -mx-3 px-3"
            role="tablist"
            aria-label="Filter by status"
          >
            {BILL_PILL_ORDER.map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={filter === f}
                className={`pill ${filter === f ? "active" : ""}`}
                onClick={() => {
                  buzz(5);
                  setFilter(f);
                }}
              >
                {BILL_FILTER_META[f].label} {BILL_FILTER_META[f].count}
              </button>
            ))}
          </div>
        </div>

        <div className="px-2 bg-surface-container-low/60 flex items-center justify-between">
          <label className="flex items-center gap-1 min-h-[48px] px-2 cursor-pointer">
            <input
              type="checkbox"
              className="w-5 h-5 accent-black"
              checked={allSelected}
              onChange={(e) => {
                buzz(8);
                toggleAll(e.target.checked);
              }}
              aria-label="Select all bills"
            />
            <span className="t-meta uppercase tracking-wider text-text-muted pl-2">
              {selected.size > 0 ? `${selected.size} selected` : "Select all"}
            </span>
          </label>
          <span className="t-cap text-text-muted pr-2">
            {bills.length} {bills.length === 1 ? "bill" : "bills"}
          </span>
        </div>

        <ul
          className="divide-y divide-surface-container-low"
          aria-label="Bill items"
        >
          {bills.map((b) => {
            const badge = BILL_STATUS_BADGE[b.status];
            return (
              <li key={b.id} className="px-3 py-3 flex items-start gap-3">
                <input
                  type="checkbox"
                  aria-label={`Select ${b.number}`}
                  checked={selected.has(b.id)}
                  onChange={() => {
                    buzz(5);
                    toggleSelected(b.id);
                  }}
                  className="mt-1 w-5 h-5 accent-black shrink-0"
                />
                <button
                  type="button"
                  className="flex-1 min-w-0 text-left pressable"
                  onClick={() => {
                    buzz(6);
                    setActive(b.id);
                    onOpen();
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="t-label truncate">{b.vendor}</p>
                      <p className="t-cap text-text-muted font-mono">
                        {b.number}
                      </p>
                    </div>
                    <span className="t-label font-mono shrink-0">
                      {formatMoney(b.amount)}
                    </span>
                  </div>
                  <span
                    className={`statusbadge uppercase tracking-wide mt-2 inline-flex ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {bills.length === 0 && (
          <p className="p-6 text-center t-cap text-text-muted">
            No bills found.
          </p>
        )}
      </div>
    </section>
  );
}
