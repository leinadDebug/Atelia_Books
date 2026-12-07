import {
  ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Icon } from "../Icon";

export interface MenuItem {
  label: string;
  icon?: string;
  hint?: string;
  danger?: boolean;
  checked?: boolean;
  onSelect: () => void;
  divider?: boolean; // draw a separator above this item
}

interface Props {
  label: string; // aria-label of the trigger
  trigger: ReactNode;
  items: MenuItem[];
  align?: "left" | "right";
  triggerClassName?: string;
}

/** Small accessible dropdown: click / Enter opens, arrows move, Esc and outside click close. */
export function Menu({
  label,
  trigger,
  items,
  align = "right",
  triggerClassName = "",
}: Props) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{
    top?: number;
    bottom?: number;
    left?: number;
    right?: number;
  } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();

  // Measure once, before paint: no flash, no per-scroll work.
  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    const r = root.current?.getBoundingClientRect();
    if (!r) return;
    const up =
      innerHeight - r.bottom < items.length * 44 + 24 &&
      r.top > innerHeight - r.bottom;
    setPos({
      ...(up ? { bottom: innerHeight - r.top + 6 } : { top: r.bottom + 6 }),
      ...(align === "right" ?
        { right: Math.max(8, innerWidth - r.right) }
      : { left: Math.max(8, r.left) }),
    });
  }, [open, align, items.length]);

  useEffect(() => {
    if (!open || !pos) return;
    panel.current
      ?.querySelector<HTMLElement>('[role^="menuitem"]')
      ?.focus({ preventScroll: true });
  }, [open, pos]);

  // Closing is a single cheap state change; nothing re-renders while the page scrolls.
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const shut = (e: Event) => {
      if (!panel.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", down);
    window.addEventListener("scroll", shut, { capture: true, passive: true });
    window.addEventListener("resize", shut);
    return () => {
      document.removeEventListener("pointerdown", down);
      window.removeEventListener("scroll", shut, true);
      window.removeEventListener("resize", shut);
    };
  }, [open]);

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus)
      root.current
        ?.querySelector<HTMLElement>("button")
        ?.focus({ preventScroll: true });
  };

  const onKey = (e: React.KeyboardEvent) => {
    const nodes = [
      ...(panel.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ??
        []),
    ];
    const i = nodes.indexOf(document.activeElement as HTMLElement);
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      nodes[(i + 1) % nodes.length]?.focus({ preventScroll: true });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      nodes[(i - 1 + nodes.length) % nodes.length]?.focus({
        preventScroll: true,
      });
    } else if (e.key === "Tab") setOpen(false);
  };

  return (
    <div ref={root} className="relative" onKeyDown={open ? onKey : undefined}>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen((o) => !o)}
        className={triggerClassName}
      >
        {trigger}
      </button>
      {open && (
        <div
          ref={panel}
          id={id}
          role="menu"
          aria-label={label}
          style={{
            ...(pos ?? { top: 0, left: 0 }),
            visibility: pos ? "visible" : "hidden",
            transformOrigin: `${pos?.bottom !== undefined ? "bottom" : "top"} ${align}`,
          }}
          className="menu-pop fixed z-[60] min-w-[220px] max-w-[calc(100vw-16px)] p-1.5 rounded-xl bg-white shadow-[0_8px_24px_rgba(0,0,0,0.12)] border border-border-hairline"
        >
          {items.map((it) => (
            <div key={it.label}>
              {it.divider && <div className="my-1 h-px bg-border-hairline" />}
              <button
                type="button"
                role={it.checked === undefined ? "menuitem" : "menuitemradio"}
                aria-checked={it.checked}
                onClick={() => {
                  it.onSelect();
                  close();
                }}
                className={`w-full min-h-11 lg:min-h-9 px-2.5 rounded-lg flex items-center gap-2.5 text-left text-[14px] font-medium outline-none hover:bg-surface-hover focus-visible:bg-surface-hover ${it.danger ? "text-error" : "text-text-primary"}`}
              >
                {it.icon && (
                  <Icon
                    name={it.icon}
                    className="text-[18px] text-text-muted"
                  />
                )}
                <span className="flex-1 truncate">{it.label}</span>
                {it.hint && (
                  <span className="t-meta text-text-subtle">{it.hint}</span>
                )}
                {it.checked && <Icon name="check" className="text-[16px]" />}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
