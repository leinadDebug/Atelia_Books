import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon } from "../../components/Icon";
import {
  PRICE_TIERS,
  TAX_TREATMENTS,
  TERMS,
  type CustomerForm,
} from "../../data/customers";

/**
 * Create-customer document. Same page format as NewInvoiceScreen / NewBillScreen / NewItemScreen:
 * sticky solid header, one rounded card of bordered sections, 7/5 summary split, mobile action bar.
 * Replaces NewCustomerDrawer (the drawer was the only create flow that didn't match).
 */

const CUSTOMER_NUMBER = "CUST-0215";

const initial: CustomerForm = {
  type: "Business",
  firstName: "",
  lastName: "",
  companyName: "",
  displayName: "",
  email: "",
  phone: "",
  mobile: "",
  attention: "",
  street: "",
  city: "",
  state: "",
  postal: "",
  terms: "Net 30",
  creditLimit: "50000",
  priceTier: PRICE_TIERS[0],
  openingBalance: "",
  taxTreatment: TAX_TREATMENTS[0],
  taxId: "",
  portal: true,
};

const field =
  "w-full min-h-11 lg:min-h-10 px-3 rounded-lg bg-surface-container-low text-text-primary field outline-none focus:bg-white focus:ring-2 focus:ring-focus-ring/30";
const fieldError = "ring-2 ring-error/40 bg-error-container/20";
const btnQuiet =
  "min-h-11 lg:min-h-10 px-3.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-hover font-semibold text-[14px] inline-flex items-center justify-center gap-1.5 transition-colors";
const btnSoft =
  "min-h-11 lg:min-h-10 px-3.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-text-primary font-semibold text-[14px] inline-flex items-center justify-center gap-1.5 transition-colors";
const btnPrimary =
  "min-h-11 lg:min-h-10 px-4 rounded-lg bg-[#0A0A0B] text-white hover:bg-inverse-surface font-semibold text-[14px] inline-flex items-center justify-center gap-2 transition-colors";
const label = "block t-cap font-medium text-text-muted mb-1";
const section = "p-4 sm:p-6 lg:p-8 border-b border-border-hairline";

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

function F({
  label: l,
  error,
  className = "",
  children,
}: {
  label: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label className={label}>{l}</label>
      {children}
      {error && (
        <p role="alert" className="mt-1 t-meta text-error">
          {error}
        </p>
      )}
    </div>
  );
}

