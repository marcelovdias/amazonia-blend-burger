import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTechSheetCsv } from '../src/exportCsv.ts';

test('buildTechSheetCsv emits UTF-8 BOM, semicolon separator, cuts and financial summary', () => {
  const csv = buildTechSheetCsv({
    recipeName: 'Blend "Especial"; Casa',
    productionId: 'PRD-001',
    units: 20,
    unitWeight: 150,
    totalWeight: 3150,
    productionDate: '2026-12-29',
    responsible: 'Carlos',
    shift: 'Noite',
    costs: {
      items: [
        { key: 'acem', label: 'Acém', grams: 2520, pricePerKg: 32.5 },
        { key: 'fat', label: 'Gordura (Peito)', grams: 630, pricePerKg: 25 },
      ],
      missing: [],
      ingredientCost: 97.65,
      laborCost: 15,
      total: 112.65,
      perUnit: 5.6325,
      profit: 0,
      margin: 0,
    },
    ingredients: [
      { name: 'Acém', weight: 2520, percent: 80 },
      { name: 'Gordura (Peito)', weight: 630, percent: 20 },
    ],
  });

  assert.ok(csv.startsWith('\uFEFF'), 'Must start with UTF-8 BOM for Excel');
  assert.ok(csv.includes('Blend;""'.replace('""', '"Blend ""Especial""; Casa"')), 'Must escape semicolon and quotes');
  assert.ok(csv.includes('Ingrediente;Peso (g);% Blend;Preço/kg (R$);Subtotal (R$)'));
  assert.ok(csv.includes('Acém;2520,0;80,0;32,50;81,90'));
  assert.ok(csv.includes('Custo total (R$);112,65'));
  assert.ok(csv.includes('Custo por disco (R$);5,63'));
});
