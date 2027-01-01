import React, { useEffect, useMemo, useState } from 'react';
import type { CalculationResult, Recipe } from '../types';
import type { ProductionCosts } from './productionCosts';
import { readStored, writeStored } from './storage';
import { shareReport, hapticTick } from './native';
import type { ConfirmRequest } from './AppModal';
import { loadSupplyCatalog, loadSupplyQuantities, supplyTotals, sandwichCount, SUPPLY_CATALOG_KEY, SUPPLY_UNITS, type Supply } from './supplies';
import { packageCount, packageUnitCost, type PackagePrice } from './packageCosts';
import { aggregateMeats, meatStockKey, remainingToBuy } from './shoppingStock';
import { Capacitor } from '@capacitor/core';

export type UsageProfile = 'domestic' | 'business';

const money = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const selectAllOnFocus = (event: React.FocusEvent<HTMLInputElement>) => {
  const input = event.currentTarget;
  input.select();
  requestAnimationFrame(() => {
    if (document.activeElement === input) input.select();
  });
};

type KitchenGroup = {
  id: string;
  title: string;
  steps: { id: string; label: string }[];
};

export function KitchenMode({
  results,
  recipe,
  usageProfile,
  butcherInstructions,
  grillInstructions,
  onNotify,
  defaultOpen = false,
}: {
  results: CalculationResult;
  recipe: Recipe;
  usageProfile: UsageProfile;
  butcherInstructions?: string;
  grillInstructions?: string;
  onNotify(message: string): void;
  defaultOpen?: boolean;
}) {
  const [awake, setAwake] = useState(false);
  const [lock, setLock] = useState<WakeLockSentinel | null>(null);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [stepByStep, setStepByStep] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [actualGrindWeight, setActualGrindWeight] = useState('');
  const [focused, setFocused] = useState(false);
  const [timerPreset, setTimerPreset] = useState(90);
  const [timerSeconds, setTimerSeconds] = useState(90);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSeconds(prev => {
        if (prev <= 1) {
          setTimerRunning(false);
          hapticTick('medium');
          onNotify('Tempo esgotado! Confira a chapa.');
          try {
            const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            if (Ctx) {
              const ctx = new Ctx();
              const osc = ctx.createOscillator();
              const gain = ctx.createGain();
              osc.connect(gain);
              gain.connect(ctx.destination);
              osc.frequency.value = 880;
              gain.gain.value = 0.08;
              osc.start();
              osc.stop(ctx.currentTime + 0.25);
            }
          } catch { /* Audio optional */ }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, onNotify]);

  const formatTimer = (total: number) =>
    `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  useEffect(() => () => { if (lock) void lock.release().catch(() => {}); }, [lock]);

  const groups = useMemo<KitchenGroup[]>(() => {
    const butcherNote = butcherInstructions?.trim();
    const grillNote = grillInstructions?.trim();
    const fatLabel = recipe.fatSource ? `gordura (${recipe.fatSource})` : 'gordura';
    const grindLabel = recipe.grindMethod ? ` (${recipe.grindMethod})` : '';
    const isSmash = recipe.unitWeight <= 100;

    return [
      {
        id: 'mise-en-place',
        title: '1. Pré-preparo (Mise en place)',
        steps: [
          { id: 'sanitize', label: 'Higienizar bancada, moedor e utensílios' },
          { id: 'chill', label: 'Manter carnes e gordura bem geladas antes de moer (0 °C a 4 °C)' },
          { id: 'separate', label: 'Separar pães, queijos, molhos, vegetais e acompanhamentos' },
        ],
      },
      {
        id: 'blend',
        title: '2. Preparo do blend e discos',
        steps: [
          ...results.meats.map((m, idx) => ({
            id: `meat-${idx}`,
            label: `Pesar ${m.name}: ${m.weight.toLocaleString('pt-BR', { maximumFractionDigits: 0 })} g`,
          })),
          {
            id: 'fat',
            label: `Pesar ${fatLabel}: ${results.fat.toLocaleString('pt-BR', { maximumFractionDigits: 0 })} g`,
          },
          { id: 'grind', label: `Moer os ingredientes${grindLabel}` },
          ...(butcherNote
            ? [{ id: 'butcher-note', label: `Observação do açougueiro: ${butcherNote}` }]
            : []),
          { id: 'mix', label: 'Misturar o blend delicadamente sem sovar em excesso' },
          { id: 'shape', label: `Modelar ${results.units} discos de ${recipe.unitWeight} g` },
          { id: 'rest-cold', label: 'Refrigerar os discos modelados por pelo menos 20 min para firmar' },
        ],
      },
      {
        id: 'grill',
        title: '3. Chapa e cocção',
        steps: [
          { id: 'preheat', label: 'Pré-aquecer a chapa ou grelha em temperatura alta' },
          { id: 'toast-bun', label: 'Selar os pães com manteiga na chapa até dourar' },
          { id: 'season', label: 'Temperar os discos com sal e pimenta apenas na hora de ir para a chapa' },
          {
            id: 'cook',
            label: isSmash
              ? `Prensar (smash) os discos de ${recipe.unitWeight} g na chapa bem quente até formar crosta`
              : `Selar e grelhar os discos de ${recipe.unitWeight} g até formar crosta e atingir o ponto desejado`,
          },
          { id: 'melt-cheese', label: 'Adicionar o queijo sobre o disco e abafar até derreter' },
          ...(grillNote ? [{ id: 'grill-note', label: `Observação do chapeiro: ${grillNote}` }] : []),
          { id: 'rest-meat', label: 'Descansar brevemente a carne antes da montagem para preservar a suculência' },
        ],
      },
      {
        id: 'assembly',
        title: '4. Montagem e finalização',
        steps: [
          { id: 'sauce-base', label: 'Aplicar o molho na base do pão selado' },
          { id: 'build', label: 'Montar os vegetais/acompanhamentos e posicionar o disco com queijo derretido' },
          { id: 'extras', label: 'Adicionar extras (bacon, cebola, picles ou ovo) e fechar com a tampa do pão' },
          {
            id: 'finish',
            label:
              usageProfile === 'business'
                ? 'Conferir o pedido, finalizar a apresentação e embalar ou servir'
                : 'Finalizar os lanches e servir imediatamente',
          },
        ],
      },
    ];
  }, [results, recipe, usageProfile, butcherInstructions, grillInstructions]);

  const signature = useMemo(
    () => groups.flatMap(group => group.steps.map(step => `${step.id}:${step.label}`)).join('|'),
    [groups],
  );

  useEffect(() => {
    setChecked({});
    setStepIndex(0);
  }, [signature]);

  const flatSteps = groups.flatMap(group => group.steps.map(step => ({ ...step, group: group.title })));
  const currentStep = flatSteps[Math.min(stepIndex, flatSteps.length - 1)];
  const totalSteps = groups.reduce((sum, group) => sum + group.steps.length, 0);
  const doneSteps = groups.reduce(
    (sum, group) => sum + group.steps.filter(step => Boolean(checked[step.id])).length,
    0,
  );

  const toggleStep = (id: string) => {
    setChecked(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <details className={`wb-section wb-planning ${focused ? 'kitchen-focused-shell' : ''}`} open={focused || defaultOpen}>
      <summary>{focused ? 'Modo cozinha (tela focada)' : 'Modo cozinha'}</summary>
      <p>Marque as etapas durante o preparo. A lista é reiniciada ao sair da tela.</p>
      <div className="kitchen-toolbar">
        <button
          className="wb-secondary"
          type="button"
          onClick={() => {
            hapticTick('light');
            setFocused(prev => !prev);
          }}
        >
          {focused ? 'Sair da tela focada' : 'Tela focada'}
        </button>
        <button className="wb-secondary" type="button" aria-pressed={stepByStep} onClick={() => setStepByStep(value => !value)}>{stepByStep ? 'Ver todas as etapas' : 'Ver uma etapa por vez'}</button>
        <button
          className="wb-secondary"
          type="button"
          onClick={async () => {
            if (lock) {
              await lock.release();
              setLock(null);
              setAwake(false);
              return;
            }
            try {
              const next = await navigator.wakeLock.request('screen');
              setLock(next);
              setAwake(true);
              next.addEventListener('release', () => {
                setLock(null);
                setAwake(false);
              });
            } catch {
              onNotify('Não foi possível manter a tela acesa neste dispositivo.');
            }
          }}
        >
          {awake ? 'Permitir que a tela apague' : 'Manter tela acesa'}
        </button>
        <button
          className="wb-secondary"
          type="button"
          disabled={doneSteps === 0}
          onClick={() => setChecked({})}
        >
          Limpar marcações
        </button>
        <span className="kitchen-progress" role="status">
          {doneSteps} de {totalSteps} etapas concluídas
        </span>
      </div>
      <div className="wb-kitchen-timer" aria-label="Timer de chapa">
        <div className="wb-timer-display" role="timer" aria-live="off">{formatTimer(timerSeconds)}</div>
        <div className="wb-timer-presets" role="group" aria-label="Presets de tempo">
          {([
            [90, 'Smash', '1m30'],
            [180, 'Médio', '3m00'],
            [120, 'Descanso', '2m00'],
          ] as const).map(([secs, label, time]) => (
            <button
              key={secs}
              type="button"
              className="wb-secondary"
              aria-pressed={timerPreset === secs}
              aria-label={`${label} (${time})`}
              onClick={() => {
                hapticTick('light');
                setTimerRunning(false);
                setTimerPreset(secs);
                setTimerSeconds(secs);
              }}
            >
              <strong>{label}</strong><small>{time}</small>
            </button>
          ))}
        </div>
        <div className="wb-timer-actions">
          <button
            type="button"
            className="wb-primary"
            onClick={() => {
              hapticTick('light');
              if (!timerRunning && timerSeconds === 0) setTimerSeconds(timerPreset);
              setTimerRunning(prev => !prev);
            }}
          >
            {timerRunning ? 'Pausar' : 'Iniciar'}
          </button>
          <button
            type="button"
            className="wb-secondary"
            onClick={() => {
              hapticTick('light');
              setTimerRunning(false);
              setTimerSeconds(timerPreset);
            }}
          >
            Zerar
          </button>
        </div>
      </div>
      {stepByStep && currentStep && <div className="kitchen-group wb-step-guide">
        <h4>{currentStep.group} · Etapa {stepIndex + 1} de {totalSteps}</h4>
        <label><input type="checkbox" checked={Boolean(checked[currentStep.id])} onChange={() => toggleStep(currentStep.id)} /> {currentStep.label}</label>
        <div className="wb-production-actions"><button type="button" className="wb-secondary" disabled={stepIndex === 0} onClick={() => setStepIndex(index => Math.max(0, index - 1))}>Anterior</button><button type="button" className="wb-primary" disabled={stepIndex >= totalSteps - 1} onClick={() => setStepIndex(index => Math.min(totalSteps - 1, index + 1))}>Próxima etapa</button></div>
      </div>}
      {!stepByStep && groups.map(group => (
        <div className="kitchen-group" key={group.id}>
          <h4 className="kitchen-group-title">{group.title}</h4>
          <ul className="kitchen-list">
            {group.steps.map(step => {
              const isDone = Boolean(checked[step.id]);
              return (
                <li key={step.id} className={isDone ? 'is-done' : undefined}>
                  <label>
                    <input
                      type="checkbox"
                      checked={isDone}
                      onChange={() => toggleStep(step.id)}
                    />
                    <span>{step.label}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <div className="kitchen-guide" aria-label="Orientações para cocção">
        <h4>Confira a cocção com termômetro</h4>
        <p>O tempo varia com a espessura e o equipamento. Para carne moída, verifique a temperatura no centro e siga as orientações sanitárias aplicáveis; aparência e tempo não garantem segurança.</p>
      </div>
      {usageProfile === 'business' && (() => {
        const parsedActual = Number(actualGrindWeight);
        const hasValidActual = actualGrindWeight.trim() !== '' && Number.isFinite(parsedActual) && parsedActual > 0 && results.total > 0;
        const lossGrams = hasValidActual ? results.total - parsedActual : 0;
        const lossPercent = hasValidActual ? (lossGrams / results.total) * 100 : 0;
        return (
          <div className="kitchen-yield-check">
            <div className="wb-field">
              <label htmlFor="actual-grind-weight">Peso real após moagem (g)</label>
              <input
                id="actual-grind-weight"
                type="number"
                inputMode="numeric"
                min="0"
                step="10"
                onFocus={selectAllOnFocus}
                placeholder={`Esperado: ${results.total.toLocaleString('pt-BR', { maximumFractionDigits: 0 })} g`}
                value={actualGrindWeight}
                onChange={e => setActualGrindWeight(e.target.value)}
              />
            </div>
            {hasValidActual && (
              <p className="kitchen-yield-result" role="status">
                {lossGrams >= 0
                  ? `Perda real: ${lossGrams.toLocaleString('pt-BR', { maximumFractionDigits: 0 })} g (${lossPercent.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%)`
                  : `Acima do previsto em ${Math.abs(lossGrams).toLocaleString('pt-BR', { maximumFractionDigits: 0 })} g (+${Math.abs(lossPercent).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%)`}
              </p>
            )}
          </div>
        );
      })()}
    </details>
  );
}

const LEGACY_KEYS = ['pao', 'queijo', 'bacon', 'molho', 'embalagem', 'outros'] as const;
const SANDWICH_STORAGE_KEY = 'burger-master-sandwich-costs-v2';

function readInitialSandwichCosts(): Record<string, number> {
  const saved = readStored<Record<string, number> | null>(SANDWICH_STORAGE_KEY, null);
  if (saved && typeof saved === 'object' && !Array.isArray(saved)) return saved;

  const legacy = readStored<number[] | null>('burger-master-sandwich-costs', null);
  const migrated: Record<string, number> = {};
  if (Array.isArray(legacy)) {
    LEGACY_KEYS.forEach((key, index) => {
      migrated[key] = Math.max(0, Number(legacy[index]) || 0);
    });
  }
  return migrated;
}

export function SandwichCosts({
  costs,
  usageProfile,
  units,
  items,
  values,
  onChangeValues,
  quantities,
  packages,
  onChangePackages,
  discsPerSandwich,
  completeSandwiches,
}: {
  costs: ProductionCosts;
  usageProfile: UsageProfile;
  units: number;
  items: Supply[];
  values: Record<string, number>;
  onChangeValues(values: Record<string, number>): void;
  quantities: Record<string, number>;
  packages: Record<string, PackagePrice>;
  onChangePackages(packages: Record<string, PackagePrice>): void;
  discsPerSandwich: number;
  completeSandwiches: number;
}) {
  const [margin, setMargin] = useState(() => {
    const saved = readStored('burger-master-desired-margin', 60);
    return Number.isFinite(saved) ? Math.max(0, Math.min(95, saved)) : 60;
  });
  const [cardFee, setCardFee] = useState(() => {
    const saved = readStored('burger-master-card-fee', 3.5);
    return Number.isFinite(saved) ? Math.max(0, Math.min(50, saved)) : 3.5;
  });
  const [deliveryFee, setDeliveryFee] = useState(() => {
    const saved = readStored('burger-master-delivery-fee', 23);
    return Number.isFinite(saved) ? Math.max(0, Math.min(60, saved)) : 23;
  });

  const visibleItems =
    usageProfile === 'domestic'
      ? items.filter(item => !item.businessOnly)
      : items;

  const effectiveCosts = Object.fromEntries(visibleItems.map(item => [item.key, packages[item.key]?.mode === 'package'
    ? packageUnitCost(quantities[item.key] ?? item.defaultQty, item.unit, packages[item.key])
    : Number(values[item.key]) || 0]));
  const invalidPackages = visibleItems.filter(item => packages[item.key]?.mode === 'package' && effectiveCosts[item.key] === null);
  const extras = visibleItems.reduce((sum, item) => sum + (effectiveCosts[item.key] ?? 0), 0);
  const total = costs.perUnit * discsPerSandwich + extras;
  const isBusiness = usageProfile === 'business';
  const withoutCost = isBusiness ? supplyTotals(visibleItems, quantities, units).filter(item => item.perBurger > 0 && !(Number(effectiveCosts[item.key]) > 0)) : [];
  const counterDenom = 1 - (margin + cardFee) / 100;
  const deliveryDenom = 1 - (margin + deliveryFee) / 100;
  const counterPrice = counterDenom > 0.05 ? total / counterDenom : null;
  const deliveryPrice = deliveryDenom > 0.05 ? total / deliveryDenom : null;
  const cmvCounter = counterPrice && counterPrice > 0 ? (total / counterPrice) * 100 : null;
  const profitPerUnit = counterPrice !== null ? counterPrice * (1 - cardFee / 100) - total : null;
  const batchProfit = profitPerUnit !== null ? profitPerUnit * completeSandwiches : null;

  return (
    <details id="sandwich-costs" className="wb-section wb-planning">
      <summary>{isBusiness ? 'Custo do lanche, CMV e precificação' : 'Custo estimado por lanche'}</summary>
      <p>
        {isBusiness
          ? 'Informe os custos extras por lanche e as taxas de venda para calcular preço balcão, delivery, CMV e lucro líquido.'
          : 'Opcional: informe quanto gasta nos ingredientes da montagem para estimar cada lanche do churrasco ou jantar.'}
      </p>
      {withoutCost.length > 0 && <p className="wb-supply-warning" role="status">Estes itens têm quantidade na lista de compras, mas custo zero ou não informado no CMV: {withoutCost.map(item => item.label).join(', ')}. Revise os valores; mantenha zero se não houver custo.</p>}
      {invalidPackages.length > 0 && <p className="wb-supply-warning" role="status">Preencha o tamanho e confirme a unidade da embalagem: {invalidPackages.map(item => item.label).join(', ')}. O custo é parcial até corrigir.</p>}
      <div className="wb-controls">
        {visibleItems.map(item => (
          <div className="wb-field" key={item.key}>
            <label htmlFor={`cost-mode-${item.key}`}>{item.label}</label>
            <select id={`cost-mode-${item.key}`} value={packages[item.key]?.mode ?? 'manual'} onChange={e => onChangePackages({ ...packages, [item.key]: { mode: e.target.value as 'manual' | 'package', size: packages[item.key]?.size ?? 0, price: packages[item.key]?.price ?? 0, unit: item.unit } })}>
              <option value="manual">Custo manual por lanche</option><option value="package">Calcular pela embalagem</option>
            </select>
            {packages[item.key]?.mode === 'package' ? <>
              <label htmlFor={`pack-size-${item.key}`}>Quantidade por embalagem ({item.unit})</label>
              <input id={`pack-size-${item.key}`} type="number" min="0" step="any" inputMode="decimal" value={packages[item.key]?.unit === item.unit ? packages[item.key]?.size || '' : ''} onChange={e => onChangePackages({ ...packages, [item.key]: { ...packages[item.key], unit: item.unit, size: Math.max(0, Number(e.target.value) || 0) } })} />
              <label htmlFor={`pack-price-${item.key}`}>Preço da embalagem (R$)</label>
              <input id={`pack-price-${item.key}`} type="number" min="0" step="any" inputMode="decimal" value={packages[item.key]?.price ?? 0} onFocus={selectAllOnFocus} onChange={e => onChangePackages({ ...packages, [item.key]: { ...packages[item.key], price: Math.max(0, Number(e.target.value) || 0) } })} />
              <small>Quantidade por lanche: {quantities[item.key] ?? item.defaultQty} {item.unit} · custo: {effectiveCosts[item.key] === null ? 'informe quantidade e preço da embalagem' : money(effectiveCosts[item.key] ?? 0)}. Para custo zero, use o modo manual.</small>
            </> : <><label htmlFor={`extra-${item.key}`}>Custo por lanche (R$)</label><input
              id={`extra-${item.key}`}
              type="number"
              min="0"
              step="0.01"
              placeholder="0"
              value={values[item.key] ? String(values[item.key]) : '0'}
              onFocus={selectAllOnFocus}
              onChange={e => {
                const next = { ...values, [item.key]: Math.max(0, Number(e.target.value) || 0) };
                onChangeValues(next);
              }}
            /></>}
          </div>
        ))}
      </div>
      {isBusiness && (
        <div className="wb-controls">
          <div className="wb-field">
            <label htmlFor="desired-margin">Margem líquida desejada (%)</label>
            <input
              id="desired-margin"
              type="number"
              min="0"
              max="90"
              step="0.5"
              placeholder="0"
              value={String(margin)}
              onFocus={selectAllOnFocus}
              onChange={e => {
                const next = Math.max(0, Math.min(90, Number(e.target.value) || 0));
                setMargin(next);
                writeStored('burger-master-desired-margin', next);
              }}
            />
          </div>
          <div className="wb-field">
            <label htmlFor="card-fee">Taxa de cartão / maquininha (%)</label>
            <input
              id="card-fee"
              type="number"
              min="0"
              max="50"
              step="0.1"
              placeholder="0"
              value={String(cardFee)}
              onFocus={selectAllOnFocus}
              onChange={e => {
                const next = Math.max(0, Math.min(50, Number(e.target.value) || 0));
                setCardFee(next);
                writeStored('burger-master-card-fee', next);
              }}
            />
          </div>
          <div className="wb-field">
            <label htmlFor="delivery-fee">Taxa de delivery / app (%)</label>
            <input
              id="delivery-fee"
              type="number"
              min="0"
              max="60"
              step="0.1"
              placeholder="0"
              value={String(deliveryFee)}
              onFocus={selectAllOnFocus}
              onChange={e => {
                const next = Math.max(0, Math.min(60, Number(e.target.value) || 0));
                setDeliveryFee(next);
                writeStored('burger-master-delivery-fee', next);
              }}
            />
          </div>
        </div>
      )}
      <div className="wb-event-result">
        <strong>
          {costs.missing.length || invalidPackages.length ? 'Custo parcial' : isBusiness ? 'Custo por lanche' : 'Custo estimado do lanche'}:{' '}
          {money(total)}
        </strong>
        {isBusiness && (
          costs.missing.length || invalidPackages.length ? (
            <span>Preencha os preços faltantes e as embalagens para calcular os preços sugeridos e o CMV.</span>
          ) : (
            <div className="wb-pricing-grid">
              <div>
                <small>Preço balcão (cartão {cardFee}%)</small>
                <strong>{counterPrice !== null ? money(counterPrice) : 'Margem + taxa ≥ 95%'}</strong>
              </div>
              <div>
                <small>Preço delivery (app {deliveryFee}%)</small>
                <strong>{deliveryPrice !== null ? money(deliveryPrice) : 'Margem + taxa ≥ 95%'}</strong>
              </div>
              <div>
                <small>CMV balcão</small>
                <strong>{cmvCounter !== null ? `${cmvCounter.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%` : '—'}</strong>
              </div>
              <div>
                <small>Lucro estimado (un. / {completeSandwiches} lanches completos)</small>
                <strong>
                  {profitPerUnit !== null && batchProfit !== null
                    ? `${money(profitPerUnit)} / ${money(batchProfit)}`
                    : '—'}
                </strong>
              </div>
            </div>
          )
        )}
        <span>Inclui apenas os custos e taxas informados.</span>
      </div>
    </details>
  );
}

const SERVICE_KIT_KEY = 'burger-master-service-kit-v1';
const PACKAGE_SIZE_KEY = 'burger-master-package-size-g';
const PACKAGE_SIZE_OPTIONS = [
  { value: 0, label: 'Peso exato (sem arredondar)' },
  { value: 500, label: 'Embalagens de 500 g' },
  { value: 1000, label: 'Embalagens de 1 kg' },
  { value: 2000, label: 'Peças/pacotes de 2 kg' },
  { value: 5000, label: 'Peças/pacotes de 5 kg' },
] as const;

function readInitialServiceKit(): Record<string, number> {
  return loadSupplyQuantities(readStored<unknown>(SERVICE_KIT_KEY, null));
}

export function ServiceShoppingList({
  results,
  recipe,
  onNotify,
  items,
  costsByItem,
  onCatalogChange,
  onRequestConfirm,
  kit,
  onKitChange,
  packages,
  usageProfile,
  sandwiches,
}: {
  results: CalculationResult;
  recipe: Recipe;
  onNotify(message: string): void;
  items: Supply[];
  costsByItem: Record<string, number>;
  onCatalogChange(items: Supply[]): void;
  onRequestConfirm(request: ConfirmRequest): void;
  kit: Record<string, number>;
  onKitChange(kit: Record<string, number>): void;
  packages: Record<string, PackagePrice>;
  usageProfile: UsageProfile;
  sandwiches: number;
}) {
  const [newName, setNewName] = useState('');
  const [newUnit, setNewUnit] = useState<string>('un.');
  const [notes, setNotes] = useState<Record<string, string>>(() => readStored('burger-master-shopping-notes', {}));
  const [checked, setChecked] = useState<Record<string, boolean>>(() => readStored('burger-master-shopping-checked', {}));
  const [categories, setCategories] = useState<Record<string, string>>(() => readStored('burger-master-shopping-categories', {}));
  const [stock, setStock] = useState<Record<string, { unit: string; quantity: number; minimum: number }>>(() => readStored('burger-master-supply-stock-v1', {}));
  const updateStock = (key: string, unit: string, field: 'quantity' | 'minimum', value: string) => {
    const existing = stock[key]?.unit === unit ? stock[key] : { unit, quantity: 0, minimum: 0 };
    const parsed = Number(value);
    const next = { ...stock, [key]: { ...existing, [field]: Number.isFinite(parsed) ? Math.max(0, parsed) : 0 } };
    try { localStorage.setItem('burger-master-supply-stock-v1', JSON.stringify(next)); setStock(next); }
    catch { onNotify('Não foi possível salvar o estoque neste dispositivo.'); }
  };
  const categoryFor = (key: string) => categories[key] || ({ pao: 'Pães', queijo: 'Laticínios', alface: 'Hortifrúti', tomate: 'Hortifrúti', cebola: 'Hortifrúti', picles: 'Hortifrúti', bacon: 'Carnes', ovo: 'Laticínios', molho: 'Molhos', embalagem: 'Embalagens', sache: 'Embalagens' } as Record<string, string>)[key] || 'Outros';
  const [packageSizeG, setPackageSizeG] = useState<number>(() => {
    const saved = readStored(PACKAGE_SIZE_KEY, 0);
    return Number.isFinite(saved) && saved >= 0 ? saved : 0;
  });

  const fmtWeight = (grams: number) =>
    grams >= 1000
      ? `${(grams / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 3 })} kg`
      : `${grams.toLocaleString('pt-BR', { maximumFractionDigits: 3 })} g`;

  const formatWithPackage = (grams: number) => {
    if (packageSizeG <= 0 || grams <= 0) return fmtWeight(grams);
    const packs = Math.ceil(grams / packageSizeG);
    const leftover = packs * packageSizeG - grams;
    const packLabel = packs === 1 ? 'emb.' : 'emb.';
    const base = `${fmtWeight(grams)} → ${packs} ${packLabel} de ${fmtWeight(packageSizeG)}`;
    return leftover > 1 ? `${base} (sobra ${fmtWeight(leftover)})` : base;
  };

  const visibleItems = usageProfile === 'domestic' ? items.filter(item => !item.businessOnly) : items;
  const kitLines = supplyTotals(visibleItems, kit, sandwiches).map(item => {
    const { perBurger, totalQty } = item;
    const formatted =
      item.unit === 'g'
        ? fmtWeight(totalQty)
        : `${totalQty.toLocaleString('pt-BR', { maximumFractionDigits: 3 })} ${item.unit}`;
    const available = stock[item.key]?.unit === item.unit ? Math.max(0, Number(stock[item.key].quantity) || 0) : 0;
    const toBuy = remainingToBuy(totalQty, available);
    const packs = packageCount(toBuy, item.unit, packages[item.key]);
    const category = categoryFor(item.key);
    return { ...item, perBurger, totalQty, formatted, available, toBuy, packs, category };
  });

  const activeKitLines = kitLines.filter(line => line.totalQty > 0);
  const missingQuantities = kitLines.filter(line => (Number(costsByItem[line.key]) || 0) > 0 && line.perBurger === 0);
  const fatLabel = recipe.fatSource ? `Gordura (${recipe.fatSource})` : 'Gordura animal';
  const meatLines = aggregateMeats(results.meats).map(meat => {
    const key = meatStockKey(meat.name);
    const available = stock[key]?.unit === 'g' ? Math.max(0, Number(stock[key].quantity) || 0) : 0;
    return { ...meat, key, available, toBuy: remainingToBuy(meat.weight, available) };
  });
  const fatKey = `fat:${(recipe.fatSource || 'animal').trim().toLocaleLowerCase('pt-BR')}`;
  const fatAvailable = stock[fatKey]?.unit === 'g' ? Math.max(0, Number(stock[fatKey].quantity) || 0) : 0;
  const fatToBuy = remainingToBuy(results.fat, fatAvailable);
  const meatDescription = (required: number, available: number, toBuy: number) => `necessário ${fmtWeight(required)} · estoque ${fmtWeight(available)} · comprar ${formatWithPackage(toBuy)}`;

  const copyOrShare = async () => {
    const text = [
      `LISTA DE COMPRAS DO SERVIÇO — ${recipe.name}`,
      `Lote: ${results.units} discos de ${recipe.unitWeight} g · insumos para ${sandwiches} lanches`,
      ...(packageSizeG > 0 ? [`Embalagem base: ${fmtWeight(packageSizeG)} (arredondado para cima)`] : []),
      '',
      'CARNES E GORDURA:',
      ...meatLines.map(m => `- ${m.name}: ${meatDescription(m.weight, m.available, m.toBuy)}${notes[`meat-${m.name}`] ? ` · ${notes[`meat-${m.name}`]}` : ''}`),
      `- ${fatLabel}: ${meatDescription(results.fat, fatAvailable, fatToBuy)}${notes.fat ? ` · ${notes.fat}` : ''}`,
      ...Array.from(new Set(activeKitLines.map(line => line.category))).flatMap(category => [
        '', `${category.toLocaleUpperCase('pt-BR')}:`, ...activeKitLines.filter(line => line.category === category).map(line => `- ${line.label}: necessário ${line.formatted} · estoque ${line.available.toLocaleString('pt-BR')} ${line.unit} · comprar ${line.toBuy.toLocaleString('pt-BR', { maximumFractionDigits: 3 })} ${line.unit}${line.packs ? ` (${line.packs} emb. de ${packages[line.key].size} ${line.unit})` : ''}${notes[line.key] ? ` · ${notes[line.key]}` : ''}`),
      ]),
    ].join('\n');
    try {
      const outcome = await shareReport(text);
      onNotify(
        outcome === 'shared'
          ? 'Lista de compras pronta para compartilhar.'
          : 'Lista de compras copiada para a área de transferência.',
      );
    } catch {
      onNotify('Não foi possível compartilhar a lista agora.');
    }
  };

  return (
    <details id="service-shopping" className="wb-section wb-planning">
      <summary>{usageProfile === 'domestic' ? 'Lista de compras para casa' : 'Lista de compras completa do serviço'}</summary>
      <p>Defina as quantidades por lanche para calcular a compra do lote atual ({results.units} discos, insumos para {sandwiches} lanches). Para ver embalagens arredondadas dos insumos, configure o tamanho no custo por embalagem. Os dados ficam salvos apenas neste dispositivo e navegador.</p>
      {missingQuantities.length > 0 && <p className="wb-supply-warning" role="status">Há custo no CMV, mas nenhuma quantidade para compra em: {missingQuantities.map(item => item.label).join(', ')}. Informe as quantidades que deseja incluir.</p>}
      <div className="wb-field">
        <label htmlFor="shopping-package-size">Arredondamento de compra (carnes e gordura)</label>
        <select
          id="shopping-package-size"
          value={packageSizeG}
          onChange={e => {
            const next = Number(e.target.value) || 0;
            setPackageSizeG(next);
            writeStored(PACKAGE_SIZE_KEY, next);
          }}
        >
          {PACKAGE_SIZE_OPTIONS.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      <div className="wb-controls">
        {visibleItems.map(item => (
          <div className="wb-field" key={item.key}>
            <label htmlFor={`kit-${item.key}`}>{item.label} ({item.unit}/lanche)</label>
            <input
              id={`kit-${item.key}`}
              type="number"
              min="0"
              step="any"
              placeholder="0"
              value={String(kit[item.key] ?? item.defaultQty)}
              onFocus={selectAllOnFocus}
              onChange={e => {
                const next = { ...kit, [item.key]: Math.max(0, Number(e.target.value) || 0) };
                onKitChange(next);
              }}
            />
          </div>
        ))}
      </div>
      <details className="wb-supply-editor">
        <summary>Estoque de carnes, gordura e insumos</summary>
        <p>Informe o estoque na unidade indicada. A compra considera a diferença para o lote; o estoque mínimo serve de alerta e o estoque não é baixado automaticamente.</p>
        <h3>Carnes e gordura (g)</h3>
        <div className="wb-controls">{[...meatLines.map(m => ({ key: m.key, label: m.name })), { key: fatKey, label: fatLabel }].map(item => {
          const entry = stock[item.key]?.unit === 'g' ? stock[item.key] : { unit: 'g', quantity: 0, minimum: 0 };
          return <div className="wb-field" key={item.key}>
            <label htmlFor={`stock-${item.key}`}>{item.label} em estoque (g)</label>
            <input id={`stock-${item.key}`} type="number" inputMode="decimal" min="0" step="any" value={entry.quantity} onFocus={selectAllOnFocus} onChange={event => updateStock(item.key, 'g', 'quantity', event.target.value)} />
            <label htmlFor={`stock-min-${item.key}`}>Estoque mínimo (g)</label>
            <input id={`stock-min-${item.key}`} type="number" inputMode="decimal" min="0" step="any" value={entry.minimum} onFocus={selectAllOnFocus} onChange={event => updateStock(item.key, 'g', 'minimum', event.target.value)} />
            {entry.minimum > 0 && entry.quantity < entry.minimum && <small>Estoque abaixo do mínimo informado.</small>}
          </div>;
        })}</div>
        <h3>Demais insumos</h3>
        <div className="wb-controls">{visibleItems.map(item => {
          const entry = stock[item.key]?.unit === item.unit ? stock[item.key] : { unit: item.unit, quantity: 0, minimum: 0 };
          return <div className="wb-field" key={item.key}>
            <label htmlFor={`stock-${item.key}`}>{item.label} em estoque ({item.unit})</label>
            <input id={`stock-${item.key}`} type="number" inputMode="decimal" min="0" step="any" value={entry.quantity} onFocus={selectAllOnFocus} onChange={event => updateStock(item.key, item.unit, 'quantity', event.target.value)} />
            <label htmlFor={`stock-min-${item.key}`}>Estoque mínimo ({item.unit})</label>
            <input id={`stock-min-${item.key}`} type="number" inputMode="decimal" min="0" step="any" value={entry.minimum} onFocus={selectAllOnFocus} onChange={event => updateStock(item.key, item.unit, 'minimum', event.target.value)} />
            {entry.minimum > 0 && entry.quantity < entry.minimum && <small>Estoque abaixo do mínimo informado.</small>}
          </div>;
        })}</div>
      </details>
      <details className="wb-supply-editor">
        <summary>Editar cadastro de insumos</summary>
        <p>Alterações de nome e unidade aparecem também no CMV. Os valores em dinheiro e as quantidades são independentes.</p>
        {visibleItems.map(item => <div className="wb-supply-editor-row" key={item.key}>
          <label><span>Nome</span><input type="text" maxLength={80} defaultValue={item.label} onBlur={event => {
            const name = event.currentTarget.value.trim();
            if (!name || items.some(other => other.key !== item.key && other.label.toLocaleLowerCase('pt-BR') === name.toLocaleLowerCase('pt-BR'))) {
              event.currentTarget.value = item.label;
              onNotify('Informe um nome de insumo que ainda não exista.');
              return;
            }
            if (name !== item.label) onCatalogChange(items.map(other => other.key === item.key ? { ...other, label: name } : other));
          }} /></label>
          <label><span>Unidade por lanche</span><select value={item.unit} onChange={event => {
            const unit = event.currentTarget.value;
            if (unit === item.unit) return;
            onRequestConfirm({ title: 'Alterar unidade?', message: `A quantidade numérica de ${item.label} será mantida, sem conversão. Revise-a após mudar para ${unit}.`, confirmLabel: 'Alterar unidade', onConfirm: () => onCatalogChange(items.map(other => other.key === item.key ? { ...other, unit } : other)) });
          }}>{SUPPLY_UNITS.map(unit => <option key={unit} value={unit}>{unit}</option>)}</select></label>
          <label><span>Categoria</span><select value={categoryFor(item.key)} onChange={event => { const next = { ...categories, [item.key]: event.target.value }; setCategories(next); writeStored('burger-master-shopping-categories', next); }}>{['Outros', 'Carnes', 'Pães', 'Hortifrúti', 'Laticínios', 'Molhos', 'Embalagens'].map(category => <option key={category}>{category}</option>)}</select></label>
          <button type="button" className="wb-secondary" aria-label={`Remover ${item.label} do cadastro`} onClick={() => onRequestConfirm({
            title: 'Remover insumo?', message: `${item.label} deixará de aparecer na lista de compras e no CMV, e seu custo não entrará nos cálculos. Adicionar novamente o nome criará um novo item sem os valores anteriores.`, confirmLabel: 'Remover', tone: 'danger', onConfirm: () => onCatalogChange(items.filter(other => other.key !== item.key)),
          })}>Remover</button>
        </div>)}
        <div className="wb-supply-editor-row wb-supply-add">
          <label><span>Novo insumo</span><input type="text" maxLength={80} value={newName} onChange={event => setNewName(event.target.value)} placeholder="Ex.: batata" /></label>
          <label><span>Unidade por lanche</span><select value={newUnit} onChange={event => setNewUnit(event.target.value)}>{SUPPLY_UNITS.map(unit => <option key={unit} value={unit}>{unit}</option>)}</select></label>
          <button type="button" className="wb-secondary" onClick={() => {
            const label = newName.trim();
            if (!label || items.some(item => item.label.toLocaleLowerCase('pt-BR') === label.toLocaleLowerCase('pt-BR'))) { onNotify('Informe um nome de insumo que ainda não exista.'); return; }
            const key = `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
            onCatalogChange([...items, { key, label, unit: newUnit, defaultQty: 0 }]);
            setNewName('');
          }}>Adicionar</button>
        </div>
      </details>
      <div className="wb-shopping-summary">
        <p>Marque o que já comprou. As marcações permanecem salvas; revise ou limpe ao mudar o lote.</p>
        <h3>Carnes e gordura</h3><ul>
          {meatLines.map((m, idx) => (
            <li key={`shop-meat-${idx}`} className="wb-shopping-item">
              <label><input type="checkbox" checked={Boolean(checked[`meat-${m.name}`])} onChange={e => { const next = { ...checked, [`meat-${m.name}`]: e.target.checked }; setChecked(next); writeStored('burger-master-shopping-checked', next); }} /> {m.name}</label>
              <strong>{meatDescription(m.weight, m.available, m.toBuy)}</strong>
              <input type="text" aria-label={`Observação de compra para ${m.name}`} maxLength={120} placeholder="Fornecedor ou observação (opcional)" value={notes[`meat-${m.name}`] || ''} onChange={e => { const next = { ...notes, [`meat-${m.name}`]: e.target.value }; setNotes(next); writeStored('burger-master-shopping-notes', next); }} />
            </li>
          ))}
          <li className="wb-shopping-item">
            <label><input type="checkbox" checked={Boolean(checked.fat)} onChange={e => { const next = { ...checked, fat: e.target.checked }; setChecked(next); writeStored('burger-master-shopping-checked', next); }} /> {fatLabel}</label>
            <strong>{meatDescription(results.fat, fatAvailable, fatToBuy)}</strong>
            <input type="text" aria-label="Observação de compra para gordura" maxLength={120} placeholder="Fornecedor ou observação (opcional)" value={notes.fat || ''} onChange={e => { const next = { ...notes, fat: e.target.value }; setNotes(next); writeStored('burger-master-shopping-notes', next); }} />
          </li>
        </ul>
        {Array.from(new Set(activeKitLines.map(line => line.category))).map(category => <div key={category}>
          <h3>{category}</h3><ul>{activeKitLines.filter(line => line.category === category).map(line => <li key={line.key} className="wb-shopping-item">
            <label><input type="checkbox" checked={Boolean(checked[line.key])} onChange={e => { const next = { ...checked, [line.key]: e.target.checked }; setChecked(next); writeStored('burger-master-shopping-checked', next); }} /> <span>{line.label}</span></label>
            <strong>Necessário: {line.formatted} · estoque: {line.available.toLocaleString('pt-BR')} {line.unit} · comprar: {line.toBuy.toLocaleString('pt-BR', { maximumFractionDigits: 3 })} {line.unit}{line.packs ? ` · ${line.packs} emb. de ${packages[line.key].size} ${line.unit}` : ''}</strong>
            <input type="text" aria-label={`Observação de compra para ${line.label}`} maxLength={120} placeholder="Marca ou fornecedor (opcional)" value={notes[line.key] || ''} onChange={e => { const next = { ...notes, [line.key]: e.target.value }; setNotes(next); writeStored('burger-master-shopping-notes', next); }} />
          </li>)}</ul></div>)}
        <button className="wb-text" type="button" onClick={() => { setChecked({}); writeStored('burger-master-shopping-checked', {}); }}>Limpar marcações de compra</button>
        <button className="wb-secondary" type="button" onClick={copyOrShare}>
          Copiar / Compartilhar lista completa
        </button>
      </div>
    </details>
  );
}

