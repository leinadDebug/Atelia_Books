import { useMemo, useState } from "react";
import { Icon } from "../../components/Icon";
import { Menu } from "../../components/ui/Menu";
import { Seg } from "../../components/Seg";
import { useToast } from "../../components/Toast";
import { useCountUp } from "../../hooks/useCountUp";
import { formatMoney } from "../../lib/motion";
import { setNav, showInvoices } from "../../features/invoices/store";

/**
 * Responsive Dashboard — one spacing rhythm (16px phone / 24px desktop), one card style,
 * secondary actions live in dropdowns, everything enters with a short staggered motion
 * (all of it is skipped under prefers-reduced-motion).
 */

const card = "bg-surface-container-lowest rounded-xl shadow-sm";
const pad = "p-4 lg:p-6";
const cardTitle =
  "font-title-card text-title-card font-semibold text-text-primary";
const iconBtn =
  "min-h-11 min-w-11 lg:min-h-9 lg:min-w-9 inline-flex items-center justify-center rounded-lg text-text-muted lg:hover:text-text-primary lg:hover:bg-surface-hover active:bg-surface-hover transition-colors";
const ghostBtn =
  "inline-flex items-center gap-1.5 min-h-12 lg:min-h-10 px-3.5 rounded-lg bg-surface-container-lowest shadow-sm lg:hover:bg-surface-hover active:bg-surface-hover transition-colors font-label-button text-label-button text-text-primary whitespace-nowrap shrink-0";

const MONTHS = [
  { m: "Jan", inc: 45, exp: 30 },
  { m: "Feb", inc: 52, exp: 35 },
  { m: "Mar", inc: 60, exp: 40 },
  { m: "Apr", inc: 58, exp: 38 },
  { m: "May", inc: 68, exp: 42 },
  { m: "Jun", inc: 65, exp: 45 },
  { m: "Jul", inc: 74, exp: 48 },
  { m: "Aug", inc: 72, exp: 50 },
  { m: "Sep", inc: 81, exp: 46 },
  { m: "Oct", inc: 92, exp: 49, peak: true },
  { m: "Nov", inc: 86, exp: 44 },
  { m: "Dec", inc: 88, exp: 42 },
];
const k = (pct: number) => `$${pct * 2}k`; // scale: 100% = $200k

const WATCH = [
  {
    init: "AC",
    name: "Acme Corporation",
    sub: "Enterprise Annual Plan",
    no: "INV-001048",
    due: "Oct 18 (14d ago)",
    tone: "overdue",
    amount: "$18,200.00",
  },
  {
    init: "ST",
    name: "Stripe Technologies",
    sub: "Platform License Q4",
    no: "INV-001051",
    due: "Oct 22 (10d ago)",
    tone: "overdue",
    amount: "$6,250.00",
  },
  {
    init: "NF",
    name: "Netflix Inc.",
    sub: "Consulting Services Oct",
    no: "INV-001055",
    due: "Nov 1 (Due soon)",
    tone: "soon",
    amount: "$12,800.00",
  },
] as const;

const BADGE = {
  overdue: {
    cls: "bg-error-container text-on-error-container",
    dot: "bg-error",
    label: "Overdue",
    due: "text-error",
  },
  soon: {
    cls: "bg-amber-100 text-amber-800",
    dot: "bg-amber-500",
    label: "Due Soon",
    due: "text-amber-700",
  },
} as const;

function Money({
  value,
  sign = false,
  className = "",
}: {
  value: number;
  sign?: boolean;
  className?: string;
}) {
  const v = useCountUp(Math.abs(value));
  return (
    <span className={`tabular-nums ${className}`}>
      {value < 0 ?
        "-"
      : sign ?
        "+"
      : ""}
      {formatMoney(v)}
    </span>
  );
}