const num = (s: string) => {
  const n = parseFloat(s.replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
};

export function NewCustomerScreen({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (f: CustomerForm) => void;
}) {
  const [f, setF] = useState<CustomerForm>(initial);
  const [nameTouched, setNameTouched] = useState(false);
  const [errors, setErrors] = useState<
    Partial<
      Record<
        "firstName" | "lastName" | "companyName" | "displayName" | "email",
        string
      >
    >
  >({});
  const firstRef = useRef<HTMLInputElement>(null);
  const [isPhone, setIsPhone] = useState(
    () => window.matchMedia("(max-width: 1023px)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const on = () => setIsPhone(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  const business = f.type === "Business";

  const set = <K extends keyof CustomerForm>(k: K, v: CustomerForm[K]) => {
    setF((p) => ({ ...p, [k]: v }));
    setErrors((p) => (k in p ? { ...p, [k]: undefined } : p));
  };

  const leave = () => {
    if (history.state?.v === "new-customer") history.back();
    else onClose();
  };

  useEffect(() => {
    if (history.state?.v !== "new-customer")
      history.pushState({ v: "new-customer" }, "");
    const onPop = () => onClose();
    window.addEventListener("popstate", onPop);
    if (window.matchMedia("(min-width: 1024px)").matches)
      firstRef.current?.focus({ preventScroll: true });
    // Full-page form: let the shell hide its top bar on phones (see .focus-screen in index.css)
    document.documentElement.classList.add("focus-screen");
    return () => {
      window.removeEventListener("popstate", onPop);
      document.documentElement.classList.remove("focus-screen");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const validate = () => {
    const e: typeof errors = {};
    if (!f.firstName.trim()) e.firstName = "First name is required";
    if (!f.lastName.trim()) e.lastName = "Last name is required";
    if (business && !f.companyName.trim())
      e.companyName = "Company name is required";
    if (!f.displayName.trim()) e.displayName = "Display name is required";
    if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Enter a valid email";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = (draft = false) => {
    if (!validate()) {
      document
        .querySelector<HTMLElement>('p[role="alert"]')
        ?.scrollIntoView({ block: "center" });
      return;
    }
    onSave(draft ? { ...f, draft: true } : f);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        save(true);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  const limit = num(f.creditLimit);
  const opening = num(f.openingBalance);
  const usedPct =
    limit > 0 ? Math.min(100, Math.round((opening / limit) * 100)) : 0;

  const text = (
    k: keyof CustomerForm,
    o: {
      type?: string;
      placeholder?: string;
      inputMode?: "numeric" | "decimal" | "email" | "tel";
      error?: string;
      id?: string;
    } = {},
  ) => (
    <input
      id={o.id}
      value={f[k] as string}
      onChange={(e) => set(k, e.target.value as never)}
      type={o.type ?? "text"}
      inputMode={o.inputMode}
      placeholder={o.placeholder}
      aria-invalid={!!o.error}
      className={`${field} ${o.error ? fieldError : ""}`}
    />
  );
  const select = (k: keyof CustomerForm, options: readonly string[]) => (
    <select
      value={f[k] as string}
      onChange={(e) => set(k, e.target.value as never)}
      className={field}
    >
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );

  const page = (
    <div className="max-lg:fixed max-lg:inset-0 max-lg:z-[60] max-lg:overflow-y-auto lg:h-full lg:overflow-y-auto lg:pane bg-surface">
      <div className="sticky top-0 z-30 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
        <div className="max-w-[2024px] mx-auto px-4 lg:px-6 py-3 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 t-cap text-text-muted">
              <button
                type="button"
                onClick={leave}
                className="lg:hidden -ml-2 min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg pressable"
                aria-label="Back to customers"
              >
                <Icon
                  name="arrow_back"
                  className="text-[22px] text-text-primary"
                />
              </button>
              <span className="hidden lg:inline">Sales</span>
              <span className="hidden lg:inline">/</span>
              <button
                type="button"
                onClick={leave}
                className="hover:text-text-primary"
              >
                Customers
              </button>
              <span>/</span>
              <span className="text-text-primary font-medium">
                New Customer
              </span>
              <span className="t-meta px-1.5 py-0.5 rounded bg-surface-container font-mono">
                {CUSTOMER_NUMBER}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <h1 className="t-h2 text-text-primary tracking-tight">
                Create Customer
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-surface-container-low text-text-muted t-cap">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2e7d32]" />
                Draft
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
            <button
              type="button"
              className={btnSoft}
              onClick={() => save(true)}
            >
              <Icon name="bookmark_border" className="text-[18px]" />
              Save as Draft
              <kbd className="ml-1 px-1.5 rounded bg-black/5 t-meta">⌘S</kbd>
            </button>
            <button type="button" className={btnPrimary} onClick={() => save()}>
              <Icon name="check_circle" className="text-[18px]" />
              Save Customer
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[2024px] mx-auto px-4 lg:px-6 py-4 lg:py-6 flex flex-col gap-4 pb-28 lg:pb-10">
        <div className="rounded-2xl bg-white shadow-[0_4px_24px_rgba(0,0,0,0.06)] border border-border-hairline overflow-hidden">
          {/* Profile */}
          <section className={section}>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-border-hairline/70">
              <SectionTitle icon="groups">Customer profile</SectionTitle>
              <div
                role="group"
                aria-label="Customer type"
                className="inline-flex p-0.5 rounded-lg bg-surface-container-low"
              >
                {(["Business", "Individual"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={f.type === t}
                    onClick={() => set("type", t)}
                    className={`min-h-9 px-3 rounded-md t-cap font-semibold transition-colors ${f.type === t ? "bg-white shadow-sm text-text-primary" : "text-text-muted hover:text-text-primary"}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <F label="First name *" error={errors.firstName}>
                <input
                  ref={firstRef}
                  value={f.firstName}
                  onChange={(e) => set("firstName", e.target.value)}
                  placeholder="e.g. Katherine"
                  aria-invalid={!!errors.firstName}
                  className={`${field} ${errors.firstName ? fieldError : ""}`}
                />
              </F>
              <F label="Last name *" error={errors.lastName}>
                {text("lastName", {
                  placeholder: "e.g. Sterling",
                  error: errors.lastName,
                })}
              </F>
              <F
                label={`Company name${business ? " *" : ""}`}
                error={errors.companyName}
              >
                <input
                  value={f.companyName}
                  placeholder="e.g. Sterling Data Systems LLC"
                  aria-invalid={!!errors.companyName}
                  onChange={(e) => {
                    const v = e.target.value;
                    setF((p) => ({
                      ...p,
                      companyName: v,
                      displayName: nameTouched ? p.displayName : v,
                    }));
                    setErrors((p) => ({ ...p, companyName: undefined }));
                  }}
                  className={`${field} ${errors.companyName ? fieldError : ""}`}
                />
              </F>
              <F label="Display name *" error={errors.displayName}>
                <input
                  value={f.displayName}
                  placeholder="Shown on invoices"
                  aria-invalid={!!errors.displayName}
                  onChange={(e) => {
                    setNameTouched(true);
                    set("displayName", e.target.value);
                  }}
                  className={`${field} ${errors.displayName ? fieldError : ""}`}
                />
              </F>
              <F
                label="Email address *"
                error={errors.email}
                className="sm:col-span-2"
              >
                {text("email", {
                  type: "email",
                  inputMode: "email",
                  placeholder: "billing@company.com",
                  error: errors.email,
                })}
              </F>
              <F label="Work phone">
                {text("phone", {
                  type: "tel",
                  inputMode: "tel",
                  placeholder: "+1 (415) 000-0000",
                })}
              </F>
              <F label="Mobile">
                {text("mobile", {
                  type: "tel",
                  inputMode: "tel",
                  placeholder: "+1 (415) 000-0000",
                })}
              </F>
            </div>
          </section>

          {/* Address */}
          <section className={section}>
            <div className="pb-3 mb-4 border-b border-border-hairline/70">
              <SectionTitle icon="location_on">Billing address</SectionTitle>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <F label="Attention / Dept">
                {text("attention", { placeholder: "Accounts Payable Dept" })}
              </F>
              <F label="Street address" className="sm:col-span-2 lg:col-span-3">
                {text("street", { placeholder: "Street address line 1" })}
              </F>
              <F label="City">{text("city")}</F>
              <F label="State / Province">{text("state")}</F>
              <F label="ZIP / Postal code">
                {text("postal", { inputMode: "numeric" })}
              </F>
            </div>
          </section>

          {/* 7/5 */}
          <section className="p-4 sm:p-6 lg:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
              <div className="lg:col-span-7 flex flex-col gap-6">
                <div className="pb-3 border-b border-border-hairline/70">
                  <SectionTitle icon="account_balance">
                    Credit &amp; tax
                  </SectionTitle>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <F label="Payment terms">{select("terms", TERMS)}</F>
                  <F label="Credit limit ($ USD)">
                    {text("creditLimit", {
                      type: "number",
                      inputMode: "numeric",
                      placeholder: "50000",
                    })}
                  </F>
                  <F label="Price list tier">
                    {select("priceTier", PRICE_TIERS)}
                  </F>
                  <F label="Opening balance ($ USD)">
                    {text("openingBalance", {
                      type: "number",
                      inputMode: "decimal",
                      placeholder: "0.00",
                    })}
                  </F>
                  <F label="Tax treatment">
                    {select("taxTreatment", TAX_TREATMENTS)}
                  </F>
                  <F label="Tax ID / EIN">
                    {text("taxId", { placeholder: "e.g. 12-3456789" })}
                  </F>
                </div>
              </div>

              <aside className="lg:col-span-5">
                <div className="rounded-xl bg-surface-container-low p-4 sm:p-5 flex flex-col gap-4 lg:sticky lg:top-24">
                  <SectionTitle icon="calculate">Account summary</SectionTitle>
                  <dl className="flex flex-col gap-2 t-cap">
                    <div className="flex justify-between">
                      <dt className="text-text-muted">Type</dt>
                      <dd className="font-medium">{f.type}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-text-muted">Display name</dt>
                      <dd className="font-medium truncate">
                        {f.displayName || "—"}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-text-muted">Terms</dt>
                      <dd className="font-medium">{f.terms}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-text-muted">Credit limit</dt>
                      <dd className="font-medium tabular-nums">
                        ${limit.toLocaleString()}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-text-muted">Opening balance</dt>
                      <dd className="font-medium tabular-nums">
                        ${opening.toLocaleString()}
                      </dd>
                    </div>
                  </dl>
                  <div>
                    <div className="flex justify-between t-meta text-text-subtle mb-1">
                      <span>Credit used</span>
                      <span>{usedPct}%</span>
                    </div>
                    <div className="h-1.5 bg-surface-container rounded-full overflow-hidden">
                      <div
                        className="h-full bg-text-primary rounded-full"
                        style={{ width: `${usedPct}%` }}
                      />
                    </div>
                  </div>
                  <label className="p-3 rounded-lg bg-white flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={f.portal}
                      onChange={(e) => set("portal", e.target.checked)}
                      className="mt-0.5 w-5 h-5 accent-[#0A0A0B] shrink-0"
                    />
                    <span>
                      <span className="block t-label text-text-primary">
                        Enable customer portal
                      </span>
                      <span className="block t-cap text-text-muted mt-0.5">
                        View statements, approve estimates and pay invoices
                        online.
                      </span>
                    </span>
                  </label>
                  <div className="hidden lg:flex flex-col gap-2">
                    <button
                      type="button"
                      className={`${btnPrimary} w-full`}
                      onClick={() => save()}
                    >
                      Save Customer
                    </button>
                    <button
                      type="button"
                      className={`${btnSoft} w-full`}
                      onClick={() => save(true)}
                    >
                      Save as Draft
                    </button>
                  </div>
                </div>
              </aside>
            </div>
          </section>
        </div>
      </div>

      <div
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white shadow-[0_-1px_0_#E5E5E8] px-4 pt-3 flex gap-2"
        style={{ paddingBottom: "calc(.75rem + var(--safe-b))" }}
      >
        <button
          type="button"
          className={`${btnSoft} flex-1`}
          onClick={() => save(true)}
        >
          Save draft
        </button>
        <button
          type="button"
          className={`${btnPrimary} flex-1`}
          onClick={() => save()}
        >
          Save customer
        </button>
      </div>
    </div>
  );

  // On phones render at <body> level so no ancestor padding/transform (app top bar offset) shifts the fixed sheet.
  return isPhone ? createPortal(page, document.body) : page;
}
