import React, { useEffect, useState } from 'react';
import { copyText } from './native';
import { bounded, DEFAULT_EVENT, EventPlan, eventTotals, YieldSettings } from './productionPlanning';
import { readStored, writeStored } from './storage';

const fmt = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 });

export function YieldControls({ value, unitWeight, onChange }: { value: YieldSettings; unitWeight: number; onChange(value: YieldSettings): void }) {
  const fields: { key: keyof YieldSettings; label: string; max: number; help: string }[] = [
    { key: 'lossPercent', label: 'Perda de manipulação (%)', max: 95, help: 'Parte da carne comprada que será descartada.' },
    { key: 'extraPercent', label: 'Sobrepeso médio (%)', max: 100, help: 'Peso extra colocado em cada disco ao modelar.' },
    { key: 'laborPerKg', label: 'Mão de obra (R$/kg comprado)', max: 10000, help: 'Custo de moldagem por kg comprado.' },
    { key: 'availableKg', label: 'Carne disponível (kg)', max: 100000, help: 'Opcional. Informe o estoque para simular o rendimento.' },
  ];
  const availableUnits = unitWeight > 0 ? Math.floor(value.availableKg * 1000 * (1 - value.lossPercent / 100) / (unitWeight * (1 + value.extraPercent / 100))) : 0;
  return <details id="yield-planning" className="wb-section wb-planning">
    <summary>Rendimento real e moldagem</summary>
    <p>Informe suas médias para estimar a compra e o custo. Com zero, vale o cálculo nominal.</p>
    <div className="wb-controls">{fields.map(field => <div className="wb-field" key={field.key}>
      <label htmlFor={`yield-${field.key}`}>{field.label}</label>
      <input id={`yield-${field.key}`} type="number" min="0" max={field.max} step="any" value={value[field.key]}
        onChange={e => onChange({ ...value, [field.key]: bounded(Number(e.target.value), 0, field.max) })} />
      <small>{field.help}</small>
    </div>)}</div>
    {value.availableKg > 0 && <div className="wb-event-result" role="status"><strong>{fmt(availableUnits)} discos estimados</strong><span>Com o estoque informado, a perda e o sobrepeso configurados.</span></div>}
  </details>;
}

function loadPlan(): EventPlan {
  const saved = readStored('burger-master-event-plan', DEFAULT_EVENT);
  if (!saved || !Array.isArray(saved.groups) || !saved.groups.length) return DEFAULT_EVENT;
  return {
    groups: saved.groups.slice(0, 20).map((group, index) => ({
      id: index + 1, name: typeof group?.name === 'string' ? group.name : `Grupo ${index + 1}`,
      guests: Math.floor(bounded(group?.guests, 0, 10000)),
      burgersPerGuest: bounded(group?.burgersPerGuest, 0, 20),
    })),
    reservePercent: bounded(saved.reservePercent, 0, 100),
    pattiesPerBurger: Math.round(bounded(saved.pattiesPerBurger, 1, 4)),
  };
}

