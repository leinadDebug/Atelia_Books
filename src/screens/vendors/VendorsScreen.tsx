import { useCallback, useState } from "react";
import { useToast } from "../../components/Toast";
import type { VendorForm } from "../../data/vendors";
import { addVendor } from "../../store/vendorStore";
import { VendorsDesktop } from "./VendorsDesktop";
import { VendorsMobile } from "./VendorsMobile";
import { NewVendorScreen } from "./NewVendorDrawer";

/** List ↔ full-page create form (same pattern as Bills / Items / Customers). */
export function VendorsScreen({ mobile = false }: { mobile?: boolean }) {
  const { toast } = useToast();
  const [creating, setCreating] = useState(false);
  const [openKey, setOpenKey] = useState(0);
  const onNew = useCallback(() => setCreating(true), []);
  const onClose = useCallback(() => setCreating(false), []);

  const save = (f: VendorForm) => {
    const v = addVendor(f);
    if (history.state?.v === "new-vendor") history.back();
    setCreating(false);
    if (mobile) {
      window.setTimeout(() => setOpenKey((k) => k + 1), 250);
      return;
    }
    toast(f.draft ? `${v.name} saved as draft` : `${v.name} created`);
  };

  if (creating) return <NewVendorScreen onClose={onClose} onSave={save} />;
  return mobile ?
      <VendorsMobile onNew={onNew} openKey={openKey} />
    : <VendorsDesktop onNew={onNew} />;
}
