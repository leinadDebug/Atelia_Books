import { BillCommandBar } from "./BillCommandBar";
import { BillDesktopList } from "./BillDesktopList";
import { BillDetailPane } from "./BillDetailPane";
import { BillsMobile } from "./BillsMobile";

/** `mobile` swaps the desktop split pane for the phone list ↔ detail layout (see BillsMobile). */
export function BillsScreen({ mobile = false }: { mobile?: boolean }) {
  if (mobile) return <BillsMobile />;
  return (
    <>
      <BillCommandBar />
      <div className="flex-1 min-h-0 grid grid-cols-12 gap-4">
        <BillDesktopList />
        <BillDetailPane />
      </div>
    </>
  );
}
