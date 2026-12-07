export type ItemType = 'goods' | 'service';

export interface Item {
  id: string;
  name: string;
  sku: string;
  type: ItemType;
  category: string;
  vendor: string;
  warehouse: string;
  price: number;
  unit: string; // "mo" | "unit" | "hr" | "proj"
  cost: number;
  stock: number | null; // null = not tracked
  reorder: number | null;
  active: boolean;
  poNote?: string; // e.g. "PO-9942 Placed"
}

export const CATEGORIES = ['Cloud Hardware', 'Digital Subscriptions', 'Networking', 'Professional Services', 'Integration Consulting'];
export const VENDORS = ['Cisco Systems US', 'Supermicro Tech', 'Amphenol Fiber', 'Direct Cloud LLC', 'Apex Hardware Distributing'];
export const WAREHOUSES = ['Silicon Valley Central DC', 'Austin Distribution Hub', 'Frankfurt Edge Hub (EU-1)'];

export const ITEMS: Item[] = [
  { id: 'i1', name: 'Enterprise API Access (Tier 3)', sku: 'SKU-API-90', type: 'service', category: 'Digital Subscriptions', vendor: 'Direct Cloud LLC', warehouse: '', price: 15000, unit: 'mo', cost: 2100, stock: null, reorder: null, active: true },
  { id: 'i2', name: 'Edge Gateway Router X900', sku: 'SKU-HW-4410', type: 'goods', category: 'Cloud Hardware', vendor: 'Cisco Systems US', warehouse: 'Silicon Valley Central DC', price: 1850, unit: 'unit', cost: 1220, stock: 14, reorder: 15, active: true },
  { id: 'i3', name: 'Dedicated Infrastructure Support Tier', sku: 'SKU-ENG-12', type: 'service', category: 'Professional Services', vendor: 'Direct Cloud LLC', warehouse: '', price: 150, unit: 'hr', cost: 85, stock: null, reorder: null, active: true },
  { id: 'i4', name: 'SFP+ 10G Optical Transceiver', sku: 'SKU-NET-882', type: 'goods', category: 'Networking', vendor: 'Amphenol Fiber', warehouse: 'Austin Distribution Hub', price: 120, unit: 'unit', cost: 65, stock: 280, reorder: 50, active: true },
  { id: 'i5', name: 'NVMe Enterprise Storage Blade 8TB', sku: 'SKU-HW-7701', type: 'goods', category: 'Cloud Hardware', vendor: 'Supermicro Tech', warehouse: 'Silicon Valley Central DC', price: 2400, unit: 'unit', cost: 1650, stock: 3, reorder: 10, active: true, poNote: 'PO-9942 placed' },
  { id: 'i6', name: 'Custom Webhook SLA Integration', sku: 'SKU-SRV-04', type: 'service', category: 'Integration Consulting', vendor: 'Direct Cloud LLC', warehouse: '', price: 2000, unit: 'proj', cost: 900, stock: null, reorder: null, active: true },
  { id: 'i7', name: 'Cat6A Shielded Patch Cable 2m', sku: 'SKU-CAB-109', type: 'goods', category: 'Networking', vendor: 'Amphenol Fiber', warehouse: 'Austin Distribution Hub', price: 18.5, unit: 'unit', cost: 7.2, stock: 0, reorder: 25, active: true },
];

export const stockState = (i: Item): 'na' | 'out' | 'low' | 'ok' =>
  i.stock === null ? 'na' : i.stock === 0 ? 'out' : i.reorder !== null && i.stock <= i.reorder ? 'low' : 'ok';
