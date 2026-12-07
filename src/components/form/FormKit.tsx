import type { ReactNode } from "react";
import { Icon } from "../Icon";

export const field =
  "w-full min-h-11 lg:min-h-10 px-3 rounded-lg bg-surface-container-low text-text-primary field outline-none focus:bg-white focus:ring-2 focus:ring-focus-ring/30";

export const fieldError = "ring-2 ring-error/40 bg-error-container/20";

export const section = "p-4 sm:p-6 lg:p-8 border-b border-border-hairline";

export const btnQuiet =
  "min-h-11 lg:min-h-10 whitespace-nowrap px-3.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-hover font-semibold text-[14px] inline-flex items-center justify-center gap-1.5 transition-colors";

export const btnSoft =
  "min-h-11 lg:min-h-10 whitespace-nowrap px-3.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-text-primary font-semibold text-[14px] inline-flex items-center justify-center gap-1.5 transition-colors";

export const btnPrimary =
  "min-h-11 lg:min-h-10 whitespace-nowrap px-4 rounded-lg bg-[#0A0A0B] text-white hover:bg-inverse-surface font-semibold text-[14px] inline-flex items-center justify-center gap-2 transition-colors";

export function SectionTitle({ icon, children }: { icon: string; children: string }) {
  return (
    <div className="flex items-center gap-2 min-w-0">
      <Icon name={icon} className="text-[20px] text-text-muted" />
      <h2 className="t-title text-text-primary font-semibold truncate">
        {children}
      </h2>
    </div>
  );
}

export function FormField({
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
