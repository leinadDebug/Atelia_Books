import { useEffect, useState } from "react";
import type { Item } from "../../data/items";
import { ItemsScreen } from "./ItemsScreen";
import { NewItemScreen } from "./NewItemScreen";

/** List ⇄ form. The browser back button returns to the list. Swap for your router if you have one. */
export function ItemsModule() {
  const [view, setView] = useState<
    { name: "list" } | { name: "form"; item?: Item }
  >({ name: "list" });

  const open = (item?: Item) => {
    history.pushState({ v: "item-form" }, "");
    window.scrollTo(0, 0);
    setView({ name: "form", item });
  };
  const close = () => {
    if (history.state?.v === "item-form") history.back();
    else setView({ name: "list" });
  };

  useEffect(() => {
    const onPop = () => setView({ name: "list" });
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  return view.name === "list" ?
      <ItemsScreen onNew={() => open()} onEdit={(i) => open(i)} />
    : <NewItemScreen
        key={view.item?.id ?? "new"}
        item={view.item}
        onDone={close}
      />;
}
