export type PackagePrice = { mode: 'manual' | 'package'; size: number; price: number; unit: string };

export function packageUnitCost(quantity: number, unit: string, pack?: PackagePrice): number | null {
  if (!pack || pack.mode !== 'package') return null;
  if (!Number.isFinite(quantity) || quantity < 0 || !Number.isFinite(pack.size) || pack.size <= 0 || !Number.isFinite(pack.price) || pack.price <= 0 || pack.unit !== unit) return null;
  return quantity * pack.price / pack.size;
}

export function packageCount(total: number, unit: string, pack?: PackagePrice): number | null {
  if (!pack || pack.mode !== 'package' || !Number.isFinite(total) || total <= 0 || !Number.isFinite(pack.size) || pack.size <= 0 || pack.unit !== unit) return null;
  return Math.ceil(total / pack.size - 1e-10);
}