type SavedMeal = { id: string; name: string; profile: UsageProfile; recipe: Recipe; items: Supply[]; kit: Record<string, number>; values: Record<string, number>; packages: Record<string, PackagePrice>; discsPerSandwich?: number };
const MEALS_KEY = 'burger-master-meal-recipes-v1';

function SavedMeals({ profile, recipe, items, kit, values, packages, discsPerSandwich, onApply, onNotify, onRequestConfirm }: {
  profile: UsageProfile; recipe: Recipe; items: Supply[]; kit: Record<string, number>; values: Record<string, number>; packages: Record<string, PackagePrice>;
  discsPerSandwich: number;
  onApply(meal: SavedMeal): boolean; onNotify(message: string): void; onRequestConfirm(request: ConfirmRequest): void;
}) {
  const [name, setName] = useState('');
  const [meals, setMeals] = useState<SavedMeal[]>(() => {
    const data = readStored<unknown>(MEALS_KEY, []);
    return Array.isArray(data) ? data.filter((m): m is SavedMeal => Boolean(m && typeof m.id === 'string' && typeof m.name === 'string' && (m.profile === 'domestic' || m.profile === 'business') && m.recipe && Array.isArray(m.recipe.meats) && Array.isArray(m.items) && m.kit && m.values && m.packages)) : [];
  });
  const save = (next: SavedMeal[]) => {
    try { localStorage.setItem(MEALS_KEY, JSON.stringify(next)); setMeals(next); return true; }
    catch { onNotify('Não foi possível salvar as fichas neste dispositivo.'); return false; }
  };
  return <details className="wb-section wb-planning" id="meal-recipes">
    <summary>{profile === 'domestic' ? 'Meus lanches para casa' : 'Fichas dos lanches'}</summary>
    <p>Salve o blend, as quantidades e os custos informados. Os preços das carnes serão os atuais ao carregar a ficha.</p>
    <div className="wb-field"><label htmlFor="meal-name">Nome da ficha</label><input id="meal-name" value={name} maxLength={80} onChange={e => setName(e.target.value)} placeholder="Ex.: especial da casa" /></div>
    <button type="button" className="wb-secondary" onClick={() => {
      const label = name.trim();
      if (!label) { onNotify('Informe um nome para salvar a ficha.'); return; }
      const meal: SavedMeal = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, name: label, profile, recipe, items, kit, values, packages, discsPerSandwich };
      if (save([...meals, meal])) { setName(''); onNotify('Ficha salva neste dispositivo.'); }
    }}>Salvar ficha atual</button>
    {meals.filter(meal => meal.profile === profile).map(meal => <div className="wb-meal-item" key={meal.id}>
      <div><strong>{meal.name}</strong><small>{meal.recipe.name}</small></div>
      <button type="button" className="wb-secondary" onClick={() => onRequestConfirm({ title: 'Carregar ficha?', message: `A ficha ${meal.name} substituirá o blend e as quantidades, embalagens e custos de montagem atuais. Os preços das carnes não serão alterados.`, confirmLabel: 'Carregar ficha', onConfirm: () => { if (onApply({ ...meal, items: loadSupplyCatalog(meal.items) })) onNotify('Ficha carregada. Confira as quantidades e os preços atuais.'); } })}>Carregar</button>
      <button type="button" className="wb-text" aria-label={`Excluir ficha ${meal.name}`} onClick={() => onRequestConfirm({ title: 'Excluir ficha?', message: `A ficha ${meal.name} será removida deste dispositivo.`, confirmLabel: 'Excluir', tone: 'danger', onConfirm: () => { if (save(meals.filter(m => m.id !== meal.id))) onNotify('Ficha removida.'); } })}>Excluir</button>
    </div>)}
  </details>;
}

