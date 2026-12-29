import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_SUPPLIES, loadSupplyCatalog, loadSupplyQuantities, supplyTotals, sandwichCount } from '../src/supplies.ts';

test('catálogo compartilhado cobre insumos de CMV e compras', () => {
  const keys = new Set(loadSupplyCatalog(null).map(item => item.key));
  for (const key of ['pao', 'queijo', 'alface', 'tomate', 'cebola', 'picles', 'bacon', 'ovo', 'molho', 'embalagem', 'sache', 'outros']) assert.ok(keys.has(key), key);
});

test('quantidades antigas são preservadas e novos itens partem de zero', () => {
  const totals = supplyTotals(DEFAULT_SUPPLIES, { pao: 2, queijo: 1.5, molho: 25, sache: 3 }, 10);
  assert.equal(totals.find(item => item.key === 'pao')?.totalQty, 20);
  assert.equal(totals.find(item => item.key === 'queijo')?.totalQty, 15);
  assert.equal(totals.find(item => item.key === 'molho')?.totalQty, 250);
  assert.equal(totals.find(item => item.key === 'sache')?.totalQty, 30);
  assert.equal(totals.find(item => item.key === 'alface')?.totalQty, 0);
});

test('catálogo editado mantém identificadores e ignora registros inválidos ou duplicados', () => {
  const valid = { key: 'custom-ab', label: 'Batata', unit: 'g', defaultQty: 0 };
  assert.deepEqual(loadSupplyCatalog([valid, valid, { ...valid, key: 'bad key' }]), [{ ...valid, businessOnly: false }]);
  assert.deepEqual(loadSupplyCatalog([]), []);
});

test('quantidades personalizadas continuam disponíveis após recarregar', () => {
  const stored = { pao: 2, 'custom-batata': 150, invalido: -2 };
  const restored = loadSupplyQuantities(stored);
  assert.equal(restored['custom-batata'], 150);
  assert.equal(restored.pao, 2);
  assert.equal(restored.invalido, undefined);
  assert.equal(restored.queijo, 2);
});

test('conta lanches duplos sem confundir discos com pães', () => {
  assert.equal(sandwichCount(30, 2), 15);
  assert.equal(sandwichCount(31, 2), 16);
  assert.equal(sandwichCount(30, 0), 0);
});
