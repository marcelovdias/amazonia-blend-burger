import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculateProductionCosts, parsePrice } from '../src/productionCosts.ts';

test('parsePrice aceita formatos brasileiros e decimais e rejeita entradas inválidas', () => {
  assert.equal(parsePrice('45,90'), 45.9);
  assert.equal(parsePrice('45.90'), 45.9);
  assert.equal(parsePrice('1.234,56'), 1234.56);
  assert.equal(parsePrice('  39,5  '), 39.5);
  assert.equal(parsePrice('0'), 0);
  assert.equal(parsePrice('-10'), 0);
  assert.equal(parsePrice('abc'), 0);
  assert.equal(parsePrice(''), 0);
});

test('calculateProductionCosts rotula gordura customizada e soma cortes repetidos', () => {
  const costs = calculateProductionCosts(
    {
      total: 1000,
      fat: 200,
      units: 5,
      meats: [
        { name: 'Acém', weight: 500, ratioInTotal: 0.5 },
        { name: 'Acém', weight: 300, ratioInTotal: 0.3 },
      ],
    },
    { 'Acém': 30, 'Gordura Animal': 15 },
    10,
    5,
    'Peito bovino',
  );

  assert.equal(costs.missing.length, 0);
  assert.equal(costs.items.length, 2);
  assert.equal(costs.items[0].label, 'Gordura (Peito bovino)');
  assert.equal(costs.items[1].grams, 800);
  assert.equal(costs.ingredientCost, 27); // 0.2 * 15 + 0.8 * 30
  assert.equal(costs.laborCost, 5); // 1 kg * 5
  assert.equal(costs.total, 32);
  assert.equal(costs.perUnit, 6.4);
  assert.ok(Math.abs((costs.profit ?? 0) - 3.6) < 1e-9);
  assert.ok(Math.abs((costs.margin ?? 0) - 36) < 1e-9);
});

test('calculateProductionCosts sinaliza preços faltantes e bloqueia lucro', () => {
  const costs = calculateProductionCosts(
    {
      total: 1000,
      fat: 200,
      units: 10,
      meats: [{ name: 'Fraldinha', weight: 800, ratioInTotal: 0.8 }],
    },
    { 'Fraldinha': 40 },
    12,
    0,
  );

  assert.deepEqual(costs.missing, ['Gordura Animal']);
  assert.equal(costs.profit, null);
  assert.equal(costs.margin, null);
});
