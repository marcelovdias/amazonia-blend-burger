import type { CalculationResult } from '../types';

const FAT_PRICE_KEY = 'Gordura Animal';

export function calculateProductionCosts(
  results: CalculationResult,
  prices: Record<string, number>,
  sellingPrice: number,
  laborPerKg: number,
  fatSource?: string,
) {
  const weights = new Map<string, number>();
  if (results.fat > 0) weights.set(FAT_PRICE_KEY, results.fat);
  for (const { name, weight } of results.meats) {
    if (weight > 0) weights.set(name, (weights.get(name) ?? 0) + weight);
  }

  const items = [...weights].map(([key, grams]) => {
    const price = prices[key];
    const label = key === FAT_PRICE_KEY && fatSource ? `Gordura (${fatSource})` : key;
    return { key, label, grams, pricePerKg: Number.isFinite(price) && price > 0 ? price : null };
  });
  const missing = items.filter(item => item.pricePerKg === null).map(item => item.label);
  const ingredientCost = items.reduce((sum, item) => sum + (item.pricePerKg ?? 0) * item.grams / 1000, 0);
  const laborCost = results.total / 1000 * laborPerKg;
  const total = ingredientCost + laborCost;
  const perUnit = total / results.units;
  const profit = !missing.length && Number.isFinite(sellingPrice) && sellingPrice > 0 ? sellingPrice - perUnit : null;
  const margin = profit === null ? null : profit / sellingPrice * 100;
  return { items, missing, ingredientCost, laborCost, total, perUnit, profit, margin };
}

export type ProductionCosts = ReturnType<typeof calculateProductionCosts>;

export function parsePrice(input: string) {
  const value = input.trim();
  if (!/^\d+(?:[.,]\d+)?$/.test(value) && !/^\d{1,3}(?:\.\d{3})+,\d+$/.test(value)) return 0;
  const decimal = value.includes(',') ? value.replace(/\./g, '').replace(',', '.') : value;
  const price = Number(decimal);
  return Number.isFinite(price) && price > 0 ? price : 0;
}
