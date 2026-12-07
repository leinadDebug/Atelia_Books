import type { ReactNode } from "react";
import { Icon } from "../../../components/Icon";

/** Shared building blocks for the expense form (same tokens as NewBill / NewItem / NewCustomer). */
export const field =
  "w-full min-h-11 lg:min-h-10 px-3 rounded-lg bg-surface-container-low text-text-primary field outline-none focus:bg-white focus:ring-2 focus:ring-focus-ring/30";
export const fieldError = "ring-2 ring-error/40 bg-error-container/20";
export const btnQuiet =
  "min-h-11 lg:min-h-10 px-3.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-hover font-semibold text-[14px] inline-flex items-center justify-center gap-1.5 transition-colors";
export const btnSoft =
  "min-h-11 lg:min-h-10 px-3.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-text-primary font-semibold text-[14px] inline-flex items-center justify-center gap-1.5 transition-colors";
export const btnPrimary =
  "min-h-11 lg:min-h-10 px-4 rounded-lg bg-[#0A0A0B] text-white hover:bg-inverse-surface font-semibold text-[14px] inline-flex items-center justify-center gap-2 transition-colors";
export const section = "p-4 sm:p-6 lg:p-8 border-b border-border-hairline";
export const card =
  "rounded-2xl bg-white shadow-[0_4px_24px_rgba(0,0,0,0.06)] border border-border-hairline overflow-hidden";

export const num = (s: string | number) => {
  const n = typeof s === "number" ? s : parseFloat(String(s).replace(/[,$\s]/g, ""));
  return Number.isFinite(n) ? n : 0;
};
export const round2 = (n: number) => Math.round(n * 100) / 100;

export function SectionTitle({ icon, children }: { icon: string; children: string }) {
  return (
    <div className="flex items-center gap-2 min-w-0">
      <Icon name={icon} className="text-[20px] text-text-muted" />
      <h2 className="t-title text-text-primary font-semibold truncate">{children}</h2>
    </div>
  );
}

/** Section header row: title on the left, optional hint/badge on the right, hairline below. */
export function SectionHead({ icon, title, aside }: { icon: string; title: string; aside?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-border-hairline/70">
      <SectionTitle icon={icon}>{title}</SectionTitle>
      {aside}
    </div>
  );
}

export function F({
  label,
  hint,
  error,
  className = "",
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <div className="flex items-center justify-between gap-2 mb-1">
        <label className="block t-cap font-medium text-text-muted">{label}</label>
        {hint && <span className="t-meta text-text-subtle">{hint}</span>}
      </div>
      {children}
      {error && (
        <p role="alert" className="mt-1 t-meta text-error">
          {error}
        </p>
      )}
    </div>
  );
}

export function Select({
  value,
  onChange,
  options,
  invalid,
}: {
  value: string;
  onChange: (v: string) => void;
  options: readonly { id: string; label: string }[];
  invalid?: boolean;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid}
        className={`${field} appearance-none pr-10 truncate ${invalid ? fieldError : ""}`}
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
      <Icon
        name="unfold_more"
        className="text-[18px] text-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
      />
    </div>
  );
}

export function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 text-text-muted">
      <span>{label}</span>
      <span className={`font-mono text-text-primary shrink-0 ${strong ? "font-semibold" : ""}`}>{value}</span>
    </div>
  );
}

export function Pill({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "ok" | "info" }) {
  const t =
    tone === "ok"
      ? "bg-[#e8f5e9] text-[#1b5e20]"
      : tone === "info"
        ? "bg-surface-container-high text-text-primary"
        : "bg-surface-container text-text-muted";
  return <span className={`t-meta px-2 py-0.5 rounded-full font-medium ${t}`}>{children}</span>;
}
