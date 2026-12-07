import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Field, Input, Select } from "../../components/fields";
import { Icon } from "../../components/Icon";
import { Seg } from "../../components/Seg";
import { useToast } from "../../components/Toast";
import { useCountUp } from "../../hooks/useCountUp";
import { formatMoney } from "../../lib/motion";
import {
  CATEGORIES,
  WAREHOUSES,
  type Item,
  type ItemType,
} from "../../data/items";
import { upsertItem } from "../../store/itemStore";

/**
 * Create / edit item document. Same shell as NewBillScreen: sticky header with
 * breadcrumb + actions, one rounded card of sections, mobile bottom action bar,
 * and history-backed navigation.
 */

const NAV_KEY = "new-item";

const btnQuiet = "btn btn-ghost";
const btnSoft = "btn btn-ghost";
const btnPrimary = "btn btn-primary disabled:opacity-90";
const textarea =
  "w-full min-h-11 px-3 py-3 h-auto resize-y rounded-lg bg-surface-container-low text-text-primary field outline-none focus:bg-white focus:ring-2 focus:ring-focus-ring/30";

const num = (s: string) => {
  const n = parseFloat(s.replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
};

interface Form {
  type: ItemType;
  name: string;
  sku: string;
  barcode: string;
  unit: string;
  category: string;
  price: string;
  salesAccount: string;
  tax: string;
  salesDesc: string;
  cost: string;
  expenseAccount: string;
  vendor: string;
  purchaseDesc: string;
  track: boolean;
  assetAccount: string;
  opening: string;
  asOf: string;
  warehouse: string;
  reorder: string;
  reorderQty: string;
  autoPO: boolean;
  dims: string;
  weight: string;
  alert: string;
  active: boolean;
}

const blank = (): Form => ({
  type: "goods",
  name: "",
  sku: "",
  barcode: "",
  unit: "units",
  category: CATEGORIES[0],
  price: "",
  salesAccount: "4010",
  tax: "tax_ca",
  salesDesc: "",
  cost: "",
  expenseAccount: "5010",
  vendor: "Apex Hardware Distributing",
  purchaseDesc: "",
  track: true,
  assetAccount: "1410",
  opening: "0",
  asOf: "Nov 15, 2024",
  warehouse: WAREHOUSES[0],
  reorder: "10",
  reorderQty: "50",
  autoPO: true,
  dims: "",
  weight: "",
  alert: "Notify inventory manager by email when stock reaches 5 units",
  active: true,
});

const fromItem = (i: Item): Form => ({
  ...blank(),
  type: i.type,
  name: i.name,
  sku: i.sku,
  category: i.category,
  unit: i.type === "service" ? "hours" : "units",
  price: i.price.toFixed(2),
  cost: i.cost.toFixed(2),
  vendor: i.vendor || "Apex Hardware Distributing",
  warehouse: i.warehouse || WAREHOUSES[0],
  track: i.stock !== null,
  opening: String(i.stock ?? 0),
  reorder: String(i.reorder ?? 10),
  active: i.active,
});

const UNIT_LABEL: Record<string, string> = {
  units: "unit",
  hours: "hr",
  months: "mo",
  boxes: "box",
  kg: "kg",
};

function SectionTitle({
  icon,
  title,
  sub,
}: {
  icon: string;
  title: string;
  sub?: string;
}) {
  return (
    <div className="flex items-center gap-2 min-w-0">
      <Icon name={icon} className="text-[20px] text-text-muted shrink-0" />
      <div className="min-w-0">
        <h2 className="t-title text-text-primary font-semibold truncate">
          {title}
        </h2>
        {sub && <p className="t-cap text-text-muted truncate">{sub}</p>}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  children,
}: {
  label: string;
  value?: number;
  children?: React.ReactNode;
}) {
  const v = useCountUp(value ?? 0, 0, 500);
  return (
    <div className="flex flex-col gap-1 min-w-0">
      <span className="t-meta uppercase tracking-wider text-text-muted">
        {label}
      </span>
      <span className="text-[22px] leading-7 font-semibold tracking-tight text-text-primary tabular-nums truncate">
        {children ?? formatMoney(v)}
      </span>
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  icon,
  title,
  detail,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  icon: string;
  title: string;
  detail: string;
}) {
  return (
    <label className="flex items-start gap-3 cursor-pointer">
      <Icon name={icon} className="text-[18px] text-text-muted mt-0.5" />
      <span className="flex-1 min-w-0">
        <span className="t-label block">{title}</span>
        <span className="t-cap text-text-muted block">{detail}</span>
      </span>
      <input
        type="checkbox"
        className="mt-1 w-4 h-4 accent-[#0A0A0B]"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
    </label>
  );
}

export function NewItemScreen({
  item,
  onDone,
}: {
  item?: Item;
  onDone: () => void;
}) {
  const { toast } = useToast();
  const editing = !!item;
  const [f, setF] = useState<Form>(() => (item ? fromItem(item) : blank()));
  const [errors, setErrors] = useState<
    Partial<Record<"name" | "sku" | "price" | "cost", string>>
  >({});
  const [notice, setNotice] = useState(true);
  const [phase, setPhase] = useState<"idle" | "saving" | "saved">("idle");
  const rootRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setF((s) => ({ ...s, [k]: v }));
    if (k in errors) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const profit = num(f.price) - num(f.cost);
  const margin = num(f.price) > 0 ? (profit / num(f.price)) * 100 : 0;
  const markup = num(f.cost) > 0 ? num(f.price) / num(f.cost) : 0;
  const goods = f.type === "goods";
  const inventoryOpen = goods && f.track;
  const unitWord = UNIT_LABEL[f.unit] ?? "unit";
  const marginV = useCountUp(Math.max(0, margin), 0, 500);

  const leave = () => {
    if (history.state?.v === NAV_KEY) history.back();
    else doneRef.current();
  };

  useEffect(() => {
    if (history.state?.v !== NAV_KEY) history.pushState({ v: NAV_KEY }, "");
    const onPop = () => doneRef.current();
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const validate = () => {
    const e: typeof errors = {};
    if (!f.name.trim()) e.name = "Give the item a name";
    if (!f.sku.trim()) e.sku = "SKU is required";
    if (num(f.price) <= 0) e.price = "Enter a selling price";
    if (f.cost.trim() === "") e.cost = "Enter a cost price";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const build = (): Item => ({
    id: item?.id ?? `i${Date.now()}`,
    name: f.name.trim(),
    sku: f.sku.trim(),
    type: f.type,
    category: f.category,
    vendor: f.vendor,
    warehouse: goods ? f.warehouse : "",
    price: num(f.price),
    unit:
      goods ? unitWord
      : f.unit === "hours" ? "hr"
      : "unit",
    cost: num(f.cost),
    stock: inventoryOpen ? num(f.opening) : null,
    reorder: inventoryOpen ? num(f.reorder) : null,
    active: f.active,
  });

  const save = (mode: "save" | "another") => {
    if (phase !== "idle") return;
    if (!validate()) {
      toast("Fix the highlighted fields");
      return;
    }
    setPhase("saving");
    window.setTimeout(() => {
      upsertItem(build());
      setPhase("saved");
      toast(
        `${f.name.trim()} ${
          editing ? "updated"
          : !f.active ? "saved as inactive"
          : "created"
        }`,
      );
      window.setTimeout(() => {
        setPhase("idle");
        if (mode === "another") {
          setF(blank());
          nameRef.current?.focus();
          rootRef.current?.scrollTo({ top: 0, behavior: "smooth" });
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else leave();
      }, 450);
    }, 650);
  };

  const saveRef = useRef(save);
  saveRef.current = save;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveRef.current("save");
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const genSku = () =>
    set(
      "sku",
      `SKU-${goods ? "HW" : "SV"}-${Math.floor(1000 + Math.random() * 9000)}`,
    );

  const accounts = useMemo(
    () => ({
      sales: [
        ["4010", "Sales & Merchandise Income"],
        ["4020", "Consulting & Services Income"],
        ["4090", "Other Operating Revenue"],
      ],
      expense: [
        ["5010", "Cost of Goods Sold"],
        ["5020", "Hardware & Materials"],
        ["5030", "Cloud Hosting & Compute"],
      ],
    }),
    [],
  );

  const saveLabel =
    phase === "saving" ? "Saving…"
    : phase === "saved" ? "Saved"
    : "Save item";
  const saveIcon = phase === "saving" ? "progress_activity" : "check";

  return (
    <form
      ref={rootRef}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        save("save");
      }}
      className="lg:h-full lg:overflow-y-auto lg:pane bg-surface"
    >
      <div className="sticky top-0 z-30 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
        <div className="max-w-[2024px] mx-auto px-4 lg:px-6 py-3 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 t-cap text-text-muted">
              <button
                type="button"
                onClick={leave}
                className="lg:hidden -ml-2 min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg pressable"
                aria-label="Back to items"
              >
                <Icon
                  name="arrow_back"
                  className="text-[22px] text-text-primary"
                />
              </button>
              <button
                type="button"
                onClick={leave}
                className="hidden lg:inline hover:text-text-primary"
              >
                Items
              </button>
              <span className="hidden lg:inline">/</span>
              <button
                type="button"
                onClick={leave}
                className="hover:text-text-primary"
              >
                Goods &amp; Services
              </button>
              <span>/</span>
              <span className="text-text-primary font-medium">
                {editing ? "Edit Item" : "New Item"}
              </span>
              {f.sku && (
                <span className="t-meta px-1.5 py-0.5 rounded bg-surface-container font-mono">
                  {f.sku}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-1 pl-0">
              <h1 className="t-h2 text-text-primary tracking-tight">
                {editing ? f.name || "Edit Item" : "Create Item"}
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-surface-container-low text-text-muted t-cap">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2e7d32]" />
                {phase === "saved" ?
                  "Saved"
                : editing ?
                  "Editing"
                : "Draft"}
              </span>
              <span className="t-meta px-2 py-0.5 rounded-full bg-surface-container-high text-text-primary">
                {goods ? "Goods" : "Service"}
              </span>
              <span className="t-meta px-2 py-0.5 rounded-full bg-surface-container-high text-text-primary">
                USD ($)
              </span>
            </div>
          </div>
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <button type="button" className={btnQuiet} onClick={leave}>
              Cancel
            </button>
            {!editing && (
              <button
                type="button"
                className={btnSoft}
                disabled={phase !== "idle"}
                onClick={() => save("another")}
              >
                <Icon name="add" className="text-[18px]" />
                Save &amp; Add Another
              </button>
            )}
            <button
              type="submit"
              className={btnPrimary}
              disabled={phase !== "idle"}
            >
              <Icon
                name={saveIcon}
                className={`text-[18px] ${
                  phase === "saving" ? "spin"
                  : phase === "saved" ? "pop"
                  : ""
                }`}
              />
              {saveLabel}
              <kbd className="px-1.5 py-0.5 rounded text-[11px] bg-white/15 font-mono">
                ⌘S
              </kbd>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[2024px] mx-auto px-4 lg:px-6 py-4 lg:py-6 flex flex-col gap-4 pb-28 lg:pb-10">
        <div className="fold" data-open={notice}>
          <div>
            <div className="rounded-xl bg-white p-3 sm:p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center shrink-0">
                  <Icon name="verified" className="text-[20px]" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="t-label text-text-primary">
                      GL match applied
                    </span>
                    <span className="t-meta px-2 py-0.5 rounded bg-surface-container-high font-semibold">
                      6120
                    </span>
                  </div>
                  <p className="t-cap text-text-muted mt-0.5">
                    Preferred vendor {f.vendor} assigned from GL category 6120
                    {goods ? ". Inventory tracking is on." : "."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Dismiss"
                onClick={() => setNotice(false)}
                className={`${btnSoft} !min-h-9 shrink-0`}
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white shadow-[0_4px_24px_rgba(0,0,0,0.06)] border border-border-hairline overflow-hidden">
          {/* Basic classification */}
          <section className="p-4 sm:p-6 lg:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-border-hairline/70">
              <SectionTitle
                icon="category"
                title="Basic classification"
                sub="Identity, unit, category and visual."
              />
              <div className="overflow-x-auto -mx-1 px-1 [scrollbar-width:none]">
                <Seg<ItemType>
                  label="Item type"
                  value={f.type}
                  onChange={(t) => {
                    set("type", t);
                    set("unit", t === "service" ? "hours" : "units");
                  }}
                  options={[
                    { id: "goods", label: "Goods", icon: "inventory_2" },
                    {
                      id: "service",
                      label: "Service",
                      icon: "design_services",
                    },
                  ]}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  className="sm:col-span-2"
                  label="Item name"
                  htmlFor="name"
                  required
                  hint={`${f.name.length}/120`}
                  error={errors.name}
                >
                  <Input
                    ref={nameRef}
                    id="name"
                    maxLength={120}
                    value={f.name}
                    invalid={!!errors.name}
                    placeholder="e.g. Edge Gateway Router X900"
                    onChange={(e) => set("name", e.target.value)}
                  />
                </Field>
                <Field label="SKU" htmlFor="sku" required error={errors.sku}>
                  <Input
                    id="sku"
                    value={f.sku}
                    invalid={!!errors.sku}
                    placeholder="SKU-HW-0000"
                    adorn={
                      <button
                        type="button"
                        onClick={genSku}
                        aria-label="Generate SKU"
                        className="pointer-events-auto -mr-2 min-h-9 min-w-9 inline-flex items-center justify-center rounded-md text-text-muted hover:text-text-primary hover:bg-surface-container"
                      >
                        <Icon name="autorenew" className="text-[16px]" />
                      </button>
                    }
                    onChange={(e) => set("sku", e.target.value)}
                  />
                </Field>
                <Field label="Barcode / UPC" htmlFor="barcode">
                  <Input
                    id="barcode"
                    value={f.barcode}
                    placeholder="079357318921"
                    adorn={
                      <Icon
                        name="barcode_scanner"
                        className="text-[18px] text-text-subtle"
                      />
                    }
                    onChange={(e) => set("barcode", e.target.value)}
                  />
                </Field>
                <Field label="Measurement unit" htmlFor="unit">
                  <Select
                    id="unit"
                    value={f.unit}
                    onChange={(e) => set("unit", e.target.value)}
                  >
                    <option value="units">Units (qty)</option>
                    <option value="hours">Hours (hrs)</option>
                    <option value="months">Months (mo)</option>
                    <option value="boxes">Boxes (bx)</option>
                    <option value="kg">Kilograms (kg)</option>
                  </Select>
                </Field>
                <Field label="Category" htmlFor="category">
                  <Select
                    id="category"
                    value={f.category}
                    onChange={(e) => set("category", e.target.value)}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </Select>
                </Field>
              </div>
              <div className="lg:col-span-4 flex flex-col gap-1">
                <span className="block t-cap font-medium text-text-muted">
                  Image or schematic
                </span>
                <label className="min-h-[170px] rounded-lg bg-surface-container-low/70 hover:bg-surface-container-low flex flex-col items-center justify-center gap-1 cursor-pointer px-3 py-6 text-center transition-colors">
                  <Icon
                    name="cloud_upload"
                    className="text-[22px] text-text-muted"
                  />
                  <span className="t-cap text-text-muted">
                    Drag a file here or{" "}
                    <span className="text-text-primary font-medium underline">
                      browse
                    </span>
                  </span>
                  <span className="t-meta text-text-muted">
                    PNG, JPG or PDF up to 15 MB
                  </span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="sr-only"
                    onChange={(e) => {
                      const n = e.target.files?.[0]?.name;
                      if (n) toast(`${n} attached`);
                    }}
                  />
                </label>
              </div>
            </div>
          </section>

          {/* Sales + purchase */}
          <section className="p-4 sm:p-6 lg:p-8 border-t border-border-hairline bg-surface/40">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-border-hairline/70">
                  <SectionTitle
                    icon="point_of_sale"
                    title="Sales information"
                    sub="Billing and revenue ledger."
                  />
                  <span className="t-meta px-2 py-0.5 rounded bg-surface-container shrink-0">
                    Accounts 4000+
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    label="Selling price (USD)"
                    htmlFor="price"
                    required
                    error={errors.price}
                  >
                    <Input
                      id="price"
                      inputMode="decimal"
                      adornLeft="$"
                      value={f.price}
                      invalid={!!errors.price}
                      placeholder="0.00"
                      onChange={(e) => set("price", e.target.value)}
                    />
                  </Field>
                  <Field label="Sales account" htmlFor="sales" required>
                    <Select
                      id="sales"
                      value={f.salesAccount}
                      onChange={(e) => set("salesAccount", e.target.value)}
                    >
                      {accounts.sales.map(([v, l]) => (
                        <option key={v} value={v}>
                          {v} · {l}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field
                    className="sm:col-span-2"
                    label="Tax preference"
                    htmlFor="tax"
                  >
                    <Select
                      id="tax"
                      value={f.tax}
                      onChange={(e) => set("tax", e.target.value)}
                    >
                      <option value="tax_ca">Taxable (California 8.25%)</option>
                      <option value="tax_exempt">
                        Tax exempt (reseller certificate)
                      </option>
                      <option value="tax_out_state">
                        Out of state (0.00%)
                      </option>
                    </Select>
                  </Field>
                  <Field
                    className="sm:col-span-2"
                    label="Sales description"
                    htmlFor="sd"
                    hint="Shown on invoices"
                  >
                    <textarea
                      id="sd"
                      rows={3}
                      className={textarea}
                      value={f.salesDesc}
                      onChange={(e) => set("salesDesc", e.target.value)}
                    />
                  </Field>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-border-hairline/70">
                  <SectionTitle
                    icon="shopping_cart_checkout"
                    title="Purchase information"
                    sub="Cost, expense account and vendor."
                  />
                  <span className="t-meta px-2 py-0.5 rounded bg-surface-container shrink-0">
                    Accounts 5000+
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    label="Cost price (USD)"
                    htmlFor="cost"
                    required
                    error={errors.cost}
                  >
                    <Input
                      id="cost"
                      inputMode="decimal"
                      adornLeft="$"
                      value={f.cost}
                      invalid={!!errors.cost}
                      placeholder="0.00"
                      onChange={(e) => set("cost", e.target.value)}
                    />
                  </Field>
                  <Field label="Expense account" htmlFor="exp" required>
                    <Select
                      id="exp"
                      value={f.expenseAccount}
                      onChange={(e) => set("expenseAccount", e.target.value)}
                    >
                      {accounts.expense.map(([v, l]) => (
                        <option key={v} value={v}>
                          {v} · {l}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field
                    className="sm:col-span-2"
                    label="Preferred vendor"
                    htmlFor="vendor"
                  >
                    <Select
                      id="vendor"
                      value={f.vendor}
                      onChange={(e) => set("vendor", e.target.value)}
                    >
                      {[
                        "Apex Hardware Distributing",
                        "Amazon Web Services",
                        "Cisco Systems US",
                        "Supermicro Tech",
                      ].map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field
                    className="sm:col-span-2"
                    label="Purchase description"
                    htmlFor="pd"
                    hint="Shown on purchase orders"
                  >
                    <textarea
                      id="pd"
                      rows={3}
                      className={textarea}
                      value={f.purchaseDesc}
                      onChange={(e) => set("purchaseDesc", e.target.value)}
                    />
                  </Field>
                </div>
              </div>
            </div>
          </section>

          {/* Live margin */}
          <section className="p-4 sm:p-6 lg:p-8 border-t border-border-hairline">
            <div className="rounded-xl bg-surface-container-low/60 p-4 border border-border-hairline/80 grid grid-cols-2 md:grid-cols-4 gap-4">
              <Stat
                label={`Gross profit / ${unitWord}`}
                value={Math.max(0, profit)}
              />
              <Stat label="Margin">
                <span className={margin < 0 ? "text-error" : ""}>
                  {marginV.toFixed(2)}%
                </span>
                <Icon
                  name="arrow_upward"
                  className={`inline ml-1 text-[16px] transition-transform duration-300 ${margin < 0 ? "rotate-180 text-error" : ""}`}
                />
              </Stat>
              <Stat label="Markup">
                {markup ? `${markup.toFixed(3)}x` : "—"}
              </Stat>
              <Stat label="Ledger rule">Auto GL-sync</Stat>
            </div>
          </section>

          {/* Inventory */}
          <section className="p-4 sm:p-6 lg:p-8 border-t border-border-hairline bg-surface/40">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-border-hairline/70">
              <SectionTitle
                icon="inventory"
                title="Inventory tracking & reorder"
                sub={
                  goods ?
                    "Stock valuation and automated purchase triggers."
                  : "Services are not stocked. Switch to Goods to track inventory."
                }
              />
              <label
                className={`flex items-center gap-2 px-3.5 min-h-11 lg:min-h-9 rounded-full bg-surface-container select-none transition-colors ${goods ? "cursor-pointer hover:bg-surface-hover" : "opacity-50"}`}
              >
                <input
                  type="checkbox"
                  disabled={!goods}
                  checked={inventoryOpen}
                  onChange={(e) => set("track", e.target.checked)}
                  className="w-4 h-4 accent-[#0A0A0B]"
                />
                <span className="t-label">Track inventory</span>
              </label>
            </div>
            <div className="fold" data-open={inventoryOpen}>
              <div>
                <div className="flex flex-col gap-5 pt-1">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Field label="Inventory asset account" htmlFor="ia">
                      <Select
                        id="ia"
                        value={f.assetAccount}
                        onChange={(e) => set("assetAccount", e.target.value)}
                      >
                        <option value="1410">1410 · Finished goods</option>
                        <option value="1420">1420 · Work in progress</option>
                        <option value="1430">1430 · Goods in transit</option>
                      </Select>
                    </Field>
                    <Field label="Opening stock" htmlFor="os">
                      <Input
                        id="os"
                        type="number"
                        min={0}
                        value={f.opening}
                        adorn="Units"
                        onChange={(e) => set("opening", e.target.value)}
                      />
                    </Field>
                    <Field label="Valuation as of" htmlFor="asof">
                      <Input
                        id="asof"
                        value={f.asOf}
                        onChange={(e) => set("asOf", e.target.value)}
                        adorn={
                          <Icon
                            name="calendar_month"
                            className="text-[16px] text-text-subtle"
                          />
                        }
                      />
                    </Field>
                    <Field label="Default warehouse" htmlFor="wh">
                      <Select
                        id="wh"
                        value={f.warehouse}
                        onChange={(e) => set("warehouse", e.target.value)}
                      >
                        {WAREHOUSES.map((w) => (
                          <option key={w}>{w}</option>
                        ))}
                      </Select>
                    </Field>
                    <Field
                      label="Reorder point"
                      htmlFor="rp"
                      hint="Low-stock alert"
                    >
                      <Input
                        id="rp"
                        type="number"
                        min={0}
                        value={f.reorder}
                        adorn="Units"
                        onChange={(e) => set("reorder", e.target.value)}
                      />
                    </Field>
                    <Field label="Standard reorder quantity" htmlFor="rq">
                      <Input
                        id="rq"
                        type="number"
                        min={0}
                        value={f.reorderQty}
                        adorn="Units"
                        onChange={(e) => set("reorderQty", e.target.value)}
                      />
                    </Field>
                  </div>
                  <div className="p-3 rounded-lg bg-surface-container-low/70 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <Check
                      checked={f.autoPO}
                      onChange={(v) => set("autoPO", v)}
                    >
                      <span className="block t-label">
                        Create a draft purchase order below {f.reorder || 0}{" "}
                        units
                      </span>
                      <span className="block t-cap text-text-muted">
                        Assigned to {f.vendor} on Net 30 terms.
                      </span>
                    </Check>
                    <span
                      className={`self-start t-meta uppercase px-2.5 py-1 rounded whitespace-nowrap transition-colors ${f.autoPO ? "bg-surface-container text-text-primary" : "bg-surface-container-low text-text-subtle"}`}
                    >
                      {f.autoPO ? "Workflow active" : "Workflow off"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Dimensions, alerts, status */}
          <section className="p-4 sm:p-6 lg:p-8 border-t border-border-hairline">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-border-hairline/70">
              <SectionTitle
                icon="local_shipping"
                title="Dimensions & alerts"
                sub="Freight metrics and escalation."
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <Field label="Dimensions (L × W × H)" htmlFor="dims">
                <Input
                  id="dims"
                  value={f.dims}
                  placeholder="14 x 10 x 2"
                  adorn="in"
                  onChange={(e) => set("dims", e.target.value)}
                />
              </Field>
              <Field label="Shipping weight" htmlFor="wt">
                <Input
                  id="wt"
                  inputMode="decimal"
                  value={f.weight}
                  placeholder="4.2"
                  adorn="lbs"
                  onChange={(e) => set("weight", e.target.value)}
                />
              </Field>
              <Field
                className="sm:col-span-2"
                label="Critical escalation alert"
                htmlFor="alert"
              >
                <Input
                  id="alert"
                  value={f.alert}
                  adorn={
                    <Icon name="notifications_active" className="text-[18px]" />
                  }
                  onChange={(e) => set("alert", e.target.value)}
                />
              </Field>
            </div>
            <div className="mt-4 p-3 rounded-lg bg-surface-container-low/70">
              <Toggle
                checked={f.active}
                onChange={(v) => set("active", v)}
                icon="toggle_on"
                title="Active item"
                detail="Inactive items stay in history but are hidden from new invoices and bills."
              />
            </div>
          </section>
        </div>

        <div className="rounded-xl bg-surface-container-low p-3 flex items-center gap-3">
          <Icon name="lock" className="text-[20px] text-[#2e7d32] shrink-0" />
          <p className="t-cap text-text-muted">
            Accounts follow US GAAP ASC 330 inventory classification.
          </p>
        </div>
      </div>

      <div
        className="lg:hidden fixed inset-x-0 bottom-0 z-30 bg-white/95 backdrop-blur border-t border-border-hairline px-4 py-3 flex items-center gap-2"
        style={{ paddingBottom: "calc(0.75rem + var(--safe-b))" }}
      >
        {!editing && (
          <button
            type="button"
            className={`${btnSoft} flex-1`}
            disabled={phase !== "idle"}
            onClick={() => save("another")}
          >
            Save &amp; add
          </button>
        )}
        <button
          type="submit"
          className={`${btnPrimary} ${editing ? "flex-1" : "flex-[1.4]"}`}
          disabled={phase !== "idle"}
        >
          <Icon
            name={saveIcon}
            className={`text-[18px] ${
              phase === "saving" ? "spin"
              : phase === "saved" ? "pop"
              : ""
            }`}
          />
          {saveLabel}
        </button>
      </div>
    </form>
  );
}
