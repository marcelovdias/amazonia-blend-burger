import React, { useEffect, useMemo, useState } from 'react';
import type { CalculationResult, Recipe } from '../types';
import type { ProductionCosts } from './productionCosts';
import { readStored, writeStored } from './storage';
import { shareReport } from './native';
import type { ConfirmRequest } from './AppModal';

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
  const [actualGrindWeight, setActualGrindWeight] = useState('');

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
  }, [signature]);

  const totalSteps = groups.reduce((sum, group) => sum + group.steps.length, 0);
  const doneSteps = groups.reduce(
    (sum, group) => sum + group.steps.filter(step => Boolean(checked[step.id])).length,
    0,
  );

  const toggleStep = (id: string) => {
    setChecked(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <details className="wb-section wb-planning" open={defaultOpen}>
      <summary>Modo cozinha</summary>
      <p>Marque as etapas durante o preparo. A lista é reiniciada ao sair da tela.</p>
      <div className="kitchen-toolbar">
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
      {groups.map(group => (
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
      <div className="kitchen-guide" aria-label="Guia rápido de ponto da carne">
        <h4>Guia de ponto e temperatura (POP)</h4>
        <dl className="kitchen-guide-grid">
          <div>
            <dt>Smash (≤ 100 g)</dt>
            <dd>Chapa 230–250 °C · 60–90 s prensado + 30–45 s com queijo</dd>
          </div>
          <div>
            <dt>Ao ponto (140–200 g)</dt>
            <dd>2,5–3 min por lado · Centro 60–65 °C</dd>
          </div>
          <div>
            <dt>Bem passado (140–200 g)</dt>
            <dd>4–5 min por lado · Centro 71 °C+</dd>
          </div>
        </dl>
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

const SANDWICH_ITEMS: ReadonlyArray<{ key: string; label: string; businessOnly?: boolean }> = [
  { key: 'pao', label: 'Pão' },
  { key: 'queijo', label: 'Queijo' },
  { key: 'alface', label: 'Alface' },
  { key: 'tomate', label: 'Tomate' },
  { key: 'cebola', label: 'Cebola' },
  { key: 'picles', label: 'Picles' },
  { key: 'bacon', label: 'Bacon' },
  { key: 'ovo', label: 'Ovo' },
  { key: 'molho', label: 'Molho' },
  { key: 'embalagem', label: 'Embalagem', businessOnly: true },
  { key: 'outros', label: 'Outros' },
];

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
}: {
  costs: ProductionCosts;
  usageProfile: UsageProfile;
  units: number;
}) {
  const [values, setValues] = useState<Record<string, number>>(readInitialSandwichCosts);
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
      ? SANDWICH_ITEMS.filter(item => !item.businessOnly)
      : SANDWICH_ITEMS;

  const extras = visibleItems.reduce((sum, item) => sum + (Number(values[item.key]) || 0), 0);
  const total = costs.perUnit + extras;
  const isBusiness = usageProfile === 'business';
  const counterDenom = 1 - (margin + cardFee) / 100;
  const deliveryDenom = 1 - (margin + deliveryFee) / 100;
  const counterPrice = counterDenom > 0.05 ? total / counterDenom : null;
  const deliveryPrice = deliveryDenom > 0.05 ? total / deliveryDenom : null;
  const cmvCounter = counterPrice && counterPrice > 0 ? (total / counterPrice) * 100 : null;
  const profitPerUnit = counterPrice !== null ? counterPrice * (1 - cardFee / 100) - total : null;
  const batchProfit = profitPerUnit !== null ? profitPerUnit * Math.max(1, units) : null;

  return (
    <details id="sandwich-costs" className="wb-section wb-planning">
      <summary>{isBusiness ? 'Custo do lanche, CMV e precificação' : 'Custo estimado por lanche'}</summary>
      <p>
        {isBusiness
          ? 'Informe os custos extras por lanche e as taxas de venda para calcular preço balcão, delivery, CMV e lucro líquido.'
          : 'Opcional: informe quanto gasta nos ingredientes da montagem para estimar cada lanche do churrasco ou jantar.'}
      </p>
      <div className="wb-controls">
        {visibleItems.map(item => (
          <div className="wb-field" key={item.key}>
            <label htmlFor={`extra-${item.key}`}>{item.label} (R$ por lanche)</label>
            <input
              id={`extra-${item.key}`}
              type="number"
              min="0"
              step="0.01"
              placeholder="0"
              value={values[item.key] ? String(values[item.key]) : '0'}
              onFocus={selectAllOnFocus}
              onChange={e => {
                const next = { ...values, [item.key]: Math.max(0, Number(e.target.value) || 0) };
                setValues(next);
                writeStored(SANDWICH_STORAGE_KEY, next);
              }}
            />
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
          {costs.missing.length ? 'Custo parcial' : isBusiness ? 'Custo por lanche' : 'Custo estimado do lanche'}:{' '}
          {money(total)}
        </strong>
        {isBusiness && (
          costs.missing.length ? (
            <span>Preencha os preços da carne para calcular os preços sugeridos e o CMV.</span>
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
                <small>Lucro líquido (un. / lote de {units})</small>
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

type ServiceKitItem = { key: string; label: string; unit: string; defaultQty: number };

const SERVICE_KIT_ITEMS: ReadonlyArray<ServiceKitItem> = [
  { key: 'pao', label: 'Pães', unit: 'un.', defaultQty: 1 },
  { key: 'queijo', label: 'Queijo', unit: 'fatias', defaultQty: 2 },
  { key: 'molho', label: 'Molho', unit: 'g', defaultQty: 30 },
  { key: 'bacon', label: 'Bacon', unit: 'fatias', defaultQty: 0 },
  { key: 'embalagem', label: 'Embalagens', unit: 'un.', defaultQty: 1 },
  { key: 'sache', label: 'Guardanapos / sachês', unit: 'un.', defaultQty: 2 },
];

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
  const saved = readStored<Record<string, number> | null>(SERVICE_KIT_KEY, null);
  const initial: Record<string, number> = {};
  SERVICE_KIT_ITEMS.forEach(item => {
    const val = saved && typeof saved === 'object' ? Number(saved[item.key]) : NaN;
    initial[item.key] = Number.isFinite(val) && val >= 0 ? val : item.defaultQty;
  });
  return initial;
}

export function ServiceShoppingList({
  results,
  recipe,
  onNotify,
}: {
  results: CalculationResult;
  recipe: Recipe;
  onNotify(message: string): void;
}) {
  const [kit, setKit] = useState<Record<string, number>>(readInitialServiceKit);
  const [packageSizeG, setPackageSizeG] = useState<number>(() => {
    const saved = readStored(PACKAGE_SIZE_KEY, 0);
    return Number.isFinite(saved) && saved >= 0 ? saved : 0;
  });

  const fmtWeight = (grams: number) =>
    grams >= 1000
      ? `${(grams / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} kg`
      : `${grams.toLocaleString('pt-BR', { maximumFractionDigits: 0 })} g`;

  const formatWithPackage = (grams: number) => {
    if (packageSizeG <= 0 || grams <= 0) return fmtWeight(grams);
    const packs = Math.ceil(grams / packageSizeG);
    const leftover = packs * packageSizeG - grams;
    const packLabel = packs === 1 ? 'emb.' : 'emb.';
    const base = `${fmtWeight(grams)} → ${packs} ${packLabel} de ${fmtWeight(packageSizeG)}`;
    return leftover > 1 ? `${base} (sobra ${fmtWeight(leftover)})` : base;
  };

  const kitLines = SERVICE_KIT_ITEMS.map(item => {
    const perBurger = Math.max(0, Number(kit[item.key]) || 0);
    const totalQty = perBurger * results.units;
    const formatted =
      item.unit === 'g'
        ? fmtWeight(totalQty)
        : `${totalQty.toLocaleString('pt-BR', { maximumFractionDigits: 0 })} ${item.unit}`;
    return { ...item, perBurger, totalQty, formatted };
  });

  const activeKitLines = kitLines.filter(line => line.totalQty > 0);
  const fatLabel = recipe.fatSource ? `Gordura (${recipe.fatSource})` : 'Gordura animal';

  const copyOrShare = async () => {
    const text = [
      `LISTA DE COMPRAS DO SERVIÇO — ${recipe.name}`,
      `Lote: ${results.units} lanches (${recipe.unitWeight} g/disco)`,
      ...(packageSizeG > 0 ? [`Embalagem base: ${fmtWeight(packageSizeG)} (arredondado para cima)`] : []),
      '',
      'CARNES E GORDURA:',
      ...results.meats.map(m => `- ${m.name}: ${formatWithPackage(m.weight)}`),
      `- ${fatLabel}: ${formatWithPackage(results.fat)}`,
      ...(activeKitLines.length
        ? ['', 'INSUMOS E EMBALAGENS:', ...activeKitLines.map(line => `- ${line.label}: ${line.formatted}`)]
        : []),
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
      <summary>Lista de compras completa do serviço</summary>
      <p>Defina a quantidade por lanche para consolidar carnes, insumos e embalagens do lote atual ({results.units} un.).</p>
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
        {SERVICE_KIT_ITEMS.map(item => (
          <div className="wb-field" key={item.key}>
            <label htmlFor={`kit-${item.key}`}>{item.label} ({item.unit}/lanche)</label>
            <input
              id={`kit-${item.key}`}
              type="number"
              min="0"
              step={item.unit === 'g' ? '5' : '1'}
              placeholder="0"
              value={String(kit[item.key] ?? item.defaultQty)}
              onFocus={selectAllOnFocus}
              onChange={e => {
                const next = { ...kit, [item.key]: Math.max(0, Number(e.target.value) || 0) };
                setKit(next);
                writeStored(SERVICE_KIT_KEY, next);
              }}
            />
          </div>
        ))}
      </div>
      <div className="wb-shopping-summary">
        <ul>
          {results.meats.map((m, idx) => (
            <li key={`shop-meat-${idx}`}>
              <span>{m.name}</span>
              <strong>{formatWithPackage(m.weight)}</strong>
            </li>
          ))}
          <li>
            <span>{fatLabel}</span>
            <strong>{formatWithPackage(results.fat)}</strong>
          </li>
          {activeKitLines.map(line => (
            <li key={`shop-kit-${line.key}`}>
              <span>{line.label}</span>
              <strong>{line.formatted}</strong>
            </li>
          ))}
        </ul>
        <button className="wb-secondary" type="button" onClick={copyOrShare}>
          Copiar / Compartilhar lista completa
        </button>
      </div>
    </details>
  );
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

  const validKey = (key: string) => key.startsWith('burger-master-') || key.startsWith('master-blend-');

  function buildBackupJson(): string {
    const data: Record<string, string> = {};
    for (const key of Object.keys(localStorage)) {
      if (validKey(key)) data[key] = localStorage.getItem(key)!;
    }
    return JSON.stringify({ format: 'master-blend-backup', version: 1, data }, null, 2);
  }

  function download() {
    const url = URL.createObjectURL(new Blob([buildBackupJson()], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'master-blend-backup.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onNotify('Arquivo de backup exportado.');
  }

  async function shareOrCopy() {
    try {
      const outcome = await shareReport(buildBackupJson());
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
      <summary>Backup e sincronização (Android ↔ Windows/Web)</summary>
      <p>
        Exporte ou copie seus dados (favoritos, preços, custos e pedidos) para sincronizar entre o aplicativo Android e o
        PWA instalado no Windows.
      </p>
      <div className="wb-backup-actions">
        <button className="wb-secondary" type="button" onClick={download}>
          Exportar arquivo .json
        </button>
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
