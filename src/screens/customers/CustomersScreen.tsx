import { useCallback, useState } from "react";
import { useToast } from "../../components/Toast";
import type { CustomerForm } from "../../data/customers";
import { addCustomer } from "../../store/customerStore";
import { CustomersDesktop } from "./CustomersDesktop";
import { CustomersMobile } from "./CustomersMobile";
import { NewCustomerScreen } from "./NewCustomerDrawer";

/** List ↔ full-page create form (same pattern as Bills / Items). */
export function CustomersScreen({ mobile = false }: { mobile?: boolean }) {
  const { toast } = useToast();
  const [creating, setCreating] = useState(false);
  const [openKey, setOpenKey] = useState(0);
  const onNew = useCallback(() => setCreating(true), []);
  const onClose = useCallback(() => setCreating(false), []);

  const save = (f: CustomerForm) => {
    const c = addCustomer(f);
    // leave via history so the pushed "new-customer" entry is consumed
    if (history.state?.v === "new-customer") history.back();
    setCreating(false);
    if (mobile) {
      window.setTimeout(() => setOpenKey((k) => k + 1), 250);
      return;
    }
    toast(f.draft ? `${c.name} saved as draft` : `${c.name} created`);
  };

  if (creating) return <NewCustomerScreen onClose={onClose} onSave={save} />;
  return mobile ?
      <CustomersMobile onNew={onNew} openKey={openKey} />
    : <CustomersDesktop onNew={onNew} />;
}
