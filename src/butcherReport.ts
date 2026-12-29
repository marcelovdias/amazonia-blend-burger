type ButcherReport = {
  recipeName: string;
  units: number;
  unitWeight: number;
  totalWeight: number;
  ingredients: Array<{ name: string; weight: number }>;
  grindMethod?: string;
  pickupTime?: string;
  instructions?: string;
};

const formatWeight = (grams: number) => grams >= 1000
  ? `${(grams / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 3 })} kg`
  : `${grams.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} g`;

export function formatButcherReport(report: ButcherReport): string {
  const lines = [
    'AMAZÔNIA BLEND BURGER — PEDIDO PARA O AÇOUGUE',
    `Blend: ${report.recipeName}`,
    `${report.units} ${report.units === 1 ? 'disco' : 'discos'} de ${report.unitWeight} g`,
    `Total para compra: ${formatWeight(report.totalWeight)}`,
    '',
    ...report.ingredients.map(item => `${item.name}: ${formatWeight(item.weight)}`),
  ];
  if (report.grindMethod) lines.push('', `Preparo: ${report.grindMethod}`);
  if (report.pickupTime) lines.push(`Retirada: ${report.pickupTime.replace('T', ' ')}`);
  if (report.instructions) lines.push(`Instruções para o açougueiro: ${report.instructions}`);
  return lines.join('\n');
}
