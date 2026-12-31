import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { aggregateMeats, meatStockKey, remainingToBuy } from '../src/shoppingStock.ts';

test('estoque é descontado sem produzir compra negativa', () => {
  assert.equal(remainingToBuy(1500, 500), 1000);
  assert.equal(remainingToBuy(1500, 2000), 0);
  assert.equal(remainingToBuy(1500, -1), 1500);
  assert.equal(remainingToBuy(1500, NaN), 1500);
});

test('cortes repetidos são somados antes de descontar o estoque', () => {
  assert.deepEqual(aggregateMeats([{ name: 'Acém', weight: 500 }, { name: ' acém ', weight: 750 }, { name: 'Peito', weight: 250 }]), [
    { name: 'Acém', weight: 1250 }, { name: 'Peito', weight: 250 },
  ]);
  assert.equal(meatStockKey(' ACÉM '), meatStockKey('acém'));
});
