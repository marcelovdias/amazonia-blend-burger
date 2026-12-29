export type Supply = { key: string; label: string; unit: string; defaultQty: number; businessOnly?: boolean };

export const SUPPLY_CATALOG_KEY = 'burger-master-supply-catalog-v1';
export const DEFAULT_SUPPLIES: Supply[] = [
  { key: 'pao', label: 'Pão', unit: 'un.', defaultQty: 1 },
  { key: 'queijo', label: 'Queijo', unit: 'fatias', defaultQty: 2 },
  { key: 'alface', label: 'Alface', unit: 'g', defaultQty: 0 },
  { key: 'tomate', label: 'Tomate', unit: 'g', defaultQty: 0 },
  { key: 'cebola', label: 'Cebola', unit: 'g', defaultQty: 0 },
  { key: 'picles', label: 'Picles', unit: 'fatias', defaultQty: 0 },
  { key: 'bacon', label: 'Bacon', unit: 'fatias', defaultQty: 0 },
  { key: 'ovo', label: 'Ovo', unit: 'un.', defaultQty: 0 },
  { key: 'molho', label: 'Molho', unit: 'g', defaultQty: 30 },
  { key: 'embalagem', label: 'Embalagem', unit: 'un.', defaultQty: 1, businessOnly: true },
  { key: 'sache', label: 'Guardanapos / sachês', unit: 'un.', defaultQty: 2, businessOnly: true },
  { key: 'outros', label: 'Outros', unit: 'un.', defaultQty: 0 },
];

export const SUPPLY_UNITS = ['un.', 'g', 'kg', 'ml', 'L', 'fatias', 'porções'] as const;

export function loadSupplyQuantities(saved: unknown): Record<string, number> {
  const values: Record<string, number> = {};
  if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
    for (const [key, value] of Object.entries(saved)) {
      if (/^[\w-]{1,80}$/.test(key) && typeof value === 'number' && Number.isFinite(value) && value >= 0) values[key] = value;
    }
  }
  for (const item of DEFAULT_SUPPLIES) {
    if (!Object.hasOwn(values, item.key)) values[item.key] = item.defaultQty;
  }
  return values;
}

export function loadSupplyCatalog(saved: unknown): Supply[] {
  if (!Array.isArray(saved)) return DEFAULT_SUPPLIES.map(item => ({ ...item }));
  const keys = new Set<string>();
  return saved.filter((item): item is Supply => {
    if (!item || typeof item.key !== 'string' || !/^[\w-]{1,80}$/.test(item.key) || keys.has(item.key) ||
      typeof item.label !== 'string' || !item.label.trim() || item.label.length > 80 ||
      typeof item.unit !== 'string' || !SUPPLY_UNITS.includes(item.unit as typeof SUPPLY_UNITS[number]) ||
      typeof item.defaultQty !== 'number' || !Number.isFinite(item.defaultQty) || item.defaultQty < 0) return false;
    keys.add(item.key);
    return true;
  }).map(item => ({ key: item.key, label: item.label.trim(), unit: item.unit, defaultQty: item.defaultQty, businessOnly: item.businessOnly === true }));
}

export function supplyTotals(items: Supply[], quantities: Record<string, number>, units: number) {
  return items.map(item => {
    const raw = quantities[item.key];
    const perBurger = Number.isFinite(raw) && raw >= 0 ? raw : item.defaultQty;
    return { ...item, perBurger, totalQty: perBurger * Math.max(0, units) };
  });
}

export function sandwichCount(discs: number, discsPerSandwich: number) {
  if (!Number.isFinite(discs) || discs <= 0 || !Number.isInteger(discsPerSandwich) || discsPerSandwich < 1) return 0;
  return Math.ceil(discs / discsPerSandwich);
}
