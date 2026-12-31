export function remainingToBuy(required: number, available: number): number {
  const safeRequired = Number.isFinite(required) ? Math.max(0, required) : 0;
  const safeAvailable = Number.isFinite(available) ? Math.max(0, available) : 0;
  return Math.max(0, safeRequired - safeAvailable);
}

export function meatStockKey(name: string): string {
  return `meat:${name.trim().toLocaleLowerCase('pt-BR')}`;
}

export function aggregateMeats(meats: { name: string; weight: number }[]) {
  const grouped = new Map<string, { name: string; weight: number }>();
  for (const meat of meats) {
    const key = meatStockKey(meat.name);
    const existing = grouped.get(key);
    grouped.set(key, { name: existing?.name ?? meat.name, weight: (existing?.weight ?? 0) + Math.max(0, Number.isFinite(meat.weight) ? meat.weight : 0) });
  }
  return [...grouped.values()];
}
