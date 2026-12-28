import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clearAppData, readStored, writeStored } from '../src/storage.ts';
import { deleteProductionOrder, readProductionOrders, saveProductionOrder, type ProductionOrder } from '../src/productionOrders.ts';

function storage() {
  const values: Record<string, string> = {};
  return new Proxy(values, { get(target, key) {
    if (key === 'getItem') return (name: string) => target[name] ?? null;
    if (key === 'setItem') return (name: string, value: string) => { target[name] = value; };
    if (key === 'removeItem') return (name: string) => { delete target[name]; };
    return Reflect.get(target, key);
  } }) as unknown as Storage;
}
test('production text survives a new read without exposing it outside local storage', () => {
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage() });
  writeStored('burger-master-butcher-instructions', 'Moer separado, pedido João');
  assert.equal(readStored('burger-master-butcher-instructions', ''), 'Moer separado, pedido João');
});
test('malformed or unexpected persisted text falls back safely', () => {
  localStorage.setItem('broken', '{');
  assert.equal(readStored('broken', 'padrão'), 'padrão');
  localStorage.setItem('broken', 'null');
  assert.equal(readStored('broken', 'padrão'), 'padrão');
});
test('delete removes app data in both stores and preserves unrelated site data', () => {
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value: storage() });
  localStorage.setItem('unrelated', 'keep');
  sessionStorage.setItem('burger-master-scroll-producao', '300');
  localStorage.setItem('master-blend-test', 'remove');
  clearAppData();
  assert.equal(localStorage.getItem('burger-master-butcher-instructions'), null);
  assert.equal(localStorage.getItem('master-blend-test'), null);
  assert.equal(sessionStorage.getItem('burger-master-scroll-producao'), null);
  assert.equal(localStorage.getItem('unrelated'), 'keep');
});
test('production orders are saved sorted and deleted cleanly', () => {
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage() });
  const makeOrder = (id: string, savedAt: string): ProductionOrder => ({
    id,
    savedAt,
    recipe: { name: `Blend ${id}`, fatRatio: 0.25, meats: [{ name: 'Acém', ratio: 1 }], unitWeight: 140, grindMethod: 'Moído 2x' },
    units: 10,
    yieldSettings: { lossPercent: 0, extraPercent: 0, laborPerKg: 0, availableKg: 0 },
    costs: { items: [], missing: [], ingredientCost: 0, laborCost: 0, total: 0, perUnit: 0, profit: null, margin: null },
    productionDate: '',
    pickupTime: '',
    butcherInstructions: '',
    grillInstructions: '',
  });
  saveProductionOrder(makeOrder('ORD1', '2026-01-01T10:00:00.000Z'));
  saveProductionOrder(makeOrder('ORD2', '2026-01-02T10:00:00.000Z'));
  assert.deepEqual(readProductionOrders().map(order => order.id), ['ORD2', 'ORD1']);
  const remaining = deleteProductionOrder('ORD2');
  assert.deepEqual(remaining.map(order => order.id), ['ORD1']);
});