export function EventPlanner({ unitWeight, onApply, onNotify }: { unitWeight: number; onApply(patties: number, pattiesPerBurger: number): void; onNotify?(message: string): void }) {
  const [plan, setPlan] = useState<EventPlan>(loadPlan);
  useEffect(() => writeStored('burger-master-event-plan', plan), [plan]);
  const totals = eventTotals(plan);
  const friesGrams = totals.guests * 150;
  const sauceMl = totals.guests * 40;
  const drinksMl = totals.guests * 600;
  const fmtGrams = (g: number) => g >= 1000 ? `${fmt(g / 1000)} kg` : `${fmt(g)} g`;
  const fmtMl = (ml: number) => ml >= 1000 ? `${fmt(ml / 1000)} L` : `${fmt(ml)} ml`;
  const copyEventList = async () => {
    const lines = [
      `PLANEJAMENTO DE EVENTO (${fmt(totals.guests)} pessoas)`,
      `Lanches: ${fmt(totals.burgers)} · Discos: ${fmt(totals.patties)} (${fmt(totals.patties * unitWeight / 1000)} kg nominais)`,
      `Pães: ${fmt(totals.burgers)} un.`,
      `Queijo (1 fatia/lanche): ${fmt(totals.burgers)} fatias`,
      `Batata frita (150 g/pessoa): ${fmtGrams(friesGrams)}`,
      `Molho (40 ml/pessoa): ${fmtMl(sauceMl)}`,
      `Bebidas (600 ml/pessoa): ${fmtMl(drinksMl)}`,
    ];
    try {
      await copyText(lines.join('\n'));
      onNotify?.('Lista do evento copiada.');
    } catch {
      onNotify?.('Não foi possível copiar a lista do evento.');
    }
  };
  const updateGroup = (id: number, changes: Partial<EventPlan['groups'][number]>) =>
    setPlan(p => ({ ...p, groups: p.groups.map(g => g.id === id ? { ...g, ...changes } : g) }));
  return <details id="event-planning" className="wb-section wb-planning">
    <summary>Planejar evento</summary>
    <p>Informe os grupos e o consumo esperado. Ao aplicar, a quantidade do lote será atualizada em discos.</p>
    {plan.groups.map((group, index) => <div className="wb-event-group" key={group.id}>
      <div className="wb-section-head"><h3>Grupo {index + 1}</h3>
        {plan.groups.length > 1 && <button className="wb-text" onClick={() => setPlan(p => ({ ...p, groups: p.groups.filter(g => g.id !== group.id) }))}>Remover</button>}
      </div>
      <div className="wb-field"><label htmlFor={`group-name-${group.id}`}>Nome do grupo</label><input id={`group-name-${group.id}`} value={group.name} maxLength={50} onChange={e => updateGroup(group.id, { name: e.target.value })} /></div>
      <div className="wb-controls">
        <div className="wb-field"><label htmlFor={`guests-${group.id}`}>Pessoas</label><input id={`guests-${group.id}`} type="number" min="0" max="10000" step="1" value={group.guests} onChange={e => updateGroup(group.id, { guests: Math.floor(bounded(Number(e.target.value), 0, 10000)) })} /></div>
        <div className="wb-field"><label htmlFor={`consumption-${group.id}`}>Lanches por pessoa</label><input id={`consumption-${group.id}`} type="number" min="0" max="20" step="0.5" value={group.burgersPerGuest} onChange={e => updateGroup(group.id, { burgersPerGuest: bounded(Number(e.target.value), 0, 20) })} /></div>
      </div>
    </div>)}
    <button className="wb-secondary" disabled={plan.groups.length >= 20} onClick={() => setPlan(p => ({ ...p, groups: [...p.groups, { id: Math.max(...p.groups.map(g => g.id)) + 1, name: `Grupo ${p.groups.length + 1}`, guests: 1, burgersPerGuest: 1 }] }))}>Adicionar grupo</button>
    <div className="wb-controls wb-event-options">
      <div className="wb-field"><label htmlFor="event-reserve">Reserva (%)</label><input id="event-reserve" type="number" min="0" max="100" step="any" value={plan.reservePercent} onChange={e => setPlan(p => ({ ...p, reservePercent: bounded(Number(e.target.value), 0, 100) }))} /></div>
      <div className="wb-field"><label htmlFor="event-patties">Discos por lanche</label><select id="event-patties" value={plan.pattiesPerBurger} onChange={e => setPlan(p => ({ ...p, pattiesPerBurger: Number(e.target.value) }))}>{[1, 2, 3, 4].map(n => <option key={n} value={n}>{n}</option>)}</select></div>
    </div>
    <div className="wb-event-result" role="status"><strong>{fmt(totals.burgers)} lanches · {fmt(totals.patties)} discos</strong>
      <span>{fmt(totals.guests)} pessoas · {fmt(totals.patties * unitWeight / 1000)} kg nominais</span>
      <span>Para a lista de compras: {fmt(totals.burgers)} pães e, se usar uma por lanche, {fmt(totals.burgers)} fatias de queijo.</span>
      <span>Acompanhamentos sugeridos: {fmtGrams(friesGrams)} de batata · {fmtMl(sauceMl)} de molho · {fmtMl(drinksMl)} de bebidas.</span>
    </div>
    <div className="wb-production-actions">
      <button className="wb-primary" disabled={totals.patties < 1} onClick={() => onApply(totals.patties, plan.pattiesPerBurger)}>Aplicar quantidade ao lote</button>
      <button type="button" className="wb-secondary" disabled={totals.guests < 1} onClick={copyEventList}>Copiar lista do evento</button>
    </div>
  </details>;
}
