import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "../Icon";
import { buzz, reduceMotion } from "../../lib/motion";

export function ListSearchBar({
  value,
  onChange,
  placeholder,
  trailing,
}: {
  value?: string;
  onChange?: (value: string) => void;
  placeholder: string;
  trailing?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2">
      <div className="relative flex-1">
        <Icon
          name="search"
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[20px] text-text-subtle pointer-events-none"
        />
        <input
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          type="search"
          inputMode="search"
          enterKeyHint="search"
          placeholder={placeholder}
          aria-label={placeholder}
          className="w-full min-h-[48px] bg-surface-container-low rounded-lg pl-10 pr-3 field text-text-primary placeholder:text-text-subtle outline-none focus:bg-white focus:ring-2 focus:ring-focus-ring/30"
        />
      </div>
      {trailing}
    </div>
  );
}

export function ListPills<T extends string>({
  items,
  active,
  onSelect,
  ariaLabel,
}: {
  items: { key: T; label: string; count?: number }[];
  active: T;
  onSelect: (key: T) => void;
  ariaLabel: string;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    rowRef.current
      ?.querySelector<HTMLElement>(".pill.active")
      ?.scrollIntoView({
        inline: "center",
        block: "nearest",
        behavior: reduceMotion() ? "auto" : "smooth",
      });
  }, [active]);

  return (
    <div
      ref={rowRef}
      className="scroll-x flex items-center gap-2 -mx-3 px-3"
      role="tablist"
      aria-label={ariaLabel}
    >
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          role="tab"
          aria-selected={active === item.key}
          className={`pill ${active === item.key ? "active" : ""}`}
          onClick={() => {
            buzz(5);
            onSelect(item.key);
          }}
        >
          {item.count === undefined ?
            item.label
          : `${item.label} ${item.count}`}
        </button>
      ))}
    </div>
  );
}

export function SelectAllBar({
  allOn,
  picked,
  shown,
  total,
  onToggleAll,
  bulk,
}: {
  allOn: boolean;
  picked: number;
  shown: number;
  total: number;
  onToggleAll: (checked: boolean) => void;
  bulk?: ReactNode;
}) {
  return (
    <div className="px-2 bg-surface-container-low/60 flex items-center justify-between">
      <label className="flex items-center gap-1 min-h-[48px] px-2 cursor-pointer">
        <input
          type="checkbox"
          className="w-5 h-5 accent-black"
          checked={allOn}
          onChange={(e) => {
            buzz(8);
            onToggleAll(e.target.checked);
          }}
        />
        <span className="t-meta uppercase tracking-wider text-text-muted pl-2">
          {picked > 0 ? `${picked} selected` : "Select all"}
        </span>
      </label>
      {picked > 0 && bulk ?
        bulk
      : <span className="t-cap text-text-muted pr-2">
          Showing {shown} of {total}
        </span>
      }
    </div>
  );
}