export function SupplyTools({ costs, usageProfile, units, results, recipe, setRecipe, discsPerSandwich, setDiscsPerSandwich, onNotify, onRequestConfirm }: {
  costs: ProductionCosts; usageProfile: UsageProfile; units: number; results: CalculationResult; recipe: Recipe;
  setRecipe(recipe: Recipe): void;
  discsPerSandwich: number; setDiscsPerSandwich(value: number): void;
  onNotify(message: string): void; onRequestConfirm(request: ConfirmRequest): void;
}) {
  const [items, setItems] = useState<Supply[]>(() => loadSupplyCatalog(readStored<unknown>(SUPPLY_CATALOG_KEY, null)));
  const [values, setValues] = useState<Record<string, number>>(readInitialSandwichCosts);
  const [kit, setKit] = useState<Record<string, number>>(readInitialServiceKit);
  const [packages, setPackages] = useState<Record<string, PackagePrice>>(() => readStored('burger-master-package-prices-v1', {}));
  const sandwiches = sandwichCount(units, discsPerSandwich);

  const saveCatalog = (next: Supply[]) => {
    setItems(next);
    try { localStorage.setItem(SUPPLY_CATALOG_KEY, JSON.stringify(next)); }
    catch { onNotify('Não foi possível salvar o cadastro de insumos neste dispositivo.'); }
  };
  const saveCosts = (next: Record<string, number>) => {
    setValues(next);
    try { localStorage.setItem(SANDWICH_STORAGE_KEY, JSON.stringify(next)); }
    catch { onNotify('Não foi possível salvar os custos neste dispositivo.'); }
  };
  const saveKit = (next: Record<string, number>) => {
    setKit(next);
    try { localStorage.setItem(SERVICE_KIT_KEY, JSON.stringify(next)); }
    catch { onNotify('Não foi possível salvar as quantidades neste dispositivo.'); }
  };
  const savePackages = (next: Record<string, PackagePrice>) => {
    setPackages(next);
    try { localStorage.setItem('burger-master-package-prices-v1', JSON.stringify(next)); }
    catch { onNotify('Não foi possível salvar os preços das embalagens neste dispositivo.'); }
  };

  return <>
    <SavedMeals profile={usageProfile} recipe={recipe} items={items} kit={kit} values={values} packages={packages} discsPerSandwich={discsPerSandwich} onNotify={onNotify} onRequestConfirm={onRequestConfirm}
      onApply={meal => {
        const merged = [...items.filter(item => !meal.items.some(saved => saved.key === item.key)), ...meal.items];
        const zeros = Object.fromEntries(merged.map(item => [item.key, 0]));
        const nextKit = { ...zeros, ...meal.kit }, nextCosts = { ...zeros, ...meal.values };
        const mealDiscs = Number.isInteger(meal.discsPerSandwich) && meal.discsPerSandwich! >= 1 && meal.discsPerSandwich! <= 4 ? meal.discsPerSandwich! : 1;
        const entries: Array<[string, unknown]> = [[SUPPLY_CATALOG_KEY, merged], [SERVICE_KIT_KEY, nextKit], [SANDWICH_STORAGE_KEY, nextCosts], ['burger-master-package-prices-v1', meal.packages], ['burger-master-discs-per-sandwich', mealDiscs]];
        try {
          const previous = entries.map(([key]) => [key, localStorage.getItem(key)] as const);
          try { entries.forEach(([key, value]) => localStorage.setItem(key, JSON.stringify(value))); }
          catch (error) { previous.forEach(([key, value]) => { try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); } catch { /* Storage unavailable. */ } }); throw error; }
          setItems(merged); setKit(nextKit); setValues(nextCosts); setPackages(meal.packages); setDiscsPerSandwich(mealDiscs); setRecipe(meal.recipe);
          return true;
        } catch { onNotify('Não foi possível carregar a ficha neste dispositivo.'); return false; }
      }} />
    <section className="wb-section"><div className="wb-field"><label htmlFor="discs-per-sandwich">Discos de carne por lanche</label><select id="discs-per-sandwich" value={discsPerSandwich} onChange={e => setDiscsPerSandwich(Number(e.target.value))}>{[1, 2, 3, 4].map(n => <option key={n} value={n}>{n} {n === 1 ? 'disco' : 'discos'}</option>)}</select><small>{units} discos · insumos para até {sandwiches} lanches, arredondados para cima.{units % discsPerSandwich !== 0 ? ' O último lanche pode não ter todos os discos.' : ''}</small></div></section>
    <SandwichCosts costs={costs} usageProfile={usageProfile} units={sandwiches} items={items} values={values} onChangeValues={saveCosts} quantities={kit} packages={packages} onChangePackages={savePackages} discsPerSandwich={discsPerSandwich} completeSandwiches={Math.floor(units / discsPerSandwich)} />
    <ServiceShoppingList results={results} recipe={recipe} onNotify={onNotify}
      items={items} costsByItem={Object.fromEntries(items.map(item => [item.key, packages[item.key]?.mode === 'package' ? packageUnitCost(kit[item.key] ?? item.defaultQty, item.unit, packages[item.key]) ?? 0 : values[item.key] ?? 0]))}
      onCatalogChange={saveCatalog} onRequestConfirm={onRequestConfirm} kit={kit} onKitChange={saveKit} packages={packages} usageProfile={usageProfile} sandwiches={sandwiches} />
  </>;
}

