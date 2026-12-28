import assert from 'node:assert/strict';
import { test } from 'node:test';
import { purchaseForYield, eventTotals } from '../src/productionPlanning.ts';
import { calculateProductionCosts, parsePrice } from '../src/productionCosts.ts';

test('perda e sobrepeso ajustam compra e preservam proporções', () => {
  const result = purchaseForYield({ total: 1000, fat: 200, units: 10, meats: [{ name: 'Acém', weight: 800, ratioInTotal: .8 }] }, { lossPercent: 20, extraPercent: 0, laborPerKg: 0, availableKg: 0 });
  assert.equal(result.total, 1250);
  assert.equal(result.fat, 250);
  assert.equal(result.meats[0].weight, 1000);
});
test('custos omitem margem quando falta preço e calculam margem completa', () => {
  const result = { total: 1000, fat: 200, units: 10, meats: [{ name: 'Acém', weight: 800, ratioInTotal: .8 }] };
  assert.equal(calculateProductionCosts(result, { 'Acém': 20 }, 5, 0).margin, null);
  const costs = calculateProductionCosts(result, { 'Acém': 20, 'Gordura Animal': 10 }, 5, 2);
  assert.equal(costs.total, 20);
  assert.equal(costs.margin, 60);
  assert.equal(parsePrice('1.234,50'), 1234.5);
});
test('planejamento arredonda convidados com reserva para cima', () => {
  assert.equal(eventTotals({ groups: [{ id: 1, name: 'Grupo', guests: 3, burgersPerGuest: 1.5 }], reservePercent: 10, pattiesPerBurger: 2 }).patties, 10);
});
