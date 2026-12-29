import assert from 'node:assert/strict';
import { test } from 'node:test';
import { packageUnitCost, packageCount } from '../src/packageCosts.ts';

test('calcula custo por lanche e embalagens sem confundir unidades', () => {
  const pack = { mode: 'package' as const, size: 1000, price: 40, unit: 'g' };
  assert.equal(packageUnitCost(20, 'g', pack), 0.8);
  assert.equal(packageCount(1200, 'g', pack), 2);
  assert.equal(packageCount(1200, 'g', { ...pack, mode: 'manual' }), null);
  assert.equal(packageUnitCost(20, 'fatias', pack), null);
  assert.equal(packageUnitCost(20, 'g', { ...pack, size: 0 }), null);
  assert.equal(packageUnitCost(20, 'g', { ...pack, price: 0 }), null);
});
