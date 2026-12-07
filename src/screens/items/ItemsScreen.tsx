import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "../../components/Icon";
import { Menu, type MenuItem } from "../../components/ui/Menu";
import { Seg } from "../../components/Seg";
import { useToast } from "../../components/Toast";
import { formatMoney } from "../../lib/motion";
import {
  CATEGORIES,
  VENDORS,
  WAREHOUSES,
  stockState,
  type Item,
} from "../../data/items";
import { patchItems, upsertItem, useItems } from "../../store/itemStore";

/**
 * Items list. Same shell as NewBillScreen: sticky header with breadcrumb + actions,
 * one rounded card of bordered sections, soft inset cards for secondary content.
 */

type Tab = "all" | "goods" | "service" | "low" | "inactive";

const btnQuiet = "btn btn-ghost";
const btnSoft = "btn btn-ghost whitespace-nowrap";
const btnPrimary = "btn btn-primary";
const iconBtn =
  "min-h-11 min-w-11 lg:min-h-9 lg:min-w-9 inline-flex items-center justify-center rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-hover transition-colors";

const STATUS = {
  ok: {
    label: "In stock",
    cls: "bg-surface-container-high text-text-primary",
    dot: "bg-emerald-500",
  },
  low: {
    label: "Low stock",
    cls: "bg-amber-100 text-amber-800",
    dot: "bg-amber-500",
  },
  out: {
    label: "Out of stock",
    cls: "bg-error-container text-on-error-container",
    dot: "bg-error",
  },
  na: {
    label: "Active",
    cls: "bg-surface-container-high text-text-primary",
    dot: "bg-emerald-500",
  },
} as const;

function SectionTitle({ icon, children }: { icon: string; children: string }) {
  return (
    <div className="flex items-center gap-2 min-w-0">
      <Icon name={icon} className="text-[20px] text-text-muted" />
      <h2 className="t-title text-text-primary font-semibold truncate">
        {children}
      </h2>
    </div>
  );
}

