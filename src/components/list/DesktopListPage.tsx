import {
  useEffect,
  useState,
  type ReactNode,
  type RefObject,
} from "react";

interface DesktopListPageProps {
  group: string;
  title: string;
  status: { dotClassName: string; label: ReactNode };
  actions: ReactNode;
  filters: ReactNode;
  searchRef: RefObject<HTMLInputElement>;
  onNew: () => void;
  /** Viewport width from which the inspector starts open. Omit to open it always. */
  inspectorMinWidth?: number;
  renderTable: (openInspector: () => void, inspectorOpen: boolean) => ReactNode;
  renderInspector: (closeInspector: () => void) => ReactNode;
}

function useListShortcuts(searchRef: RefObject<HTMLInputElement>, onNew: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
        return;
      }
      const target = e.target as HTMLElement;
      if (
        e.key.toLowerCase() === "n" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)
      ) {
        e.preventDefault();
        onNew();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onNew, searchRef]);
}

export function DesktopListPage({
  group,
  title,
  status,
  actions,
  filters,
  searchRef,
  onNew,
  inspectorMinWidth,
  renderTable,
  renderInspector,
}: DesktopListPageProps) {
  const [inspectorOpen, setInspectorOpen] = useState(
    () =>
      inspectorMinWidth === undefined ||
      window.matchMedia(`(min-width: ${inspectorMinWidth}px)`).matches,
  );
  useListShortcuts(searchRef, onNew);

  return (
    <div className="bg-surface min-h-full">
      <div className="sticky top-0 z-30 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
        <div className="max-w-[2024px] mx-auto px-4 lg:px-6 py-3 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 t-cap text-text-muted">
              <span>{group}</span>
              <span>/</span>
              <span className="text-text-primary font-medium">{title}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <h1 className="t-h2 text-text-primary tracking-tight">{title}</h1>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-surface-container-low text-text-muted t-cap">
                <span className={`w-1.5 h-1.5 rounded-full ${status.dotClassName}`} />
                {status.label}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">{actions}</div>
        </div>
      </div>

      <div className="max-w-[2024px] mx-auto px-4 lg:px-6 py-4 lg:py-6 flex flex-col gap-4 pb-10">
        <div className="flex gap-6 items-start">
          <div className="flex-1 min-w-0 rounded-2xl bg-white shadow-[0_4px_24px_rgba(0,0,0,0.06)] border border-border-hairline overflow-hidden">
            {filters}
            {renderTable(() => setInspectorOpen(true), inspectorOpen)}
          </div>
          {inspectorOpen && renderInspector(() => setInspectorOpen(false))}
        </div>
      </div>
    </div>
  );
}
