import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatButcherReport } from '../src/butcherReport.ts';

test('pedido para o açougue preserva quantidades, retirada e instruções', () => {
  const report = formatButcherReport({
    recipeName: 'Blend da casa', units: 10, unitWeight: 140, totalWeight: 1400,
    ingredients: [{ name: 'Acém', weight: 1005 }, { name: 'Gordura', weight: 395 }],
    grindMethod: 'Moer duas vezes', pickupTime: '2026-12-25T12:30', instructions: 'Separar gordura',
  });
  assert.match(report, /Acém: 1,005 kg/);
  assert.match(report, /Gordura: 395 g/);
  assert.match(report, /Retirada: 2026-12-25 12:30/);
  assert.match(report, /Instruções para o açougueiro: Separar gordura/);
});

test('pedido sem instruções opcionais não inclui campos vazios', () => {
  const report = formatButcherReport({ recipeName: 'Blend', units: 1, unitWeight: 150, totalWeight: 150, ingredients: [] });
  assert.match(report, /1 disco de 150 g/);
  assert.doesNotMatch(report, /Retirada:|Instruções para o açougueiro:/);
});