function StatusBadge({ i }: { i: Item }) {
  const s =
    i.active ?
      STATUS[stockState(i)]
    : {
        label: "Inactive",
        cls: "bg-surface-container text-text-muted",
        dot: "bg-text-subtle",
      };
  const label =
    i.active && stockState(i) === "low" ? `Low · ${i.stock} left` : s.label;
  return (
    <div className="flex flex-col items-start gap-0.5">
      <span
        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full t-meta font-medium ${s.cls}`}
      >
        <i className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
        {label}
      </span>
      {i.poNote && <span className="t-meta text-text-muted">{i.poNote}</span>}
    </div>
  );
}

/** Dropdown that filters by one value; first entry is "All …". */
function FilterMenu({
  label,
  all,
  options,
  value,
  onChange,
}: {
  label: string;
  all: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <Menu
      label={label}
      align="left"
      triggerClassName={`${btnSoft} w-full justify-between`}
      trigger={
        <>
          <span className="truncate">{value || all}</span>
          <Icon
            name="expand_more"
            className="text-[16px] text-text-muted shrink-0"
          />
        </>
      }
      items={[all, ...options].map((o, i) => ({
        label: o,
        checked: (i === 0 ? "" : o) === value,
        onSelect: () => onChange(i === 0 ? "" : o),
      }))}
    />
  );
}

export function ItemsScreen({
  onNew,
  onEdit,
}: {
  onNew: () => void;
  onEdit: (item: Item) => void;
}) {
  const { toast } = useToast();
  const items = useItems();
  const [tab, setTab] = useState<Tab>("all");
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [vendor, setVendor] = useState("");
  const [warehouse, setWarehouse] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [banner, setBanner] = useState(true);
  const [pageSize, setPageSize] = useState(25);
  const [runKey, setRunKey] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        search.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const counts = useMemo(
    () => ({
      all: items.filter((i) => i.active).length,
      goods: items.filter((i) => i.active && i.type === "goods").length,
      service: items.filter((i) => i.active && i.type === "service").length,
      low: items.filter(
        (i) => i.active && ["low", "out"].includes(stockState(i)),
      ).length,
      inactive: items.filter((i) => !i.active).length,
    }),
    [items],
  );

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return items.filter((i) => {
      if (tab === "inactive" ? i.active : !i.active) return false;
      if (tab === "goods" && i.type !== "goods") return false;
      if (tab === "service" && i.type !== "service") return false;
      if (tab === "low" && !["low", "out"].includes(stockState(i)))
        return false;
      if (category && i.category !== category) return false;
      if (vendor && i.vendor !== vendor) return false;
      if (warehouse && i.warehouse !== warehouse) return false;
      return (
        !needle ||
        `${i.name} ${i.sku} ${i.vendor}`.toLowerCase().includes(needle)
      );
    });
  }, [items, tab, q, category, vendor, warehouse]);

  const visibleSel = rows.filter((r) => selected.has(r.id));
  const allOn = rows.length > 0 && visibleSel.length === rows.length;
  const someOn = visibleSel.length > 0 && !allOn;
  const master = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (master.current) master.current.indeterminate = someOn;
  }, [someOn]);

  const toggle = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  const toggleAll = (on: boolean) =>
    setSelected(on ? new Set(rows.map((r) => r.id)) : new Set());
  const refresh = () => {
    setRunKey((n) => n + 1);
    toast("Inventory refreshed");
  };
  const activeFilters = [category, vendor, warehouse].filter(Boolean).length;

  const rowMenu = (i: Item): MenuItem[] => [
    { label: "Edit item", icon: "edit", onSelect: () => onEdit(i) },
    {
      label: "Adjust stock",
      icon: "tune",
      onSelect: () => toast(`Stock adjustment opened for ${i.sku}`),
    },
    ...(i.type === "goods" ?
      [
        {
          label:
            stockState(i) === "ok" ? "Create purchase order"
            : i.poNote ? "Track purchase order"
            : "Order from vendor",
          icon: "local_shipping",
          onSelect: () =>
            toast(
              i.poNote ?
                `${i.poNote.split(" ")[0]} tracking opened`
              : `Draft PO created for ${i.vendor}`,
            ),
        },
      ]
    : []),
    {
      label: "Duplicate",
      icon: "content_copy",
      onSelect: () => {
        upsertItem({
          ...i,
          id: `i${Date.now()}`,
          name: `${i.name} (copy)`,
          sku: `${i.sku}-C`,
        });
        toast("Item duplicated");
      },
    },
    {
      label: i.active ? "Mark inactive" : "Mark active",
      icon: "block",
      divider: true,
      danger: i.active,
      onSelect: () => {
        patchItems([i.id], { active: !i.active });
        toast(`${i.name} marked ${i.active ? "inactive" : "active"}`);
      },
    },
  ];

  const bulk = (what: string) => {
    toast(`${what} · ${selected.size} item${selected.size > 1 ? "s" : ""}`);
  };

  const stockCell = (i: Item) =>
    i.stock === null ?
      <span className="text-text-subtle">—</span>
    : <div className="flex flex-col gap-1 min-w-[88px]">
        <span className="font-medium text-text-primary tabular-nums">
          {i.stock} <span className="text-text-muted font-normal">units</span>
        </span>
        <span className="h-1 rounded-full bg-surface-container overflow-hidden">
          <i
            className={`growx block h-full rounded-full ${
              stockState(i) === "ok" ? "bg-text-primary"
              : stockState(i) === "low" ? "bg-amber-500"
              : "bg-error"
            }`}
            style={{
              width: `${Math.min(100, (i.stock / Math.max(1, (i.reorder ?? 1) * 2)) * 100)}%`,
            }}
          />
        </span>
        <span className="t-meta text-text-muted">Reorder at {i.reorder}</span>
      </div>;

  const margin = (i: Item) => Math.round(((i.price - i.cost) / i.price) * 100);
  const filterKey = `${tab}${q}${category}${vendor}${warehouse}`;
  const tabOptions: { id: Tab; label: string }[] = [
    { id: "all", label: `All ${counts.all}` },
    { id: "goods", label: `Goods ${counts.goods}` },
    { id: "service", label: `Services ${counts.service}` },
    { id: "low", label: `Low stock ${counts.low}` },
    { id: "inactive", label: `Inactive ${counts.inactive}` },
  ];
  const pickTab = (t: Tab) => {
    setTab(t);
    setSelected(new Set());
  };

  /* Phone layout: mirrors the invoice ListScreen (title card, metrics, actions, one list card) */
  const mobile = (
    <section
      className="lg:hidden px-4 pt-4"
      style={{ paddingBottom: "calc(2rem + var(--safe-b))" }}
    >
      <div className="w-full min-h-[48px] flex items-center gap-2 px-4 rounded-xl bg-white shadow-sm">
        <span className="t-h2 text-text-primary truncate">Items</span>
        <span className="t-meta px-2 py-0.5 rounded-full bg-surface-container">
          {counts.all}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-3">
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="t-meta uppercase tracking-wider text-text-subtle">
            Active
          </p>
          <p className="t-h2 text-text-primary mt-1">{counts.all}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="t-meta uppercase tracking-wider text-text-subtle">
            Low stock
          </p>
          <p className="t-h2 text-error mt-1">{counts.low}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 mt-3">
        <button
          type="button"
          className="btn btn-primary flex-1"
          onClick={onNew}
        >
          <Icon name="add" className="text-[20px]" />
          New Item
        </button>
        <button
          type="button"
          className="btn btn-ghost w-12 !px-0"
          aria-label="Import"
          onClick={() => toast("Import wizard opened")}
        >
          <Icon name="upload" className="text-[20px] text-text-subtle" />
        </button>
        <button
          type="button"
          className="btn btn-ghost w-12 !px-0"
          aria-label="Export"
          onClick={() => toast("Exporting items…")}
        >
          <Icon name="download" className="text-[20px] text-text-subtle" />
        </button>
        <Menu
          label="More actions"
          triggerClassName="btn btn-ghost w-12 !px-0"
          trigger={<Icon name="more_horiz" className="text-[20px]" />}
          items={[
            {
              label: "Adjust stock",
              icon: "tune",
              onSelect: () => toast("Bulk stock adjustment opened"),
            },
            { label: "Refresh", icon: "refresh", onSelect: refresh },
          ]}
        />
      </div>

      <div className="mt-4 bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="p-3 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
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
                placeholder="Search items"
                className="w-full min-h-[48px] bg-surface-container-low rounded-lg pl-10 pr-3 field text-text-primary placeholder:text-text-subtle outline-none focus:bg-white focus:ring-2 focus:ring-focus-ring/30"
              />
            </div>
            <button
              type="button"
              aria-label="More filters"
              aria-expanded={showFilters}
              onClick={() => setShowFilters((v) => !v)}
              className={`tap flex items-center justify-center rounded-lg pressable ${showFilters || activeFilters > 0 ? "bg-inverse-surface text-white" : "bg-surface-container-low text-text-muted"}`}
            >
              <Icon name="filter_list" className="text-[20px]" />
            </button>
          </div>

          {showFilters && (
            <div className="pop grid grid-cols-3 gap-2">
              <FilterMenu
                label="Category"
                all="Category"
                options={CATEGORIES}
                value={category}
                onChange={setCategory}
              />
              <FilterMenu
                label="Preferred vendor"
                all="Vendor"
                options={VENDORS}
                value={vendor}
                onChange={setVendor}
              />
              <FilterMenu
                label="Warehouse"
                all="Warehouse"
                options={WAREHOUSES}
                value={warehouse}
                onChange={setWarehouse}
              />
            </div>
          )}

          <div
            className="scroll-x flex items-center gap-2 -mx-3 px-3"
            role="tablist"
            aria-label="Filter by type"
          >
            {tabOptions.map((o) => (
              <button
                key={o.id}
                type="button"
                role="tab"
                aria-selected={tab === o.id}
                className={`pill ${tab === o.id ? "active" : ""}`}
                onClick={() => pickTab(o.id)}
              >
                {o.label}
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
              onChange={(e) => toggleAll(e.target.checked)}
            />
            <span className="t-meta uppercase tracking-wider text-text-muted pl-2">
              Select all
            </span>
          </label>
          {visibleSel.length > 0 ?
            <span className="flex items-center gap-1 pr-1">
              <span className="t-cap text-text-muted">
                {visibleSel.length} selected
              </span>
              <Menu
                label="Bulk actions"
                triggerClassName={iconBtn}
                trigger={<Icon name="more_horiz" className="text-[18px]" />}
                items={[
                  {
                    label: "Create purchase order",
                    icon: "local_shipping",
                    onSelect: () => bulk("Purchase order drafted"),
                  },
                  {
                    label: "Bulk price update",
                    icon: "payments",
                    onSelect: () => bulk("Price update opened"),
                  },
                  {
                    label: "Assign warehouse",
                    icon: "warehouse",
                    onSelect: () => bulk("Warehouse assignment opened"),
                  },
                  {
                    label: "Mark inactive",
                    icon: "block",
                    danger: true,
                    divider: true,
                    onSelect: () => {
                      patchItems(
                        visibleSel.map((r) => r.id),
                        { active: false },
                      );
                      setSelected(new Set());
                      toast("Marked inactive");
                    },
                  },
                ]}
              />
            </span>
          : <span className="t-cap text-text-muted pr-2">
              Showing {rows.length} of 142
            </span>
          }
        </div>

        <ul
          key={`${filterKey}m`}
          className="divide-y divide-surface-container-low"
        >
          {rows.map((i) => (
            <li key={i.id} className="px-3 py-3 flex gap-3 items-start">
              <input
                type="checkbox"
                aria-label={`Select ${i.name}`}
                checked={selected.has(i.id)}
                onChange={() => toggle(i.id)}
                className="mt-1 w-5 h-5 accent-black shrink-0"
              />
              <div className="flex-1 min-w-0 flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div
                    className="min-w-0 flex-1 cursor-pointer"
                    role="button"
                    tabIndex={0}
                    onClick={() => onEdit(i)}
                    onKeyDown={(e) => e.key === "Enter" && onEdit(i)}
                  >
                    <p className="t-label truncate">{i.name}</p>
                    <p className="t-cap text-text-muted font-mono">{i.sku}</p>
                  </div>
                  <Menu
                    label={`Actions for ${i.sku}`}
                    triggerClassName={`${iconBtn} -mt-2 -mr-2`}
                    trigger={<Icon name="more_vert" className="text-[18px]" />}
                    items={rowMenu(i)}
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge i={i} />
                  <span className="t-label font-mono">
                    {formatMoney(i.price)}
                    <span className="text-text-subtle t-cap font-sans">
                      {" "}
                      / {i.unit}
                    </span>
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>

        {rows.length === 0 && (
          <p className="p-6 text-center t-cap text-text-muted">
            No items match this view.
          </p>
        )}

        <div className="p-2 bg-surface-container-low/70 flex items-center justify-between">
          <span className="t-cap text-text-muted pl-2">Page 1 of 21</span>
          <div className="flex items-center">
            <button
              type="button"
              className="tap flex items-center justify-center rounded-lg opacity-40"
              disabled
              aria-label="Previous page"
            >
              <Icon name="chevron_left" />
            </button>
            <button
              type="button"
              className="tap flex items-center justify-center rounded-lg pressable"
              aria-label="Next page"
            >
              <Icon name="chevron_right" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );

  return (
    <div key={runKey} className="lg:h-full">
      {mobile}
      <div className="hidden lg:block h-full overflow-y-auto pane bg-surface">
        <div className="sticky top-0 z-30 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
          <div className="max-w-[2024px] mx-auto px-4 lg:px-6 py-3 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 t-cap text-text-muted">
                <span>Items</span>
                <span>/</span>
                <span className="text-text-primary font-medium">
                  Goods &amp; Services
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-1 pl-0">
                <h1 className="t-h2 text-text-primary tracking-tight">
                  Items &amp; Inventory
                </h1>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-surface-container-low text-text-muted t-cap">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2e7d32]" />
                  {counts.all} active
                </span>
                <span className="t-meta px-2 py-0.5 rounded-full bg-surface-container-high text-text-primary">
                  FIFO
                </span>
                <span className="t-meta px-2 py-0.5 rounded-full bg-surface-container-high text-text-primary">
                  USD ($)
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Menu
                label="More item actions"
                triggerClassName={btnSoft}
                trigger={
                  <>
                    <Icon name="swap_vert" className="text-[18px]" />
                    Manage
                    <Icon
                      name="expand_more"
                      className="text-[16px] text-text-muted"
                    />
                  </>
                }
                items={[
                  {
                    label: "Import items (CSV)",
                    icon: "upload",
                    onSelect: () => toast("Import wizard opened"),
                  },
                  {
                    label: "Export items",
                    icon: "download",
                    hint: "CSV",
                    onSelect: () => toast("Exporting 142 items…"),
                  },
                  {
                    label: "Adjust stock",
                    icon: "tune",
                    divider: true,
                    onSelect: () => toast("Bulk stock adjustment opened"),
                  },
                  { label: "Refresh", icon: "refresh", onSelect: refresh },
                ]}
              />
              <button
                type="button"
                className={`${btnPrimary} flex-1 lg:flex-none`}
                onClick={onNew}
              >
                <Icon name="add" className="text-[18px]" />
                New Item
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-[2024px] mx-auto px-4 lg:px-6 py-4 lg:py-6 flex flex-col gap-4 pb-10">
          {/* Stock alert banner */}
          <div className="fold" data-open={banner}>
            <div>
              <div className="rounded-xl bg-white p-3 sm:p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                    <Icon name="inventory" className="text-[20px]" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="t-label text-text-primary">
                        NVMe Enterprise Storage Blade 8TB is down to 3 units
                      </span>
                      <span className="t-meta px-2 py-0.5 rounded bg-surface-container-high font-semibold">
                        PO-9942
                      </span>
                    </div>
                    <p className="t-cap text-text-muted mt-0.5">
                      Draft purchase order is ready for San Jose DC.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    className={`${btnQuiet} !min-h-9`}
                    onClick={() => setBanner(false)}
                  >
                    Dismiss
                  </button>
                  <button
                    type="button"
                    className={`${btnPrimary} !min-h-9`}
                    onClick={() => {
                      toast("PO-9942 opened for review");
                      setBanner(false);
                    }}
                  >
                    Review PO
                    <Icon name="arrow_forward" className="text-[14px]" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white shadow-[0_4px_24px_rgba(0,0,0,0.06)] border border-border-hairline overflow-hidden">
            {/* Filters */}
            <section className="p-4 sm:p-6 lg:p-8 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border-hairline/70">
                <SectionTitle icon="inventory_2">Catalog</SectionTitle>
                <div className="overflow-x-auto -mx-4 px-4 lg:mx-0 lg:px-0 [scrollbar-width:none]">
                  <Seg<Tab>
                    label="Item view"
                    value={tab}
                    onChange={pickTab}
                    options={tabOptions}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                <label className="md:col-span-5 flex items-center gap-2 min-h-11 lg:min-h-10 px-3 rounded-lg bg-surface-container-low focus-within:bg-white focus-within:ring-2 focus-within:ring-focus-ring/30 transition-all">
                  <Icon
                    name="search"
                    className="text-[18px] text-text-subtle"
                  />
                  <input
                    ref={search}
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    type="search"
                    placeholder="Search name, SKU or vendor"
                    className="flex-1 min-w-0 bg-transparent outline-none field placeholder:text-text-subtle"
                  />
                  <kbd className="hidden lg:inline t-meta text-text-subtle bg-surface-container px-1.5 py-0.5 rounded font-mono">
                    ⌘K
                  </kbd>
                </label>
                <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <FilterMenu
                    label="Category"
                    all="All categories"
                    options={CATEGORIES}
                    value={category}
                    onChange={setCategory}
                  />
                  <FilterMenu
                    label="Preferred vendor"
                    all="All vendors"
                    options={VENDORS}
                    value={vendor}
                    onChange={setVendor}
                  />
                  <FilterMenu
                    label="Warehouse"
                    all="All warehouses"
                    options={WAREHOUSES}
                    value={warehouse}
                    onChange={setWarehouse}
                  />
                </div>
              </div>
              {activeFilters > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setCategory("");
                    setVendor("");
                    setWarehouse("");
                  }}
                  className="pop self-start t-cap text-text-muted hover:text-text-primary inline-flex items-center gap-1 min-h-8"
                >
                  <Icon name="close" className="text-[14px]" />
                  Clear {activeFilters} filter{activeFilters > 1 ? "s" : ""}
                </button>
              )}

              {/* Bulk bar */}
              <div className="fold" data-open={visibleSel.length > 0}>
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-lg bg-inverse-surface text-white">
                    <span className="t-label">
                      {visibleSel.length} selected
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => bulk("Purchase order drafted")}
                        className="min-h-10 lg:min-h-8 px-3 rounded-md bg-white text-text-primary t-label"
                      >
                        Create purchase order
                      </button>
                      <Menu
                        label="More bulk actions"
                        triggerClassName="min-h-10 min-w-10 lg:min-h-8 lg:min-w-8 inline-flex items-center justify-center rounded-md hover:bg-white/15 transition-colors"
                        trigger={
                          <Icon name="more_horiz" className="text-[18px]" />
                        }
                        items={[
                          {
                            label: "Bulk price update",
                            icon: "payments",
                            onSelect: () => bulk("Price update opened"),
                          },
                          {
                            label: "Assign warehouse",
                            icon: "warehouse",
                            onSelect: () => bulk("Warehouse assignment opened"),
                          },
                          {
                            label: "Mark inactive",
                            icon: "block",
                            danger: true,
                            divider: true,
                            onSelect: () => {
                              patchItems(
                                visibleSel.map((r) => r.id),
                                { active: false },
                              );
                              setSelected(new Set());
                              toast("Marked inactive");
                            },
                          },
                        ]}
                      />
                      <button
                        type="button"
                        onClick={() => setSelected(new Set())}
                        className="min-h-10 lg:min-h-8 px-3 rounded-md text-white/80 hover:text-white t-cap transition-colors"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* ≥ md: table */}
            <div className="hidden md:block overflow-x-auto border-t border-border-hairline">
              <table className="w-full text-left t-cap">
                <thead className="bg-surface-container-low text-text-subtle uppercase tracking-wider t-meta">
                  <tr>
                    <th className="py-2.5 pl-4 lg:pl-8 pr-2 w-10">
                      <input
                        ref={master}
                        type="checkbox"
                        aria-label="Select all"
                        checked={allOn}
                        onChange={(e) => toggleAll(e.target.checked)}
                        className="w-4 h-4 accent-[#0A0A0B] cursor-pointer"
                      />
                    </th>
                    <th className="py-2.5 px-3 font-medium">Item</th>
                    <th className="py-2.5 px-3 font-medium hidden xl:table-cell">
                      Category
                    </th>
                    <th className="py-2.5 px-3 font-medium text-right">
                      Price / Cost
                    </th>
                    <th className="py-2.5 px-3 font-medium">Stock</th>
                    <th className="py-2.5 px-3 font-medium">Status</th>
                    <th className="py-2.5 pl-3 pr-4 lg:pr-8 w-14">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody
                  key={filterKey}
                  className="text-text-primary divide-y divide-border-hairline"
                >
                  {rows.map((i) => (
                    <tr
                      key={i.id}
                      onDoubleClick={() => onEdit(i)}
                      className={`transition-colors hover:bg-surface-hover/40 ${selected.has(i.id) ? "bg-surface-container-low/80" : ""} ${stockState(i) === "low" && i.active ? "shadow-[inset_3px_0_0_#f59e0b]" : ""}`}
                    >
                      <td className="py-3 pl-4 lg:pl-8 pr-2">
                        <input
                          type="checkbox"
                          aria-label={`Select ${i.name}`}
                          checked={selected.has(i.id)}
                          onChange={() => toggle(i.id)}
                          className="w-4 h-4 accent-[#0A0A0B] cursor-pointer"
                        />
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex flex-col">
                          <span className="t-label">{i.name}</span>
                          <span className="t-cap text-text-muted">
                            <span className="font-mono">{i.sku}</span> ·{" "}
                            {i.type === "goods" ? "Goods" : "Service"}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3 hidden xl:table-cell t-cap text-text-muted">
                        {i.category}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="font-medium font-mono">
                          {formatMoney(i.price)}
                          <span className="text-text-subtle t-cap font-sans">
                            {" "}
                            / {i.unit}
                          </span>
                        </div>
                        <div className="t-cap text-text-muted font-mono">
                          {formatMoney(i.cost)} · {margin(i)}% margin
                        </div>
                      </td>
                      <td className="py-3 px-3 t-cap">{stockCell(i)}</td>
                      <td className="py-3 px-3">
                        <StatusBadge i={i} />
                      </td>
                      <td className="py-2 pl-3 pr-4 lg:pr-8 text-right">
                        <Menu
                          label={`Actions for ${i.sku}`}
                          triggerClassName={iconBtn}
                          trigger={
                            <Icon name="more_vert" className="text-[18px]" />
                          }
                          items={rowMenu(i)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {rows.length === 0 && (
              <div className="pop py-14 px-6 text-center border-t border-border-hairline">
                <span className="mx-auto w-11 h-11 rounded-full bg-surface-container flex items-center justify-center text-text-muted">
                  <Icon name="search" className="text-[20px]" />
                </span>
                <p className="mt-3 t-label">No items match</p>
                <p className="t-cap text-text-muted">
                  Try another view or clear the filters.
                </p>
              </div>
            )}

            <div className="px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3 bg-surface-container-low border-t border-border-hairline t-cap text-text-muted">
              <span>
                Showing <b className="text-text-primary">{rows.length}</b> of{" "}
                <b className="text-text-primary">142</b> items
              </span>
              <div className="flex items-center gap-3">
                <Menu
                  label="Rows per page"
                  align="right"
                  triggerClassName="inline-flex items-center gap-1 min-h-9 text-text-primary font-medium"
                  trigger={
                    <>
                      {pageSize} / page
                      <Icon
                        name="expand_more"
                        className="text-[14px] text-text-muted"
                      />
                    </>
                  }
                  items={[25, 50, 100].map((n) => ({
                    label: `${n} per page`,
                    checked: n === pageSize,
                    onSelect: () => setPageSize(n),
                  }))}
                />
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled
                    aria-label="Previous page"
                    className="min-h-9 min-w-9 inline-flex items-center justify-center rounded-lg bg-white text-text-subtle opacity-60"
                  >
                    <Icon name="chevron_left" className="text-[16px]" />
                  </button>
                  <span className="px-1 font-medium text-text-primary">
                    1 / 21
                  </span>
                  <button
                    type="button"
                    aria-label="Next page"
                    className="min-h-9 min-w-9 inline-flex items-center justify-center rounded-lg bg-white shadow-sm hover:bg-surface-hover transition-colors"
                  >
                    <Icon name="chevron_right" className="text-[16px]" />
                  </button>
                </div>
              </div>
            </div>

            {/* Insights */}
            <section className="p-4 sm:p-6 lg:p-8 border-t border-border-hairline bg-surface/40">
              <div className="pb-3 mb-4 border-b border-border-hairline/70">
                <SectionTitle icon="query_stats">
                  Inventory insights
                </SectionTitle>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="rounded-xl bg-surface-container-low/60 p-4 border border-border-hairline/80 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <span className="t-meta uppercase tracking-wider text-text-muted font-semibold">
                      Stock by location
                    </span>
                    <Icon
                      name="warehouse"
                      className="text-[18px] text-text-muted"
                    />
                  </div>
                  <div className="space-y-3.5">
                    {[
                      ["Silicon Valley DC", 68, 233138],
                      ["Austin Hub", 24, 82284],
                      ["Transit & customs", 8, 27428],
                    ].map(([n, p, v], k) => (
                      <div key={n as string}>
                        <div className="flex justify-between t-cap mb-1.5">
                          <span className="font-medium">{n}</span>
                          <span className="text-text-muted font-mono">
                            {p}% · {formatMoney(v as number).replace(".00", "")}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-white overflow-hidden">
                          <i
                            className={`growx block h-full rounded-full ${k === 2 ? "bg-text-subtle" : "bg-text-primary"}`}
                            style={{
                              width: `${p}%`,
                              animationDelay: `${0.3 + k * 0.1}s`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-xl bg-surface-container-low/60 p-4 border border-border-hairline/80 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <span className="t-meta uppercase tracking-wider text-text-muted font-semibold">
                      Costing standard
                    </span>
                    <span className="t-meta px-2 py-0.5 rounded-full bg-white font-mono">
                      FIFO
                    </span>
                  </div>
                  <div>
                    <h3 className="t-title text-text-primary font-semibold">
                      First-in, first-out
                    </h3>
                    <p className="t-cap text-text-muted mt-1 leading-relaxed">
                      Layers are consumed by arrival date. Turns average 28 days
                      with no dead-stock write-downs this fiscal year.
                    </p>
                  </div>
                  <div className="mt-auto bg-white border border-border-hairline/70 rounded-lg px-4 py-3 flex items-center justify-between">
                    <div>
                      <p className="t-meta text-text-muted uppercase tracking-wider">
                        Unrealized margin
                      </p>
                      <p className="t-label font-semibold">39.4% average</p>
                    </div>
                    <Icon name="query_stats" className="text-[20px]" />
                  </div>
                </div>
                <div className="rounded-xl bg-surface-container-low/60 p-4 border border-border-hairline/80 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <span className="t-meta uppercase tracking-wider text-text-muted font-semibold">
                      Procurement
                    </span>
                    <Icon
                      name="sync_alt"
                      className="text-[18px] text-text-muted"
                    />
                  </div>
                  <div>
                    <h3 className="t-title text-text-primary font-semibold">
                      4 PO drafts ready
                    </h3>
                    <p className="t-cap text-text-muted mt-1">
                      Created when stock fell below safety thresholds in Silicon
                      Valley and Austin.
                    </p>
                  </div>
                  <div className="mt-auto flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toast("4 purchase orders authorized")}
                      className={`${btnPrimary} flex-1`}
                    >
                      Authorize all
                    </button>
                    <button
                      type="button"
                      onClick={() => toast("Audit trail opened")}
                      className={btnSoft}
                    >
                      Audit
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
