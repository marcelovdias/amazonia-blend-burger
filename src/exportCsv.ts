import type { ProductionCosts } from './productionCosts';

export type TechSheetCsvInput = {
  recipeName: string;
  productionId: string;
  units: number;
  unitWeight: number;
  totalWeight: number;
  productionDate?: string;
  responsible?: string;
  shift?: string;
  costs: ProductionCosts;
  ingredients: Array<{ name: string; weight: number; percent: number }>;
};

const escapeCsvField = (value: string | number): string => {
  const str = String(value);
  if (/[;"\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const formatDecimal = (value: number, digits = 2): string =>
  Number.isFinite(value) ? value.toFixed(digits).replace('.', ',') : '';

const row = (cells: Array<string | number>): string => cells.map(escapeCsvField).join(';');

export function buildTechSheetCsv(input: TechSheetCsvInput): string {
  const lines: string[] = [
    row(['AMAZÔNIA BLEND BURGER — FICHA TÉCNICA']),
    row(['Pedido', input.productionId]),
    row(['Blend', input.recipeName]),
    row(['Quantidade (discos)', input.units]),
    row(['Peso por disco (g)', input.unitWeight]),
    row(['Compra estimada (g)', formatDecimal(input.totalWeight, 1)]),
    row(['Data de produção', input.productionDate || '']),
    row(['Responsável', input.responsible || '']),
    row(['Turno', input.shift || '']),
    '',
    row(['COMPOSIÇÃO E CUSTOS']),
    row(['Ingrediente', 'Peso (g)', '% Blend', 'Preço/kg (R$)', 'Subtotal (R$)']),
  ];

  const costByLabel = new Map<string, { pricePerKg: number | null; subtotal: number | null }>();
  for (const item of input.costs.items) {
    const key = item.label.trim().toLocaleLowerCase('pt-BR');
    const subtotal = item.pricePerKg === null ? null : (item.grams / 1000) * item.pricePerKg;
    costByLabel.set(key, { pricePerKg: item.pricePerKg, subtotal });
  }

  for (const ing of input.ingredients) {
    const key = ing.name.trim().toLocaleLowerCase('pt-BR');
    const matched = costByLabel.get(key);
    const price = matched?.pricePerKg ?? null;
    const subtotal = matched?.subtotal ?? null;
    lines.push(
      row([
        ing.name,
        formatDecimal(ing.weight, 1),
        formatDecimal(ing.percent, 1),
        price === null ? '' : formatDecimal(price, 2),
        subtotal === null ? '' : formatDecimal(subtotal, 2),
      ]),
    );
  }

  lines.push(
    '',
    row(['RESUMO FINANCEIRO']),
    row(['Ingredientes (R$)', formatDecimal(input.costs.ingredientCost, 2)]),
    row(['Mão de obra (R$)', formatDecimal(input.costs.laborCost, 2)]),
    row(['Custo total (R$)', formatDecimal(input.costs.total, 2)]),
    row(['Custo por disco (R$)', formatDecimal(input.costs.perUnit, 2)]),
  );

  return `\uFEFF${lines.join('\r\n')}`;
}