export function BackupTools({
  onNotify,
  onRequestConfirm,
}: {
  onNotify(message: string): void;
  onRequestConfirm(request: ConfirmRequest): void;
}) {
  const [message, setMessage] = useState('');
  const [pastedJson, setPastedJson] = useState('');
  const [lastBackup, setLastBackup] = useState(() => readStored('burger-master-last-backup', ''));
  const isNative = Capacitor.isNativePlatform();
  const recordBackup = () => { const now = new Date().toISOString(); setLastBackup(now); writeStored('burger-master-last-backup', now); };

  const validKey = (key: string) => key.startsWith('burger-master-') || key.startsWith('master-blend-');

  function buildBackupJson(): string {
    const data: Record<string, string> = {};
    for (const key of Object.keys(localStorage)) {
      if (validKey(key)) data[key] = localStorage.getItem(key)!;
    }
    return JSON.stringify({ format: 'master-blend-backup', version: 1, data }, null, 2);
  }

  function download() {
    try {
      const url = URL.createObjectURL(new Blob([buildBackupJson()], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'amazonia-blend-backup.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      recordBackup();
      onNotify('Download solicitado. Confira o arquivo no navegador.');
    } catch { onNotify('Não foi possível gerar o arquivo de backup.'); }
  }

  async function shareOrCopy() {
    try {
      const outcome = await shareReport(buildBackupJson());
      recordBackup();
      onNotify(
        outcome === 'shared'
          ? 'Backup pronto para compartilhar com outro aparelho.'
          : 'Backup JSON copiado. Cole no outro aparelho para sincronizar.',
      );
    } catch {
      onNotify('Não foi possível compartilhar o backup agora.');
    }
  }

  function restoreFromText(raw: string) {
    try {
      if (raw.length > 5_000_000) throw new Error('too-large');
      const parsed = JSON.parse(raw);
      if (
        parsed?.format !== 'master-blend-backup' ||
        parsed.version !== 1 ||
        !parsed.data ||
        typeof parsed.data !== 'object' ||
        Array.isArray(parsed.data)
      ) {
        throw new Error('invalid');
      }
      const entries = Object.entries(parsed.data);
      if (!entries.length || entries.some(([key, value]) => !validKey(key) || typeof value !== 'string')) {
        throw new Error('invalid-entries');
      }

      setMessage('');
      onRequestConfirm({
        title: 'Restaurar backup?',
        message: `Restaurar ${entries.length} registros? Os dados com as mesmas chaves serão substituídos.`,
        confirmLabel: 'Restaurar',
        tone: 'default',
        onConfirm: () => {
          const previous = entries.map(([key]) => [key, localStorage.getItem(key)] as const);
          try {
            entries.forEach(([key, value]) => localStorage.setItem(key, value as string));
          } catch {
            previous.forEach(([key, value]) =>
              value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value),
            );
            setMessage('Não foi possível gravar o backup neste aparelho.');
            return;
          }
          window.location.reload();
        },
      });
    } catch {
      setMessage('Não foi possível restaurar. Confira se o JSON é um backup válido.');
    }
  }

  async function restoreFile(file: File) {
    if (file.size > 5_000_000) {
      setMessage('Arquivo muito grande para um backup válido.');
      return;
    }
    restoreFromText(await file.text());
  }

  return (
    <details className="wb-section wb-planning">
      <summary>Backup e transferência entre dispositivos</summary>
      <p>
        Os dados ficam neste navegador ou aparelho e não são sincronizados automaticamente. Para transferir, gere um backup aqui e restaure o arquivo ou texto no outro dispositivo. Restaurar substitui os registros correspondentes.
      </p>
      <p>{lastBackup && !Number.isNaN(Date.parse(lastBackup)) ? `Última exportação ou cópia iniciada: ${new Date(lastBackup).toLocaleString('pt-BR')}.` : 'Nenhum backup gerado neste dispositivo.'} Confira se o arquivo ou texto foi salvo no destino.</p>
      <div className="wb-backup-actions">
        {!isNative && <button className="wb-secondary" type="button" onClick={download}>
          Exportar arquivo .json
        </button>}
        <button className="wb-secondary" type="button" onClick={shareOrCopy}>
          Compartilhar / Copiar JSON
        </button>
      </div>
      <div className="wb-field">
        <label htmlFor="backup-file">Restaurar arquivo .json</label>
        <input
          id="backup-file"
          type="file"
          accept=".json,application/json"
          onChange={e => {
            const file = e.target.files?.[0];
            if (file) void restoreFile(file);
            e.target.value = '';
          }}
        />
      </div>
      <div className="wb-field wb-backup-paste">
        <label htmlFor="backup-paste">Ou colar backup em texto (JSON)</label>
        <textarea
          id="backup-paste"
          rows={3}
          placeholder='Cole aqui o texto copiado ("master-blend-backup")…'
          value={pastedJson}
          onChange={e => setPastedJson(e.target.value)}
        />
        <button
          className="wb-secondary"
          type="button"
          disabled={!pastedJson.trim()}
          onClick={() => restoreFromText(pastedJson)}
        >
          Restaurar texto colado
        </button>
      </div>
      {message && <p role="alert">{message}</p>}
    </details>
  );
}
