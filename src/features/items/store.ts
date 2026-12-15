import { createStore } from '../../store/createStore';
import { bindOrganizationData } from '../../store/organizationPersistence';
import { ITEMS, type Item } from './data';

const itemStore = createStore<{ items: Item[]; editing?: Item }>({ items: ITEMS });
bindOrganizationData(itemStore, 'items', ['items']);
const { getState, set } = itemStore;

export const getEditing = () => getState().editing;
export const startEdit = (item?: Item) => set({ editing: item });

export const useItems = () => itemStore.useStore((s) => s.items);

export function upsertItem(item: Item) {
  const { items } = getState();
  set({
    items: items.some((i) => i.id === item.id)
      ? items.map((i) => (i.id === item.id ? item : i))
      : [item, ...items],
  });
}

export const patchItems = (ids: string[], patch: Partial<Item>) =>
  set((s) => ({ items: s.items.map((i) => (ids.includes(i.id) ? { ...i, ...patch } : i)) }));