function Kpi({
  i,
  title,
  icon,
  iconCls = "text-text-subtle",
  children,
  footer,
}: {
  i: number;
  title: string;
  icon: string;
  iconCls?: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div
      className={`${card} ${pad} rise lift flex flex-col gap-4`}
      style={{ ["--i" as string]: i }}
    >
      <div className="flex items-center justify-between">
        <span className="font-metadata-badge text-metadata-badge uppercase tracking-wider font-medium text-text-subtle">
          {title}
        </span>
        <Icon name={icon} className={`text-[20px] ${iconCls}`} />
      </div>
      <div>{children}</div>
      <div className="mt-auto bg-surface-container-low rounded-lg p-3 space-y-1.5 text-caption font-caption">
        {footer}
      </div>
    </div>
  );
}
const Line = ({
  l,
  r,
  lc = "text-text-muted",
  rc = "text-text-primary",
}: {
  l: React.ReactNode;
  r: string;
  lc?: string;
  rc?: string;
}) => (
  <div className="flex justify-between items-center gap-2">
    <span className={lc}>{l}</span>
    <span className={`font-medium tabular-nums ${rc}`}>{r}</span>
  </div>
);

export function DashboardScreen() {
  const { toast } = useToast();
  const [basis, setBasis] = useState<"accrual" | "cash">("accrual");
  const [period, setPeriod] = useState("FY 2025");
  const [chartMode, setChartMode] = useState<"bars" | "trend">("bars");
  const [watch, setWatch] = useState<"all" | "attention">("attention");
  const [hover, setHover] = useState<number | null>(null);
  const [runKey, setRunKey] = useState(0); // replays entrance + count-up

  const rows = useMemo(
    () => (watch === "all" ? WATCH : WATCH.filter((r) => r.tone === "overdue")),
    [watch],
  );

  const rowMenu = (r: (typeof WATCH)[number]) => [
    {
      label: "Send reminder",
      icon: "send",
      onSelect: () => toast(`Reminder sent for ${r.no}`),
    },
    {
      label: "View invoice",
      icon: "visibility",
      onSelect: () => {
        setNav("Invoices");
        showInvoices();
      },
    },
    {
      label: "Record payment",
      icon: "payments",
      onSelect: () => toast(`Payment form opened for ${r.no}`),
    },
    {
      label: "Copy invoice number",
      icon: "link",
      divider: true,
      onSelect: () => {
        void navigator.clipboard?.writeText(r.no);
        toast(`${r.no} copied`);
      },
    },
  ];

  return (
    <main
      key={runKey}
      className="w-full pt-16 flex-1 bg-surface px-4 sm:px-6 pb-8 lg:pb-10 overflow-x-clip"
    >
      <div className="flex flex-col w-full max-w-[1440px] mx-auto gap-4 lg:gap-6 text-text-primary pt-4 lg:pt-6">
        {/* Header */}
        <div className="rise flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <h1 className="font-headline-md text-headline-sm sm:text-headline-md tracking-tight text-3xl font-semibold">
                Dashboard
              </h1>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-high">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse motion-reduce:animate-none" />
                <span className="font-metadata-badge text-metadata-badge uppercase tracking-wider font-semibold">
                  Books in sync
                </span>
                <span className="hidden sm:inline font-caption text-caption text-text-muted">
                  • Updated 14m ago
                </span>
              </div>
            </div>
            <p className="font-caption text-caption text-text-muted">
              Executive summary, liquidity metrics and ledger events.
            </p>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto lg:overflow-visible -mx-4 px-4 sm:mx-0 sm:px-0 pb-1 lg:pb-0 [scrollbar-width:none]">
            <Menu
              label="Reporting period"
              align="left"
              triggerClassName={ghostBtn}
              trigger={
                <>
                  <Icon
                    name="calendar_today"
                    className="text-[18px] text-text-subtle"
                  />
                  {period}
                  <Icon
                    name="expand_more"
                    className="text-[16px] text-text-subtle"
                  />
                </>
              }
              items={[
                "FY 2025",
                "FY 2024",
                "Last 12 months",
                "This quarter",
                "This month",
              ].map((p) => ({
                label: p,
                checked: p === period,
                onSelect: () => {
                  setPeriod(p);
                  setRunKey((n) => n + 1);
                },
              }))}
            />
            <Seg
              label="Accounting basis"
              value={basis}
              onChange={(b) => {
                setBasis(b);
                setRunKey((n) => n + 1);
              }}
              options={[
                { id: "accrual", label: "Accrual" },
                { id: "cash", label: "Cash" },
              ]}
            />
            <button
              type="button"
              onClick={() => toast("Statement export started")}
              className="inline-flex items-center gap-1.5 min-h-12 lg:min-h-10 px-4 rounded-lg bg-primary text-on-primary lg:hover:bg-primary-container active:bg-primary-container transition-colors font-label-button text-label-button whitespace-nowrap shrink-0"
            >
              <Icon name="file_download" className="text-[18px]" />
              Export
            </button>
            <Menu
              label="More dashboard actions"
              triggerClassName={`${ghostBtn} !px-0 w-12 lg:w-10 justify-center`}
              trigger={<Icon name="more_horiz" className="text-[20px]" />}
              items={[
                {
                  label: "Customize widgets",
                  icon: "dashboard_customize",
                  onSelect: () => toast("Widget editor opened"),
                },
                {
                  label: "Refresh data",
                  icon: "sync_alt",
                  hint: "R",
                  onSelect: () => {
                    setRunKey((n) => n + 1);
                    toast("Dashboard refreshed");
                  },
                },
                {
                  label: "Print view",
                  icon: "receipt_long",
                  divider: true,
                  onSelect: () => window.print(),
                },
              ]}
            />
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6">
          <Kpi
            i={1}
            title="Total Receivables"
            icon="call_received"
            footer={
              <>
                <Line l="Current" r="$118,400.00" />
                <Line
                  l={
                    <span className="flex items-center gap-1 font-medium">
                      <i className="w-1.5 h-1.5 rounded-full bg-error" />
                      Overdue (6)
                    </span>
                  }
                  r="$24,450.00"
                  lc="text-error"
                  rc="text-error"
                />
              </>
            }
          >
            <Money
              value={142850}
              className="font-headline-sm text-headline-sm font-semibold tracking-tight"
            />
            <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
              <span className="inline-flex items-center gap-0.5 text-caption font-caption font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                <Icon name="trending_up" className="text-[14px]" />
                +12.4%
              </span>
              <span className="font-caption text-caption text-text-muted">
                vs last month
              </span>
            </div>
          </Kpi>
          <Kpi
            i={2}
            title="Total Payables"
            icon="call_made"
            footer={
              <>
                <Line l="Due in 30 days" r="$31,200.00" />
                <Line
                  l={
                    <span className="flex items-center gap-1 font-medium">
                      <i className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      Overdue (2 bills)
                    </span>
                  }
                  r="$7,220.00"
                  lc="text-amber-700"
                  rc="text-amber-700"
                />
              </>
            }
          >
            <Money
              value={38420}
              className="font-headline-sm text-headline-sm font-semibold tracking-tight"
            />
            <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
              <span className="text-caption font-caption font-semibold bg-surface-container-high px-1.5 py-0.5 rounded">
                -4.1%
              </span>
              <span className="font-caption text-caption text-text-muted">
                obligations resolved
              </span>
            </div>
          </Kpi>
          <Kpi
            i={3}
            title="Net Cash Flow (MTD)"
            icon="account_balance_wallet"
            footer={
              <>
                <Line
                  l="Operating inflows"
                  r="+$162,000.00"
                  rc="text-emerald-600"
                />
                <Line l="Operating outflows" r="-$77,700.00" />
              </>
            }
          >
            <Money
              value={84300}
              sign
              className="font-headline-sm text-headline-sm font-semibold tracking-tight text-emerald-600"
            />
            <p className="mt-1.5 font-caption text-caption text-text-muted">
              Operating ratio: <b className="text-text-primary">2.08x</b>
            </p>
          </Kpi>
          <Kpi
            i={4}
            title="Uncategorized Feeds"
            icon="pending_actions"
            iconCls="text-amber-500"
            footer={
              <button
                type="button"
                onClick={() => toast("Feed review opened")}
                className="w-full flex items-center justify-center gap-1.5 min-h-10 lg:min-h-8 font-label-button text-label-button text-text-primary"
              >
                <Icon name="sync_alt" className="text-[16px]" />
                Review feeds
              </button>
            }
          >
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-headline-sm text-headline-sm font-semibold tracking-tight">
                14 Items
              </span>
              <span className="font-caption text-caption text-amber-700 bg-amber-50 px-2 py-0.5 rounded font-medium">
                Attention
              </span>
            </div>
            <p className="mt-1.5 font-caption text-caption text-text-muted">
              Totaling <b className="text-text-primary">$18,490.00</b> to
              reconcile
            </p>
          </Kpi>
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
          <div className="lg:col-span-8 min-w-0 flex flex-col gap-4 lg:gap-6">
            {/* Chart */}
            <section
              className={`${card} ${pad} rise`}
              style={{ ["--i" as string]: 5 }}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div className="min-w-0">
                  <h2 className={cardTitle}>
                    Cash Flow &amp; Operating Trajectory
                  </h2>
                  <p className="font-caption text-caption text-text-muted">
                    Monthly earned income vs. cash disbursements
                  </p>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="flex items-center gap-3 text-caption font-caption text-text-muted">
                    <span className="flex items-center gap-1.5">
                      <i className="w-3 h-3 rounded-sm bg-text-primary" />
                      Income
                    </span>
                    <span className="flex items-center gap-1.5">
                      <i className="w-3 h-3 rounded-sm bg-surface-container-highest" />
                      Expenses
                    </span>
                    <span className="flex items-center gap-1.5">
                      <i className="w-2.5 h-0.5 bg-focus-ring" />
                      Net
                    </span>
                  </div>
                  <Seg
                    label="Chart type"
                    size="sm"
                    value={chartMode}
                    onChange={setChartMode}
                    options={[
                      { id: "bars", label: "", icon: "bar_chart" },
                      { id: "trend", label: "", icon: "stacked_line_chart" },
                    ]}
                  />
                </div>
              </div>

              <div className="relative h-64">
                <div className="absolute inset-0 flex flex-col justify-between py-2">
                  {["$200k", "$150k", "$100k", "$50k", "$0"].map((t) => (
                    <div
                      key={t}
                      className="flex items-center text-caption font-caption text-text-subtle"
                    >
                      <span className="w-10 sm:w-12 shrink-0">{t}</span>
                      <div className="flex-1 h-px bg-surface-container-high" />
                    </div>
                  ))}
                </div>
                <svg
                  className="absolute inset-0 w-full h-full pointer-events-none pl-10 sm:pl-12 pr-1"
                  preserveAspectRatio="none"
                  viewBox="0 0 700 200"
                  aria-hidden="true"
                >
                  <path
                    className="draw"
                    pathLength={1}
                    d="M 25 150 Q 80 130, 140 120 T 260 100 T 380 90 T 500 70 T 580 40 T 670 50"
                    fill="none"
                    stroke="#2F6BFF"
                    strokeLinecap="round"
                    strokeWidth="2.5"
                  />
                  <g className="fade-in">
                    {[
                      [25, 150],
                      [140, 120],
                      [260, 100],
                      [380, 90],
                      [500, 70],
                      [670, 50],
                    ].map(([x, y]) => (
                      <circle key={x} cx={x} cy={y} fill="#2F6BFF" r="3.5" />
                    ))}
                    <circle
                      cx="580"
                      cy="40"
                      fill="#0A0A0B"
                      r="4.5"
                      stroke="#fff"
                      strokeWidth="2"
                    />
                  </g>
                </svg>
                <div
                  className="absolute inset-0 pl-10 sm:pl-12 pr-1 pt-2 flex items-stretch"
                  onMouseLeave={() => setHover(null)}
                >
                  {MONTHS.map((b, idx) => (
                    <div
                      key={b.m}
                      tabIndex={0}
                      onMouseEnter={() => setHover(idx)}
                      onFocus={() => setHover(idx)}
                      onBlur={() => setHover(null)}
                      onClick={() => setHover(hover === idx ? null : idx)}
                      aria-label={`${b.m}: income ${k(b.inc)}, expenses ${k(b.exp)}`}
                      className={`relative flex-1 flex flex-col items-center justify-end gap-1 rounded-lg outline-none transition-colors duration-150 ${hover === idx ? "bg-surface-container-low/80" : ""}`}
                    >
                      {hover === idx && (
                        <div
                          role="status"
                          className="absolute top-0 z-10 -translate-y-1 px-2.5 py-1.5 rounded-lg bg-inverse-surface text-white text-[12px] leading-4 whitespace-nowrap shadow-lg"
                        >
                          <b>{b.m}</b> · {k(b.inc)} in · {k(b.exp)} out
                        </div>
                      )}
                      <div
                        className={`w-full max-w-[28px] flex items-end justify-center gap-0.5 sm:gap-1 h-44 transition-opacity duration-300 ${chartMode === "trend" ? "opacity-0" : ""}`}
                      >
                        <div
                          className={`grow w-1.5 sm:w-2.5 rounded-t-sm transition-colors ${hover === idx ? "bg-focus-ring" : "bg-text-primary"}`}
                          style={{
                            height: `${b.inc}%`,
                            ["--i" as string]: idx,
                          }}
                        />
                        <div
                          className="grow w-1.5 sm:w-2.5 rounded-t-sm bg-surface-container-highest"
                          style={{
                            height: `${b.exp}%`,
                            ["--i" as string]: idx,
                          }}
                        />
                      </div>
                      <span
                        className={`font-metadata-badge text-metadata-badge ${b.peak ? "text-text-primary font-semibold" : "text-text-subtle"}`}
                      >
                        <span className="sm:hidden">{b.m[0]}</span>
                        <span className="hidden sm:inline">{b.m}</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2 text-caption font-caption text-text-muted bg-surface-container-low rounded-lg px-4 py-3">
                <span className="flex items-center gap-2">
                  <Icon
                    name="insights"
                    className="text-[18px] text-text-primary shrink-0"
                  />
                  YTD inflows{" "}
                  <b className="text-text-primary font-semibold">
                    $1,642,800.00
                  </b>
                </span>
                <span>
                  Burn rate{" "}
                  <b className="text-text-primary font-semibold">$48,200/mo</b>
                </span>
                <span className="flex items-center gap-1 font-label-button text-label-button text-text-primary">
                  <Icon name="star" className="text-[14px] text-emerald-600" />
                  Peak: Oct ($184k)
                </span>
              </div>
            </section>

            {/* Watchlist */}
            <section
              className={`${card} overflow-hidden rise`}
              style={{ ["--i" as string]: 6 }}
            >
              <div
                className={`${pad} flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className={cardTitle}>Invoices Watchlist</h2>
                    <span className="font-metadata-badge text-metadata-badge px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-semibold">
                      6 Overdue
                    </span>
                  </div>
                  <p className="font-caption text-caption text-text-muted">
                    Receivables that need follow-up
                  </p>
                </div>
                <Seg
                  label="Watchlist filter"
                  value={watch}
                  onChange={setWatch}
                  options={[
                    { id: "all", label: "All open" },
                    { id: "attention", label: "Needs attention" },
                  ]}
                />
              </div>

              <ul
                key={watch}
                className="md:hidden divide-y divide-surface-container-low border-t border-surface-container-low"
              >
                {rows.map((r, i) => {
                  const b = BADGE[r.tone];
                  return (
                    <li
                      key={r.no}
                      className="rise p-4 flex flex-col gap-3"
                      style={{ ["--i" as string]: i }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-md bg-surface-container-high flex items-center justify-center font-semibold text-[11px] shrink-0">
                            {r.init}
                          </div>
                          <div className="min-w-0">
                            <div className="font-medium text-caption truncate">
                              {r.name}
                            </div>
                            <div className="text-[11px] text-text-subtle truncate">
                              {r.sub}
                            </div>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-medium text-caption tabular-nums">
                            {r.amount}
                          </div>
                          <span
                            className={`mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded text-metadata-badge font-metadata-badge font-semibold ${b.cls}`}
                          >
                            <i className={`w-1 h-1 rounded-full ${b.dot}`} />
                            {b.label}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <div className="text-caption font-caption min-w-0">
                          <div className="font-mono">{r.no}</div>
                          <div className={`${b.due} font-medium`}>{r.due}</div>
                        </div>
                        <Menu
                          label={`Actions for ${r.no}`}
                          triggerClassName={iconBtn}
                          trigger={
                            <Icon name="more_horiz" className="text-[20px]" />
                          }
                          items={rowMenu(r)}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left font-caption text-caption">
                  <thead className="bg-surface-container-low text-text-muted font-label-nav text-label-nav">
                    <tr>
                      {["Customer", "Invoice #", "Due date", "Status"].map(
                        (h) => (
                          <th key={h} className="py-3 px-4 lg:px-6 font-medium">
                            {h}
                          </th>
                        ),
                      )}
                      <th className="py-3 px-4 lg:px-6 font-medium text-right">
                        Amount
                      </th>
                      <th className="py-3 px-4 lg:px-6 w-16">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody
                    key={watch}
                    className="divide-y divide-surface-container-low"
                  >
                    {rows.map((r, i) => {
                      const b = BADGE[r.tone];
                      return (
                        <tr
                          key={r.no}
                          className="rise group hover:bg-surface-hover/60 transition-colors"
                          style={{ ["--i" as string]: i }}
                        >
                          <td className="py-3.5 px-4 lg:px-6">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-md bg-surface-container-high flex items-center justify-center font-semibold text-[11px]">
                                {r.init}
                              </div>
                              <div>
                                <div className="font-medium">{r.name}</div>
                                <div className="text-[11px] text-text-subtle">
                                  {r.sub}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 lg:px-6 font-mono">
                            {r.no}
                          </td>
                          <td
                            className={`py-3.5 px-4 lg:px-6 font-medium ${b.due}`}
                          >
                            {r.due}
                          </td>
                          <td className="py-3.5 px-4 lg:px-6">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-metadata-badge font-metadata-badge font-semibold ${b.cls}`}
                            >
                              <i className={`w-1 h-1 rounded-full ${b.dot}`} />
                              {b.label}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 lg:px-6 text-right font-medium tabular-nums">
                            {r.amount}
                          </td>
                          <td className="py-2 px-4 lg:px-6 text-right">
                            <Menu
                              label={`Actions for ${r.no}`}
                              triggerClassName={iconBtn}
                              trigger={
                                <Icon
                                  name="more_horiz"
                                  className="text-[20px]"
                                />
                              }
                              items={rowMenu(r)}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="px-4 lg:px-6 py-3 flex flex-wrap items-center justify-between gap-2 bg-surface-container-low">
                <span className="font-caption text-caption text-text-muted">
                  Showing {rows.length} of 18 open invoices
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setNav("Invoices");
                    showInvoices();
                  }}
                  className="group/link font-label-button text-label-button flex items-center gap-1 min-h-11 lg:min-h-9"
                >
                  View all invoices{" "}
                  <Icon
                    name="arrow_forward"
                    className="text-[14px] transition-transform duration-200 group-hover/link:translate-x-0.5"
                  />
                </button>
              </div>
            </section>
          </div>

          {/* Side widgets */}
          <aside className="lg:col-span-4 min-w-0 flex flex-col gap-4 lg:gap-6">
            <section
              className={`${card} ${pad} rise`}
              style={{ ["--i" as string]: 6 }}
            >
              <h3 className={`${cardTitle} mb-4`}>Cash Position</h3>
              <div className="space-y-2">
                {[
                  {
                    icon: "account_balance",
                    label: "Main Checking",
                    amt: 284320,
                    neg: false,
                  },
                  {
                    icon: "savings",
                    label: "Business Savings",
                    amt: 92500,
                    neg: false,
                  },
                  {
                    icon: "credit_card",
                    label: "Corporate Card",
                    amt: -8420,
                    neg: true,
                  },
                ].map((a) => (
                  <div
                    key={a.label}
                    className="flex items-center justify-between gap-2 px-3 min-h-12 bg-surface-container-low rounded-lg"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Icon
                        name={a.icon}
                        className="text-[18px] text-text-subtle shrink-0"
                      />
                      <span className="font-caption text-caption truncate">
                        {a.label}
                      </span>
                    </span>
                    <Money
                      value={a.amt}
                      className={`font-label-button text-label-button font-semibold shrink-0 ${a.neg ? "text-error" : ""}`}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-surface-container-high flex justify-between items-center gap-2">
                <span className="font-caption text-caption text-text-muted">
                  Total liquid position
                </span>
                <Money
                  value={368400}
                  className="font-title-card text-title-card font-semibold"
                />
              </div>
            </section>

            <section
              className={`${card} ${pad} rise`}
              style={{ ["--i" as string]: 7 }}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className={cardTitle}>Action Items</h3>
                <span className="font-metadata-badge text-metadata-badge px-2 py-0.5 rounded-full bg-primary text-on-primary font-semibold">
                  8 pending
                </span>
              </div>
              <div className="space-y-2">
                {[
                  {
                    icon: "warning",
                    bg: "bg-error-container/40",
                    ic: "text-error",
                    t: "6 overdue invoices",
                    d: "$24,450.00 past due",
                  },
                  {
                    icon: "pending_actions",
                    bg: "bg-amber-50",
                    ic: "text-amber-600",
                    t: "14 uncategorized txns",
                    d: "$18,490.00 needs review",
                  },
                  {
                    icon: "receipt_long",
                    bg: "bg-surface-container-low",
                    ic: "text-text-subtle",
                    t: "2 bills due this week",
                    d: "$7,220.00 payable by Friday",
                  },
                ].map((a) => (
                  <button
                    key={a.t}
                    type="button"
                    onClick={() => toast(a.t)}
                    className={`group/a w-full text-left flex items-start gap-3 px-3 py-3 min-h-12 rounded-lg ${a.bg} transition-transform duration-200 lg:hover:translate-x-0.5 active:scale-[.99]`}
                  >
                    <Icon
                      name={a.icon}
                      className={`text-[18px] mt-0.5 shrink-0 ${a.ic}`}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block font-label-button text-label-button">
                        {a.t}
                      </span>
                      <span className="block font-caption text-caption text-text-muted">
                        {a.d}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <section
              className={`${card} ${pad} rise`}
              style={{ ["--i" as string]: 8 }}
            >
              <h3 className={`${cardTitle} mb-4`}>Recent Activity</h3>
              <ul className="space-y-4">
                {[
                  {
                    icon: "payments",
                    bg: "bg-emerald-100",
                    ic: "text-emerald-600",
                    t: "Payment received",
                    d: "Shopify Inc. — $4,200.00",
                    ago: "2h",
                  },
                  {
                    icon: "receipt_long",
                    bg: "bg-surface-container-high",
                    ic: "text-text-subtle",
                    t: "Invoice sent",
                    d: "Netflix Inc. — INV-001055",
                    ago: "5h",
                  },
                  {
                    icon: "sync_alt",
                    bg: "bg-amber-100",
                    ic: "text-amber-600",
                    t: "Bank feed synced",
                    d: "Chase Business — 23 new txns",
                    ago: "14m",
                  },
                ].map((a) => (
                  <li key={a.t} className="flex items-start gap-3">
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${a.bg}`}
                    >
                      <Icon name={a.icon} className={`text-[15px] ${a.ic}`} />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="font-label-button text-label-button truncate">
                        {a.t}
                      </div>
                      <div className="font-caption text-caption text-text-muted truncate">
                        {a.d}
                      </div>
                    </div>
                    <span className="font-caption text-caption text-text-subtle whitespace-nowrap">
                      {a.ago} ago
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
