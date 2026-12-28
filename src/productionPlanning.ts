import type { CalculationResult } from '../types';

export type YieldSettings = { lossPercent: number; extraPercent: number; laborPerKg: number; availableKg: number };
export type GuestGroup = { id: number; name: string; guests: number; burgersPerGuest: number };
export type EventPlan = { groups: GuestGroup[]; reservePercent: number; pattiesPerBurger: number };

export const DEFAULT_YIELD: YieldSettings = { lossPercent: 0, extraPercent: 0, laborPerKg: 0, availableKg: 0 };
export const DEFAULT_EVENT: EventPlan = {
  groups: [{ id: 1, name: 'Convidados', guests: 10, burgersPerGuest: 1.5 }],
  reservePercent: 0,
  pattiesPerBurger: 1,
};

export function bounded(value: number, min: number, max: number) {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min;
}

export function purchaseForYield(nominal: CalculationResult, settings: YieldSettings): CalculationResult {
  const loss = bounded(settings.lossPercent, 0, 95) / 100;
  const extra = bounded(settings.extraPercent, 0, 100) / 100;
  const factor = (1 + extra) / (1 - loss);
  return {
    ...nominal,
    total: nominal.total * factor,
    fat: nominal.fat * factor,
    meats: nominal.meats.map(meat => ({ ...meat, weight: meat.weight * factor })),
  };
}

export function eventTotals(plan: EventPlan) {
  const guests = plan.groups.reduce((sum, group) => sum + Math.floor(bounded(group.guests, 0, 10000)), 0);
  const base = plan.groups.reduce((sum, group) => sum + Math.floor(bounded(group.guests, 0, 10000)) * bounded(group.burgersPerGuest, 0, 20), 0);
  const burgers = Math.ceil(base * (1 + bounded(plan.reservePercent, 0, 100) / 100));
  const patties = burgers * Math.round(bounded(plan.pattiesPerBurger, 1, 4));
  return { guests, burgers, patties };
}
