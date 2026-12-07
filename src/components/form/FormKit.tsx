import { Icon } from "../Icon";

export const field =
  "w-full min-h-11 lg:min-h-10 px-3 rounded-lg bg-surface-container-low text-text-primary field outline-none focus:bg-white focus:ring-2 focus:ring-focus-ring/30";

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
