import type { Recipe } from '../types';
import type { ProductionCosts } from './productionCosts';
import type { YieldSettings } from './productionPlanning';
import { readStored } from './storage.ts';

export interface ProductionOrder {
  id: string;
  savedAt: string;
  recipe: Recipe;
  units: number;
  yieldSettings: YieldSettings;
  costs: ProductionCosts;
  productionDate: string;
  pickupTime: string;
  butcherInstructions: string;
  grillInstructions: string;
  responsible?: string;
  shift?: string;
  shelfLifeDays?: string;
}

export const PRODUCTION_ORDER_PREFIX = 'burger-master-production-order:';

export function readProductionOrders(): ProductionOrder[] {
  try {
    const orders = Object.keys(localStorage).filter(key => key.startsWith(PRODUCTION_ORDER_PREFIX))
      .map(key => readStored<ProductionOrder | null>(key, null))
      .filter((order): order is ProductionOrder => Boolean(order?.id && order.savedAt && order.costs?.items && order.recipe));
    return orders.sort((first, second) => second.savedAt.localeCompare(first.savedAt));
  } catch {
    return [];
  }
}

export function saveProductionOrder(order: ProductionOrder): ProductionOrder[] {
  localStorage.setItem(PRODUCTION_ORDER_PREFIX + order.id, JSON.stringify(order));
  return readProductionOrders();
}

export function deleteProductionOrder(id: string): ProductionOrder[] {
  localStorage.removeItem(PRODUCTION_ORDER_PREFIX + id);
  return readProductionOrders();
}
