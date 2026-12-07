import { useSyncExternalStore } from 'react';
import { ITEMS, type Item } from '../data/items';

let items: Item[] = ITEMS;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

let editing: Item | undefined;
export const getEditing = () => editing;
export const startEdit = (item?: Item) => { editing = item; }

export const useItems = () =>
  useSyncExternalStore((cb) => { subs.add(cb); return () => subs.delete(cb); }, () => items);

export function upsertItem(item: Item) {
  items = items.some((i) => i.id === item.id) ? items.map((i) => (i.id === item.id ? item : i)) : [item, ...items];
  emit();
}
export const patchItems = (ids: string[], patch: Partial<Item>) => {
  items = items.map((i) => (ids.includes(i.id) ? { ...i, ...patch } : i));
  emit();
};