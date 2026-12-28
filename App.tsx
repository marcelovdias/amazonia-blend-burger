import React, { useState, useMemo, useEffect } from 'react';
import { printReport, hapticTick } from './src/native';
import { Recipe, CalculationResult, SuggestedBlend, MeatComponent } from './types';
import { BURGER_SIZES, SUGGESTED_PRICES } from './src/constants';
import { BLEND_ORIGIN_LABELS, getRecipeOrigin } from './src/data/blends';
import { DEFAULT_MEAT_PRICES } from './src/data/meatPrices';
import CalculatorWorkspace from './src/CalculatorWorkspace';
import { AppModal, ConfirmDialog, type ConfirmRequest } from './src/AppModal';
import { usePersistentText } from './src/usePersistentText';
import { readStored, writeStored } from './src/storage';
import { bounded, DEFAULT_YIELD, purchaseForYield, YieldSettings } from './src/productionPlanning';
import { calculateProductionCosts, parsePrice, type ProductionCosts } from './src/productionCosts';
import { PRODUCTION_ORDER_PREFIX, readProductionOrders, saveProductionOrder, deleteProductionOrder, type ProductionOrder } from './src/productionOrders';
import { useRegisterSW } from 'virtual:pwa-register/react';

const DEFAULT_RECIPE: Recipe = {
  name: 'Alamo Blend Original',
  origin: 'house',
  fatRatio: 0.25,
  meats: [
    { name: 'Peito Limpo', ratio: 0.5 },
    { name: 'Acém Limpo', ratio: 0.5 }
  ],
  unitWeight: 140,
  grindMethod: 'Moído 2x no disco médio'
};


const MeatEditor = ({ recipe, setRecipe, onClose }: {
  recipe: Recipe;
  setRecipe: React.Dispatch<React.SetStateAction<Recipe>>;
  onClose(): void;
}) => {
  const [localMeats, setLocalMeats] = useState<MeatComponent[]>([...recipe.meats]);
  const [localName, setLocalName] = useState(recipe.id ? `${recipe.name} (Novo)` : recipe.name);
  const [localGrindMethod, setLocalGrindMethod] = useState(recipe.grindMethod || '');
  const [localFatSource, setLocalFatSource] = useState(recipe.fatSource || '');

  const totalRatioPercent = Math.round(localMeats.reduce((sum, m) => sum + (m.ratio || 0), 0) * 100);
  const isValid = localName.trim().length > 0 && localMeats.length > 0 && localMeats.some(m => (m.ratio || 0) > 0);

  const updateMeat = (index: number, field: keyof MeatComponent, value: string | number) => {
    const newMeats = [...localMeats];
    newMeats[index] = { ...newMeats[index], [field]: value };
    setLocalMeats(newMeats);
  };
  const addMeat = () => {
    setLocalMeats([...localMeats, { name: 'Nova Carne', ratio: 0.1 }]);
  };
  const removeMeat = (index: number) => {
    if (localMeats.length <= 1) return;
    setLocalMeats(localMeats.filter((_, i) => i !== index));
  };
  const handleSave = () => {
    if (!isValid) return;
    setRecipe({
      ...recipe,
      name: localName.trim(),
      meats: localMeats,
      grindMethod: localGrindMethod.trim() || 'Moído 2x no disco médio',
      fatSource: localFatSource.trim() || undefined,
      id: undefined,
      source: 'custom',
      origin: 'house',
    });
    onClose();
  };

  return (
    <AppModal
      title="Editar composição"
      subtitle={recipe.id ? 'Salva uma cópia personalizada no lote atual' : 'Personalize os cortes e a moagem do blend'}
      icon="fas fa-layer-group"
      maxWidth="md"
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className="wb-secondary">Cancelar</button>
          <button type="button" onClick={handleSave} disabled={!isValid} className="wb-primary">Salvar blend</button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="wb-field" style={{ marginBottom: 0 }}>
          <label htmlFor="editor-blend-name">Nome do blend</label>
          <input
            id="editor-blend-name"
            type="text"
            value={localName}
            onChange={(e) => setLocalName(e.target.value)}
            placeholder="Ex.: Meu Blend Premium"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="wb-field" style={{ marginBottom: 0 }}>
            <label htmlFor="editor-grind-method">Método de moagem</label>
            <input
              id="editor-grind-method"
              type="text"
              value={localGrindMethod}
              onChange={(e) => setLocalGrindMethod(e.target.value)}
              placeholder="Ex.: Moído 2x no disco médio"
            />
          </div>
          <div className="wb-field" style={{ marginBottom: 0 }}>
            <label htmlFor="editor-fat-source">Fonte de gordura (opcional)</label>
            <input
              id="editor-fat-source"
              type="text"
              value={localFatSource}
              onChange={(e) => setLocalFatSource(e.target.value)}
              placeholder="Ex.: Gordura do peito"
            />
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-sm font-bold text-[#2C1E16]">Composição das carnes</h3>
            <span className="text-xs font-bold text-[#61554c]">
              Soma: {totalRatioPercent}%
              {totalRatioPercent !== 100 && <span className="font-normal"> · normalizada automaticamente</span>}
            </span>
          </div>

          {localMeats.map((m, idx) => {
            const pct = Math.round((m.ratio || 0) * 100);
            return (
              <div key={idx} className="wb-modal-card space-y-3">
                <div className="flex items-end gap-2">
                  <div className="wb-field flex-1" style={{ marginBottom: 0 }}>
                    <label htmlFor={`meat-name-${idx}`}>Corte {idx + 1}</label>
                    <input
                      id={`meat-name-${idx}`}
                      type="text"
                      value={m.name}
                      onChange={(e) => updateMeat(idx, 'name', e.target.value)}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeMeat(idx)}
                    disabled={localMeats.length <= 1}
                    aria-label={`Remover ${m.name || `corte ${idx + 1}`}`}
                    className="w-12 h-12 flex-shrink-0 flex items-center justify-center text-[#b91c1c] hover:bg-red-50 rounded-lg transition-colors disabled:opacity-30"
                  >
                    <i className="fas fa-trash-alt text-sm" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    aria-label={`Proporção de ${m.name || `corte ${idx + 1}`}`}
                    min="1"
                    max="100"
                    value={Math.max(1, Math.min(100, pct))}
                    onChange={(e) => updateMeat(idx, 'ratio', parseFloat(e.target.value) / 100)}
                    className="wb-range flex-1"
                  />
                  <div className="w-20 flex items-center bg-white border border-[#bca895] rounded-md px-2 h-12">
                    <input
                      type="number"
                      aria-label={`Percentual de ${m.name || `corte ${idx + 1}`}`}
                      step="1"
                      min="1"
                      max="100"
                      value={pct}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (Number.isFinite(val)) updateMeat(idx, 'ratio', Math.max(0, Math.min(100, val)) / 100);
                      }}
                      className="w-full bg-transparent font-bold text-sm text-[#2C1E16] text-right outline-none"
                    />
                    <span className="text-xs font-bold text-[#61554c] ml-1 select-none">%</span>
                  </div>
                </div>
              </div>
            );
          })}

          <button type="button" onClick={addMeat} className="wb-secondary w-full">
            <i className="fas fa-plus" aria-hidden="true" /> Adicionar corte
          </button>
        </div>
      </div>
    </AppModal>
  );
};

type CostsModalProps = {
  setPrices: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  costResults: ProductionCosts;
  sellingPrice: number;
  setSellingPrice(value: number): void;
  onClose(): void;
  unitWeight: number;
  onRequestConfirm(request: ConfirmRequest): void;
  disabledEscape?: boolean;
};

const formatDraft = (value: number | null) => (value && value > 0 ? value.toString().replace('.', ',') : '');

const CostsModal = ({ setPrices, costResults, sellingPrice, setSellingPrice, onClose, unitWeight, onRequestConfirm, disabledEscape }: CostsModalProps) => {
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>(() =>
    Object.fromEntries(costResults.items.map(item => [item.key, formatDraft(item.pricePerKg)]))
  );
  const [sellingDraft, setSellingDraft] = useState(() => formatDraft(sellingPrice));

  const suggestedPrice = SUGGESTED_PRICES[unitWeight] || 0;
  const partial = costResults.missing.length > 0;

  return (
    <AppModal
      title="Preços e custos"
      subtitle="Valores de compra por kg e simulação de venda"
      icon="fas fa-coins"
      maxWidth="md"
      onClose={onClose}
      disabledEscape={disabledEscape}
      footer={
        <>
          <button
            type="button"
            className="wb-secondary"
            onClick={() => {
              onRequestConfirm({
                title: 'Restaurar preços padrão?',
                message: 'Todos os preços cadastrados voltarão para os valores padrão da base local.',
                confirmLabel: 'Restaurar',
                tone: 'danger',
                onConfirm: () => {
                  setPrices(DEFAULT_MEAT_PRICES);
                  setPriceDrafts(Object.fromEntries(
                    costResults.items.map(item => [item.key, formatDraft(DEFAULT_MEAT_PRICES[item.key] ?? null)])
                  ));
                },
              });
            }}
          >
            <i className="fas fa-undo" aria-hidden="true" /> Restaurar padrões
          </button>
          <button type="button" onClick={onClose} className="wb-primary">Fechar</button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-[#2C1E16]">Preços de compra (R$/kg)</h3>
          {partial && (
            <p role="status" className="wb-modal-card text-sm" style={{ background: '#fff1df', borderColor: '#d88b57', color: '#75320e' }}>
              Informe os preços faltantes para completar o custo do lote.
            </p>
          )}
          <div className="grid grid-cols-1 gap-2">
            {costResults.items.map(item => (
              <label key={item.key} className="wb-modal-card flex items-center justify-between gap-3" style={{ padding: '12px 14px' }}>
                <span className="text-sm font-bold text-[#2C1E16] min-w-0">
                  {item.label}
                  {item.pricePerKg === null && <span className="block text-xs font-medium text-[#a42917]">Preço faltante</span>}
                </span>
                <span className="flex items-center gap-2 flex-shrink-0">
                  <span aria-hidden="true" className="text-xs font-bold text-[#61554c]">R$</span>
                  <input
                    aria-label={`Preço por kg de ${item.label}`}
                    aria-invalid={item.pricePerKg === null}
                    type="text"
                    inputMode="decimal"
                    value={priceDrafts[item.key] ?? formatDraft(item.pricePerKg)}
                    onChange={event => {
                      const raw = event.target.value;
                      setPriceDrafts(prev => ({ ...prev, [item.key]: raw }));
                      const value = parsePrice(raw);
                      if (value >= 0) {
                        setPrices(previous => ({ ...previous, [item.key]: value }));
                      }
                    }}
                    onBlur={event => {
                      const value = parsePrice(event.currentTarget.value);
                      setPriceDrafts(prev => ({ ...prev, [item.key]: formatDraft(value) }));
                      setPrices(previous => ({ ...previous, [item.key]: value }));
                    }}
                    className="w-24 min-h-12 bg-white border border-[#bca895] px-2.5 rounded-md font-bold text-right text-sm text-[#2C1E16] aria-[invalid=true]:border-[#D9381E]"
                  />
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-3 pt-4 border-t border-[#e8e0d8]">
          <h3 className="text-sm font-bold text-[#2C1E16]">Simulador de venda (R$/un.)</h3>
          <div className="wb-modal-card space-y-3">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="costs-selling-price" className="text-sm font-bold text-[#2C1E16]">Preço de venda</label>
              <div className="flex items-center gap-2">
                <span aria-hidden="true" className="text-xs font-bold text-[#61554c]">R$</span>
                <input
                  id="costs-selling-price"
                  aria-label="Preço de venda por disco"
                  type="text"
                  inputMode="decimal"
                  value={sellingDraft}
                  onChange={event => {
                    const raw = event.target.value;
                    setSellingDraft(raw);
                    const value = parsePrice(raw);
                    if (value >= 0) setSellingPrice(value);
                  }}
                  onBlur={event => {
                    const value = parsePrice(event.currentTarget.value);
                    setSellingDraft(formatDraft(value));
                    setSellingPrice(value);
                  }}
                  className="w-28 min-h-12 bg-white border border-[#bca895] px-3 rounded-md font-bold text-right text-base text-[#2C1E16]"
                />
              </div>
            </div>
            {suggestedPrice > 0 && (
              <button
                type="button"
                className="wb-modal-chip"
                onClick={() => {
                  setSellingPrice(suggestedPrice);
                  setSellingDraft(formatDraft(suggestedPrice));
                }}
              >
                <i className="fas fa-tag" aria-hidden="true" />
                Aplicar sugerido ({suggestedPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}/un.)
              </button>
            )}
          </div>
        </div>

        <div className="wb-modal-summary-dark space-y-4">
          <div className="grid grid-cols-2 gap-4 border-b border-white/15 pb-3">
            <div>
              <span className="wb-modal-summary-label">{partial ? 'Custo parcial / disco' : 'Custo por disco'}</span>
              <span className="text-xl font-bold tabular-nums">{costResults.perUnit.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
            </div>
            <div className="text-right">
              <span className="wb-modal-summary-label">{partial ? 'Custo parcial do lote' : 'Custo total do lote'}</span>
              <span className="text-xl font-bold tabular-nums text-[#f6bd7d]">{costResults.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
            </div>
          </div>

          {costResults.profit !== null && costResults.margin !== null ? (
            <div className="flex justify-between items-center gap-3">
              <div>
                <span className="wb-modal-summary-label wb-modal-summary-profit font-bold">Lucro bruto / un.</span>
                <p className="text-xs text-[#d6ccc4] mt-0.5">Margem: {costResults.margin.toFixed(1)}%</p>
              </div>
              <span className="text-2xl font-bold wb-modal-summary-profit tabular-nums">{costResults.profit.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
            </div>
          ) : (
            <p className="text-sm text-[#e8e0d8]">
              {partial ? 'Cadastre os preços faltantes para calcular a margem.' : 'Informe um preço de venda para calcular a margem.'}
            </p>
          )}
        </div>
      </div>
    </AppModal>
  );
};

const Manual = ({ onClose }: { onClose(): void }) => (
  <AppModal title="Dicas profissionais" icon="fas fa-lightbulb" maxWidth="lg" onClose={onClose}>
    <div className="space-y-4 text-[#2C1E16]">
      {[
        {
          icon: 'fas fa-drumstick-bite',
          title: '1. O blend de carnes',
          items: [
            <><strong>Proporção ideal:</strong> O equilíbrio clássico é de <strong>20% de gordura</strong> para suculência e sabor.</>,
            <><strong>Cortes do dianteiro:</strong> Use <strong>acém, peito e pescoço</strong> — mais sabor e melhor custo.</>,
            <><strong>Evite cortes nobres sozinhos:</strong> Misture cortes para criar complexidade.</>,
          ],
        },
        {
          icon: 'fas fa-cogs',
          title: '2. Moagem e textura',
          items: [
            <><strong>Moagem dupla:</strong> Moa carne e gordura juntas <strong>duas vezes</strong> para distribuição uniforme.</>,
            <><strong>Disco médio:</strong> Evite moer fino demais para não compactar o disco.</>,
            <><strong>Carne gelada:</strong> Mantenha próxima de 0°C para não emulsionar a gordura.</>,
          ],
        },
        {
          icon: 'fas fa-hand-holding',
          title: '3. Moldagem e peso',
          items: [
            <><strong>Peso padrão:</strong> <strong>160g a 180g</strong> para altos; <strong>60g a 90g</strong> para smash burgers.</>,
            <><strong>Depressão central:</strong> Em burgers altos, pressione levemente o centro para não estufar.</>,
            <><strong>Sem temperos internos:</strong> Misture apenas carne e gordura.</>,
          ],
        },
        {
          icon: 'fas fa-fire',
          title: '4. O preparo',
          items: [
            <><strong>Chapa bem quente:</strong> Essencial para a <strong>Reação de Maillard</strong>.</>,
            <><strong>Não aperte:</strong> Exceto no smash inicial, apertar expulsa os sucos.</>,
            <><strong>Selagem do pão:</strong> Sele com manteiga para proteger contra umidade.</>,
          ],
        },
        {
          icon: 'fas fa-check-circle',
          title: '5. Finalização',
          items: [
            <><strong>Descanso:</strong> Deixe descansar <strong>30 a 60 segundos</strong> antes de servir.</>,
            <><strong>Ordem:</strong> Queijo sobre a carne na chapa; folhas longe do calor direto.</>,
          ],
        },
        {
          icon: 'fas fa-snowflake',
          title: '6. Temperatura e armazenamento',
          items: [
            <><strong>Equipamentos frios:</strong> Resfrie o moedor e as peças antes de usar.</>,
            <><strong>Congelamento:</strong> Separe por papel manteiga por até 3 meses; descongele na geladeira.</>,
            <><strong>Sal apenas na chapa:</strong> O sal na massa desidrata a carne.</>,
          ],
        },
      ].map(section => (
        <section key={section.title} className="wb-modal-card space-y-2.5">
          <h3 className="text-sm font-bold text-[#2C1E16] flex items-center gap-2">
            <i className={`${section.icon} text-[#D9381E]`} aria-hidden="true" /> {section.title}
          </h3>
          <ul className="space-y-1.5 list-disc pl-5 text-sm text-[#61554c] leading-relaxed">
            {section.items.map((item, idx) => <li key={idx}>{item}</li>)}
          </ul>
        </section>
      ))}
    </div>
  </AppModal>
);

const HistoryModal = ({ onClose, onOpenCare, onOpenDIY }: { onClose(): void; onOpenCare(): void; onOpenDIY(): void }) => (
  <AppModal
    title="Enciclopédia burger"
    icon="fas fa-book-open"
    maxWidth="lg"
    onClose={onClose}
    footer={
      <>
        <button type="button" onClick={onOpenCare} className="wb-secondary">
          <i className="fas fa-shield-heart" aria-hidden="true" /> Segurança
        </button>
        <button type="button" onClick={onOpenDIY} className="wb-secondary">
          <i className="fas fa-tools" aria-hidden="true" /> Equipamentos
        </button>
      </>
    }
  >
    <div className="space-y-6 text-[#2C1E16]">
      <section className="space-y-2.5">
        <h3 className="text-base font-bold flex items-center gap-2">
          <i className="fas fa-globe-americas text-[#D9381E]" aria-hidden="true" /> A jornada mundial
        </h3>
        <div className="space-y-2 text-sm leading-relaxed text-[#61554c]">
          <p>
            Tudo começou com técnicas de carne picada na Ásia Central que chegaram ao porto de <strong>Hamburgo, na Alemanha</strong>, evoluindo para o &ldquo;Hamburg Steak&rdquo;.
          </p>
          <p>
            No século XIX, imigrantes levaram a receita aos EUA. Marcos como a <strong>Louis&apos; Lunch (1900)</strong> e a <strong>Feira Mundial de St. Louis (1904)</strong> consolidaram o formato entre duas fatias de pão.
          </p>
        </div>
      </section>

      <section className="space-y-2.5">
        <h3 className="text-base font-bold flex items-center gap-2">
          <i className="fas fa-map-marker-alt text-[#D9381E]" aria-hidden="true" /> O hambúrguer no Brasil
        </h3>
        <p className="text-sm leading-relaxed text-[#61554c]">
          Chegou ao Brasil em <strong>1952</strong> com o primeiro <strong>Bob&apos;s</strong> em Copacabana (RJ), fundado por Robert Falkenburg. Depois de se popularizar nas lanchonetes de bairro, hoje vive a fase artesanal focada na qualidade do blend e da moagem.
        </p>
      </section>

      <section className="space-y-3">
        <h3 className="text-base font-bold flex items-center gap-2">
          <i className="fas fa-fire text-[#D9381E]" aria-hidden="true" /> Métodos de preparo e tempos
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { name: 'Churrasqueira', time: '8–12 min', text: 'Gordura 20–25%. Braseiro forte, 4–5 min de cada lado para ponto médio. Descanso de 2 min.' },
            { name: 'Chapa / Smash', time: '3–6 min', text: 'Gordura 15–25%. Chapa bem quente. Para smash, pressione por 10s.' },
            { name: 'Air Fryer', time: '10–15 min', text: 'Gordura 15%. Pré-aqueça a 200°C. 6 min de um lado, vire e deixe mais 4–6 min.' },
            { name: 'Forno', time: '15–20 min', text: 'Gordura 18%. 220°C em grade suspensa. Use termômetro: 55°C interno para ponto.' },
          ].map(method => (
            <div key={method.name} className="wb-modal-card space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-[#2C1E16]">{method.name}</h4>
                <span className="wb-origin">{method.time}</span>
              </div>
              <p className="text-sm text-[#61554c] leading-relaxed">{method.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-base font-bold flex items-center gap-2">
          <i className="fas fa-trophy text-[#D9381E]" aria-hidden="true" /> Referências do Brasil
        </h3>
        <div className="space-y-2.5">
          {[
            { name: 'Madero (PR/SP)', text: 'Blend característico com fraldinha na composição, sabor intenso e suculência.' },
            { name: 'Z Deli Style (SP)', text: 'Inspirado nas delicatessens de Nova York, clássico com 25% de gordura (acém e peito).' },
            { name: 'The Debetti Dry Aged (SP)', text: 'Carnes maturadas a seco, blend com 20% de gordura e sabor amanteigado.' },
            { name: 'TT Burger Style (RJ)', text: 'Técnica francesa com ingredientes brasileiros e foco na qualidade dos cortes.' },
          ].map(house => (
            <div key={house.name} className="wb-modal-card">
              <h4 className="text-sm font-bold text-[#2C1E16]">{house.name}</h4>
              <p className="text-sm text-[#61554c] mt-1 leading-relaxed">{house.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  </AppModal>
);

const CareModal = ({ onClose, onBack }: { onClose(): void; onBack(): void }) => (
  <AppModal
    title="Atenção sanitária"
    icon="fas fa-exclamation-triangle"
    tone="danger"
    maxWidth="md"
    onClose={onClose}
    onBack={onBack}
    footer={
      <button type="button" onClick={onBack} className="wb-secondary">
        <i className="fas fa-arrow-left" aria-hidden="true" /> Voltar para enciclopédia
      </button>
    }
  >
    <div className="space-y-4">
      <p className="wb-modal-card wb-modal-card--danger text-sm font-medium leading-relaxed">
        Zona de perigo: entre 5°C e 60°C as bactérias se multiplicam rapidamente. Mantenha a carne sempre refrigerada.
      </p>
      <ul className="space-y-3 text-sm text-[#2C1E16] leading-relaxed">
        <li className="flex gap-2.5 items-start"><i className="fas fa-check text-[#b91c1c] mt-1" aria-hidden="true" /> Lave as mãos e utensílios antes e após manipular carne crua.</li>
        <li className="flex gap-2.5 items-start"><i className="fas fa-check text-[#b91c1c] mt-1" aria-hidden="true" /> Não utilize a mesma tábua para carne e vegetais (contaminação cruzada).</li>
        <li className="flex gap-2.5 items-start"><i className="fas fa-check text-[#b91c1c] mt-1" aria-hidden="true" /> Hambúrgueres de procedência desconhecida devem ser bem passados (71°C interno).</li>
      </ul>
    </div>
  </AppModal>
);

const DIYModal = ({ onClose, onBack }: { onClose(): void; onBack(): void }) => (
  <AppModal
    title="Equipamentos DIY"
    icon="fas fa-tools"
    tone="neutral"
    maxWidth="md"
    onClose={onClose}
    onBack={onBack}
    footer={
      <button type="button" onClick={onBack} className="wb-secondary">
        <i className="fas fa-arrow-left" aria-hidden="true" /> Voltar para enciclopédia
      </button>
    }
  >
    <div className="space-y-3">
      {[
        { icon: 'fas fa-cog', title: 'Moedor improvisado', text: 'Use o processador em pulsos curtos com a carne quase congelada para não virar pasta.' },
        { icon: 'fas fa-circle', title: 'Aro de moldar', text: 'Use uma tampa de pote de conserva ou um aro limpo e atóxico.' },
        { icon: 'fas fa-compress-arrows-alt', title: 'Prensa smash', text: 'Uma espátula rígida e um peso (como outra panela de fundo reto) funcionam bem.' },
      ].map(item => (
        <div key={item.title} className="wb-modal-card flex gap-3 items-start">
          <i className={`${item.icon} text-[#77523c] text-base mt-1`} aria-hidden="true" />
          <div>
            <h3 className="text-sm font-bold text-[#2C1E16]">{item.title}</h3>
            <p className="text-sm text-[#61554c] mt-0.5 leading-relaxed">{item.text}</p>
          </div>
        </div>
      ))}
    </div>
  </AppModal>
);

const RecipesModal = ({ onClose }: { onClose(): void }) => (
  <AppModal title="Receitas profissionais" icon="fas fa-utensils" maxWidth="lg" onClose={onClose}>
    <div className="space-y-6">
      <section className="space-y-3">
        <h3 className="text-base font-bold text-[#2C1E16] flex items-center gap-2">
          <i className="fas fa-egg text-[#D9381E]" aria-hidden="true" /> Maioneses
        </h3>
        <div className="space-y-3">
          {[
            { tag: 'Base', title: 'Maionese clássica', text: 'No liquidificador: 1 ovo inteiro, 1 colher de chá de mostarda, suco de meio limão e sal. Bata e adicione óleo em fio fino até dar ponto firme. Dica: óleo de girassol gelado estabiliza melhor.' },
            { tag: 'Defumada', title: 'Maionese de bacon', text: 'Frite 100g de bacon em cubos até dourar. Coe a gordura e deixe esfriar. Bata 1 ovo, alho (opcional), mostarda e sal, emulsionando com a gordura do bacon fria e óleo complementar. Misture o bacon crocante.' },
            { tag: 'Fresca', title: 'Maionese verde de ervas', text: 'Na base clássica, adicione salsinha, cebolinha, 1 dente de alho pequeno e manjericão fresco. Para mais cremosidade, acrescente 1 colher de cream cheese.' },
            { tag: 'Leve', title: 'Maionese de leite e iogurte natural', text: 'Bata 100ml de leite, 1 colher de chá de mostarda, alho, 1 colher de chá de mel, suco de 1 limão e sal. Adicione óleo em fio fino até firmar, depois incorpore 1 copo de iogurte natural.' },
          ].map(item => (
            <div key={item.title} className="wb-modal-card space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-[#2C1E16]">{item.title}</h4>
                <span className="wb-origin">{item.tag}</span>
              </div>
              <p className="text-sm text-[#61554c] leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-base font-bold text-[#2C1E16] flex items-center gap-2">
          <i className="fas fa-seedling text-[#D9381E]" aria-hidden="true" /> Acompanhamentos
        </h3>
        <div className="wb-modal-card space-y-1.5">
          <h4 className="text-sm font-bold text-[#2C1E16]">Cebola caramelizada</h4>
          <p className="text-sm text-[#61554c] leading-relaxed">
            Fatie 3 cebolas grandes. Em fogo baixo, derreta manteiga e cozinhe as cebolas com uma pitada de sal por 30–40 min mexendo sempre. Finalize com um toque de shoyu ou vinagre balsâmico.
          </p>
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-base font-bold text-[#2C1E16] flex items-center gap-2">
          <i className="fas fa-pepper-hot text-[#D9381E]" aria-hidden="true" /> Molhos rápidos
        </h3>
        <ul className="wb-modal-card space-y-2 list-disc pl-5 text-sm text-[#61554c] leading-relaxed">
          <li><strong className="text-[#2C1E16]">BBQ caseiro:</strong> Ketchup, melaço, mostarda, vinagre e especiarias.</li>
          <li><strong className="text-[#2C1E16]">Special sauce:</strong> Maionese, ketchup, relish, vinagre e açúcar.</li>
          <li><strong className="text-[#2C1E16]">Chipotle mayo:</strong> Maionese com chipotle em conserva batido.</li>
          <li><strong className="text-[#2C1E16]">Mostarda e mel:</strong> Mostarda dijon, mel e azeite.</li>
        </ul>
      </section>
    </div>
  </AppModal>
);

const areRecipesEqual = (r1: Recipe, r2: Recipe) => {
  if (r1.id && r2.id && r1.id === r2.id) return true;
  // Comparação profunda sem depender do ID
  return r1.name === r2.name &&
    Math.abs(r1.fatRatio - r2.fatRatio) < 0.001 && // float precision
    JSON.stringify(r1.meats) === JSON.stringify(r2.meats);
};

const FavoritesModal = ({
  favorites,
  onSaveCurrent,
  onLoad,
  onDelete,
  onClose,
  disabledEscape,
}: {
  favorites: Recipe[];
  onSaveCurrent(): void;
  onLoad(fav: Recipe): void;
  onDelete(id: string): void;
  onClose(): void;
  disabledEscape?: boolean;
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'custom' | 'ai'>('all');

  const filteredFavorites = favorites.filter((f: Recipe) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'custom') return f.source === 'custom' || !f.source;
    if (activeTab === 'ai') return f.source === 'ai';
    return true;
  });

  return (
    <AppModal
      title="Meus favoritos"
      subtitle={`${favorites.length} ${favorites.length === 1 ? 'blend salvo' : 'blends salvos'}`}
      icon="fas fa-heart"
      maxWidth="md"
      onClose={onClose}
      disabledEscape={disabledEscape}
    >
      <div className="space-y-5">
        <button type="button" onClick={onSaveCurrent} className="wb-primary">
          <i className="fas fa-plus" aria-hidden="true" /> Salvar receita atual
        </button>

        <div className="wb-modal-tabs" role="group" aria-label="Filtrar favoritos">
          <button type="button" aria-pressed={activeTab === 'all'} onClick={() => setActiveTab('all')}>
            Todos
          </button>
          <button type="button" aria-pressed={activeTab === 'custom'} onClick={() => setActiveTab('custom')}>
            Personalizados
          </button>
          <button type="button" aria-pressed={activeTab === 'ai'} onClick={() => setActiveTab('ai')}>
            Sugestões
          </button>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-bold text-[#61554c]">
            {filteredFavorites.length} {filteredFavorites.length === 1 ? 'resultado' : 'resultados'}
          </p>
          {filteredFavorites.length === 0 ? (
            <div className="wb-modal-card text-center py-8">
              <i className="fas fa-heart text-[#d5cbc2] text-2xl mb-2" aria-hidden="true" />
              <p className="text-sm text-[#61554c]">Nenhum favorito nesta categoria.</p>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {filteredFavorites.map((fav, idx) => (
                <li key={fav.id || idx} className="wb-modal-card flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#2C1E16] leading-snug">{fav.name}</h3>
                    <div className="flex flex-wrap items-center gap-2 mt-1.5">
                      <span className="wb-origin">{BLEND_ORIGIN_LABELS[getRecipeOrigin(fav)]}</span>
                      <span className="text-xs text-[#61554c]">{fav.meats.length} {fav.meats.length === 1 ? 'corte' : 'cortes'}</span>
                      <span className="text-xs font-bold text-[#a42917]">{(fav.fatRatio * 100).toFixed(0)}% gordura</span>
                    </div>
                  </div>
                  <div className="flex gap-1.5 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => onLoad(fav)}
                      aria-label={`Carregar ${fav.name}`}
                      className="w-12 h-12 rounded-lg bg-white border border-[#bca895] text-[#2C1E16] flex items-center justify-center hover:bg-[#D9381E] hover:border-[#D9381E] hover:text-white transition-colors"
                    >
                      <i className="fas fa-arrow-up-from-bracket text-sm" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => fav.id && onDelete(fav.id)}
                      aria-label={`Excluir ${fav.name}`}
                      className="w-12 h-12 rounded-lg bg-[#fef2f2] text-[#b91c1c] flex items-center justify-center hover:bg-[#b91c1c] hover:text-white transition-colors"
                    >
                      <i className="fas fa-trash-alt text-sm" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </AppModal>
  );
};

const App: React.FC = () => {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      console.log('SW Registered: ' + r);
    },
    onRegisterError(error) {
      console.log('SW registration error', error);
    },
  });

  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then((choiceResult: any) => {
        if (choiceResult.outcome === 'accepted') {
          console.log('User accepted the install prompt');
        } else {
          console.log('User dismissed the install prompt');
        }
        setDeferredPrompt(null);
      });
    }
  };



  const [recipe, setRecipe] = useState<Recipe>(() => {
    const saved = readStored<Recipe>('burger-master-recipe', DEFAULT_RECIPE);
    return saved && typeof saved.name === 'string' && Array.isArray(saved.meats) && saved.meats.length > 0 && saved.meats.every(m => m && typeof m.name === 'string' && Number.isFinite(m.ratio) && m.ratio >= 0) && saved.meats.some(m => m.ratio > 0) && Number.isFinite(saved.unitWeight) && saved.unitWeight > 0 && Number.isFinite(saved.fatRatio) && saved.fatRatio >= 0 && saved.fatRatio <= 1 ? { ...saved, fatRatio: Math.max(0.18, Math.min(0.4, saved.fatRatio)) } : DEFAULT_RECIPE;
  });
  const [targetUnits, setTargetUnits] = useState<number>(() => { const value = readStored('burger-master-units', 30); return Number.isSafeInteger(value) && value > 0 ? value : 30; });
  const [yieldSettings, setYieldSettings] = useState<YieldSettings>(() => {
    const saved = readStored('burger-master-yield', DEFAULT_YIELD);
    return {
      lossPercent: bounded(saved?.lossPercent ?? 0, 0, 95),
      extraPercent: bounded(saved?.extraPercent ?? 0, 0, 100),
      laborPerKg: bounded(saved?.laborPerKg ?? 0, 0, 10000),
      availableKg: bounded(saved?.availableKg ?? 0, 0, 100000),
    };
  });
  useEffect(() => writeStored('burger-master-yield', yieldSettings), [yieldSettings]);
  const [showGuide, setShowGuide] = useState<boolean>(false);
  const [showEditor, setShowEditor] = useState<boolean>(false);
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [favorites, setFavorites] = useState<Recipe[]>(() => { const value = readStored<Recipe[]>('burger-master-favorites', []); return Array.isArray(value) ? value.filter(f => f && typeof f.name === 'string' && Array.isArray(f.meats) && Number.isFinite(f.fatRatio)) : []; });
  const [showFavorites, setShowFavorites] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showCare, setShowCare] = useState(false);
  const [showDIY, setShowDIY] = useState(false);
  const [showRecipes, setShowRecipes] = useState(false);
  const [showCosts, setShowCosts] = useState(false);
  const [meatPrices, setMeatPrices] = useState(() => readStored('burger-master-prices', DEFAULT_MEAT_PRICES) ?? DEFAULT_MEAT_PRICES);
  const [sellingPrice, setSellingPrice] = useState<number>(() => { const value = readStored('burger-master-selling-price', 35); return Number.isFinite(value) && value >= 0 ? value : 35; });



  const [productionDate, setProductionDate] = usePersistentText('burger-master-production-date');
  const [pickupTime, setPickupTime] = usePersistentText('burger-master-pickup-time');
  const [butcherInstructions, setButcherInstructions] = usePersistentText('burger-master-butcher-instructions');
  const [grillInstructions, setGrillInstructions] = usePersistentText('burger-master-grill-instructions');
  const [responsible, setResponsible] = usePersistentText('burger-master-responsible');
  const [shift, setShift] = usePersistentText('burger-master-shift', 'Noite');
  const [shelfLifeDays, setShelfLifeDays] = usePersistentText('burger-master-shelf-life', '2');
  const [productionOrders, setProductionOrders] = useState(readProductionOrders);
  const [notice, setNotice] = useState('');
  const [confirmRequest, setConfirmRequest] = useState<ConfirmRequest | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(() => readStored<'light' | 'dark'>('burger-master-theme', 'light') === 'dark');

  useEffect(() => {
    writeStored('burger-master-theme', darkMode ? 'dark' : 'light');
    document.documentElement.dataset.theme = darkMode ? 'dark' : 'light';
  }, [darkMode]);

  useEffect(() => {
    const win = window as Window & { __handleAndroidBack?: () => boolean };
    win.__handleAndroidBack = () => {
      if (confirmRequest !== null) { setConfirmRequest(null); return true; }
      if (showCare) { setShowCare(false); setShowHistory(true); return true; }
      if (showDIY) { setShowDIY(false); setShowHistory(true); return true; }
      if (showEditor) { setShowEditor(false); return true; }
      if (showCosts) { setShowCosts(false); return true; }
      if (showFavorites) { setShowFavorites(false); return true; }
      if (showGuide) { setShowGuide(false); return true; }
      if (showRecipes) { setShowRecipes(false); return true; }
      if (showHistory) { setShowHistory(false); return true; }
      if (window.location.hash && window.location.hash !== '#calcular') {
        window.location.hash = 'calcular';
        return true;
      }
      return false;
    };
    return () => {
      delete win.__handleAndroidBack;
    };
  }, [confirmRequest, showCare, showDIY, showEditor, showCosts, showFavorites, showGuide, showRecipes, showHistory]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    const refreshOrders = (event: StorageEvent) => {
      if (event.key === null || event.key.startsWith(PRODUCTION_ORDER_PREFIX)) setProductionOrders(readProductionOrders());
    };
    window.addEventListener('storage', refreshOrders);
    return () => window.removeEventListener('storage', refreshOrders);
  }, []);

  const [productionId, setProductionId] = useState(() => {
    try { return localStorage.getItem('burger-master-production-id') || Math.random().toString(36).substr(2, 9).toUpperCase(); } catch { return Math.random().toString(36).substr(2, 9).toUpperCase(); }
  });

  useEffect(() => {
    try { localStorage.setItem('burger-master-production-id', productionId); } catch { /* Storage may be unavailable. */ }
  }, [productionId]);

  useEffect(() => {
    // Sincroniza preços da carne sempre que o blend mudar
    setMeatPrices(prev => {
      const updated = { ...prev };
      let changed = false;
      recipe.meats.forEach(m => {
        if (!Object.hasOwn(updated, m.name) && Object.hasOwn(DEFAULT_MEAT_PRICES, m.name)) {
          updated[m.name] = DEFAULT_MEAT_PRICES[m.name];
          changed = true;
        }
      });
      return changed ? updated : prev;
    });
  }, [recipe.meats]);

  const regenerateProductionId = () => {
    setProductionId(Math.random().toString(36).substr(2, 9).toUpperCase());
  };

  useEffect(() => {
    writeStored('burger-master-recipe', recipe);
    writeStored('burger-master-units', targetUnits);
    writeStored('burger-master-prices', meatPrices);
    writeStored('burger-master-selling-price', sellingPrice);
    writeStored('burger-master-favorites', favorites);
  }, [recipe, targetUnits, meatPrices, sellingPrice, favorites]);

  const handleSaveFavorite = () => {
    const exists = favorites.some(f => areRecipesEqual(f, recipe));
    if (exists) {
      setNotice('Esta receita já está nos seus favoritos.');
      return;
    }
    const newFav = {
      ...recipe,
      id: recipe.id || Math.random().toString(36).substr(2, 9).toUpperCase(),
      source: recipe.source || 'custom'
    };
    setRecipe(newFav);
    setFavorites([newFav, ...favorites]);
    setNotice('Receita salva nos favoritos.');
  };

  const handleDeleteFavorite = (id: string) => {
    const newFavorites = favorites.filter(f => f.id !== id);
    setFavorites(newFavorites);
  };

  const handleLoadFavorite = (fav: Recipe) => {
    setConfirmRequest({
      title: 'Carregar favorito?',
      message: `Carregar "${fav.name}"? As alterações atuais não salvas serão perdidas.`,
      confirmLabel: 'Carregar',
      onConfirm: () => {
        setRecipe({ ...fav, fatRatio: Math.max(0.18, Math.min(0.4, fav.fatRatio)) });
        setShowFavorites(false);
        setNotice(`${fav.name} carregado no lote.`);
      },
    });
  };

  const nominalResults = useMemo((): CalculationResult => {
    const targetWeight = targetUnits * recipe.unitWeight;
    const fatWeight = targetWeight * recipe.fatRatio;
    const remainingWeight = targetWeight - fatWeight;
    const totalMeatRatio = recipe.meats.reduce((sum, m) => sum + (m.ratio || 0), 0) || 1;
    const meatResults = recipe.meats.map(m => {
      const normalizedRatio = (m.ratio || 0) / totalMeatRatio;
      return {
        name: m.name,
        weight: remainingWeight * normalizedRatio,
        ratioInTotal: (remainingWeight * normalizedRatio) / targetWeight
      };
    });
    return { fat: fatWeight, meats: meatResults, total: targetWeight, units: targetUnits };
  }, [targetUnits, recipe]);

  const results = useMemo(() => purchaseForYield(nominalResults, yieldSettings), [nominalResults, yieldSettings]);

  const costResults = useMemo(
    () => calculateProductionCosts(results, meatPrices, sellingPrice, yieldSettings.laborPerKg, recipe.fatSource),
    [results, meatPrices, sellingPrice, yieldSettings.laborPerKg, recipe.fatSource],
  );

  const saveCurrentOrder = () => {
    const order: ProductionOrder = {
      id: productionId,
      savedAt: new Date().toISOString(),
      recipe,
      units: targetUnits,
      yieldSettings,
      costs: costResults,
      productionDate,
      pickupTime,
      butcherInstructions,
      grillInstructions,
      responsible,
      shift,
      shelfLifeDays,
    };
    try {
      setProductionOrders(saveProductionOrder(order));
      hapticTick('medium');
      return true;
    } catch {
      return false;
    }
  };

  const duplicateOrder = (order: ProductionOrder, onDuplicated: () => void) => {
    const applyDuplicate = () => {
      regenerateProductionId();
      setRecipe({ ...order.recipe, fatRatio: Math.max(0.18, Math.min(0.4, order.recipe.fatRatio)) });
      setTargetUnits(order.units);
      setYieldSettings(order.yieldSettings);
      setButcherInstructions(order.butcherInstructions);
      setGrillInstructions(order.grillInstructions);
      setResponsible(order.responsible ?? '');
      setShift(order.shift ?? 'Noite');
      setShelfLifeDays(order.shelfLifeDays ?? '2');
      setProductionDate('');
      setPickupTime('');
      onDuplicated();
    };

    const savedDraft = productionOrders.find(saved => saved.id === productionId);
    const hasUnsavedDetails = [productionDate, pickupTime, butcherInstructions, grillInstructions].some(Boolean) &&
      (productionDate !== savedDraft?.productionDate || pickupTime !== savedDraft?.pickupTime ||
      butcherInstructions !== savedDraft?.butcherInstructions || grillInstructions !== savedDraft?.grillInstructions);
    if (hasUnsavedDetails) {
      setConfirmRequest({
        title: 'Substituir rascunho atual?',
        message: 'As datas e instruções ainda não salvas no pedido atual serão substituídas.',
        confirmLabel: 'Substituir',
        tone: 'danger',
        onConfirm: applyDuplicate,
      });
      return;
    }

    applyDuplicate();
  };

  const deleteOrder = (id: string) => {
    try {
      setProductionOrders(deleteProductionOrder(id));
      return true;
    } catch {
      return false;
    }
  };

  const copyToClipboard = () => {
    const formatWeight = (w: number) => w >= 1000 ? `${(w / 1000).toFixed(2)}kg` : `${Math.round(w)}g`;

    const burgerSize = BURGER_SIZES.find(s => s.weight === recipe.unitWeight);
    const sizeName = burgerSize ? burgerSize.label : `${recipe.unitWeight}g`;

    let text = `🍔 *AMAZÔNIA BLEND BURGER - PEDIDO DE PREPARO*\n\n`;
    text += `📋 Blend: *${recipe.name}*\n`;
    text += `⚖️ Tamanho: *${sizeName} (${recipe.unitWeight}g)*\n`;
    text += `📦 Quantidade: *${targetUnits} unidades*\n\n`;

    text += `🥩 *INGREDIENTES NECESSÁRIOS:*\n`;
    text += `─────────────────────────────────────\n`;
    text += `🔥 ${recipe.fatSource ? `Gordura (${recipe.fatSource})` : 'Gordura Animal'}: *${formatWeight(results.fat)}* (${(recipe.fatRatio * 100).toFixed(0)}%)\n`;
    results.meats.forEach(m => {
      text += `🥩 ${m.name}: *${formatWeight(m.weight)}* (${(m.ratioInTotal * 100).toFixed(0)}%)\n`;
    });

    text += `\n─────────────────────────────────────\n`;
    text += `📊 *TOTAL: ${formatWeight(results.total)}*\n`;
    text += `Peso nominal: ${formatWeight(nominalResults.total)} | Perda: ${yieldSettings.lossPercent}% | Sobrepeso: ${yieldSettings.extraPercent}%\n`;
    text += `🍔 *${targetUnits} discos*\n\n`;

    text += `⚙️ Método de Moagem: *${recipe.grindMethod}*`;

    navigator.clipboard.writeText(text);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2000);
  };

  const applySuggestion = (s: SuggestedBlend) => {
    const newRecipe: Recipe = {
      id: s.id,
      name: s.name,
      fatRatio: Math.max(0.18, Math.min(0.4, s.fatRatio)),
      fatSource: s.fatSource,
      origin: s.origin,
      meats: s.meats,
      unitWeight: recipe.unitWeight,
      grindMethod: recipe.grindMethod,
      source: 'ai'
    };
    setRecipe(newRecipe);

  };

  const toggleFavorite = () => {
    hapticTick('medium');
    const isFav = favorites.some(f => areRecipesEqual(f, recipe));

    if (isFav) {
      // Remove deep equality check, filter by ID OR deep equal
      setFavorites(favorites.filter(f => !areRecipesEqual(f, recipe)));
    } else {
      handleSaveFavorite();
    }
  };

  const loadFavorite = (fav: Recipe) => {
    setRecipe({ ...fav, fatRatio: Math.max(0.18, Math.min(0.4, fav.fatRatio)) });
    setShowFavorites(false);
  }

  const isCurrentFavorite = favorites.some(f => areRecipesEqual(f, recipe));

  return (
    <div className="min-h-screen relative">
      <style dangerouslySetInnerHTML={{
        __html: `
        @media print {
          @page { margin: 10mm; }
          body, html, #root, #root > div { background: white !important; color: black !important; }
          body { margin: 0 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; font-size: 9pt; line-height: 1.3; }
          header, footer, button, input[type="range"], .no-print { display: none !important; }
          .print-only { display: block !important; width: 100%; height: 100%; box-sizing: border-box; }
          .max-w-7xl { max-width: 100% !important; padding: 0 !important; margin: 0 !important; }
          .grid { display: block !important; }
          .bg-white, .bg-stone-50 { background: transparent !important; border: none !important; box-shadow: none !important; }
          .rounded-[2.5rem], .rounded-3xl { border-radius: 0 !important; }
          .print-header { display: flex !important; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid black; padding-bottom: 12px; margin-bottom: 15px; }
          .print-grid { display: grid !important; grid-template-columns: 1fr 1fr; gap: 12px; page-break-inside: avoid; }
          .print-grid > div { page-break-inside: avoid; }
          .print-section { margin-bottom: 15px; page-break-inside: avoid; }
          .space-y-3 > div { margin-bottom: 8px !important; page-break-inside: avoid; }
        }
        .print-only { display: none; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />

      <div className="print-only print-container bg-white text-black font-sans">
        <div className="print-header">
          <div>
            <h1 className="text-2xl font-black uppercase italic tracking-tighter mb-1">Amazônia Blend Burger</h1>
            <div className="flex items-center gap-2">
              <span className="bg-black text-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest rounded">Relatório de Produção</span>
              <span className="text-[10px] font-bold text-stone-500 uppercase tracking-widest">ID: {productionId}</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-black text-stone-900">{new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p>
            <p className="text-[10px] font-bold uppercase text-stone-500">{new Date().toLocaleDateString('pt-BR')}</p>
          </div>
        </div>

        <div className="print-grid mb-6">
          <div className="p-2 border-b border-stone-300">
            <h3 className="text-[10px] font-black uppercase text-stone-400 tracking-widest mb-1">Produto</h3>
            <p className="text-2xl font-black text-stone-900 uppercase italic leading-none mb-1">{recipe.name}</p>
            <p className="text-[10px] font-bold text-stone-500 uppercase">{recipe.meats.length} Cortes • {recipe.grindMethod}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-2 border-b border-stone-300 text-center">
              <h3 className="text-[10px] font-black uppercase text-stone-400 tracking-widest mb-0.5">Unidades</h3>
              <p className="text-3xl font-black text-stone-900 leading-none">{targetUnits}</p>
            </div>
            <div className="p-2 border-b border-stone-300 text-center">
              <h3 className="text-[10px] font-black uppercase text-stone-400 tracking-widest mb-0.5">Peso Un.</h3>
              <p className="text-3xl font-black text-stone-900 leading-none">{recipe.unitWeight}<span className="text-sm text-stone-400">g</span></p>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-[11px] font-black uppercase text-black border-b border-black pb-1 mb-3 tracking-widest">Composição do Blend para compra</h3>
          <p className="text-[11px] mb-2">Peso nominal {(nominalResults.total / 1000).toFixed(3)} kg · Perda {yieldSettings.lossPercent}% · Sobrepeso {yieldSettings.extraPercent}%</p>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-300">
                <th className="py-1 text-[10px] font-black uppercase text-stone-500 w-1/2">Ingrediente</th>
                <th className="py-1 text-[10px] font-black uppercase text-stone-500 text-right">Proporção</th>
                <th className="py-1 text-[10px] font-black uppercase text-stone-500 text-right">Peso Total</th>
              </tr>
            </thead>
            <tbody className="text-[11px] font-bold text-stone-800">
              <tr className="border-b border-stone-100">
                <td className="py-2 uppercase flex items-center gap-2"><div className="w-2.5 h-2.5 bg-stone-300 rounded-full grayscale"></div> {recipe.fatSource ? `Gordura (${recipe.fatSource})` : 'Gordura Animal'}</td>
                <td className="py-2 text-right">{(recipe.fatRatio * 100).toFixed(0)}%</td>
                <td className="py-2 text-right">{(results.fat < 1000 ? Math.round(results.fat) + 'g' : (results.fat / 1000).toFixed(3) + 'kg')}</td>
              </tr>
              {results.meats.map((m, i) => (
                <tr key={i} className="border-b border-stone-100">
                  <td className="py-2 uppercase flex items-center gap-2"><div className={`w-2.5 h-2.5 rounded-full bg-stone-800`}></div> {m.name}</td>
                  <td className="py-2 text-right">{(m.ratioInTotal * 100).toFixed(0)}%</td>
                  <td className="py-2 text-right">{(m.weight < 1000 ? Math.round(m.weight) + 'g' : (m.weight / 1000).toFixed(3) + 'kg')}</td>
                </tr>
              ))}
              <tr className="bg-stone-50">
                <td className="py-2 pl-2 font-black uppercase">Massa Total</td>
                <td className="py-2 text-right font-black">100%</td>
                <td className="py-2 text-right font-black pr-2">{(results.total / 1000).toFixed(3)}kg</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="print-grid mb-6">
          <div className="p-2 border-b border-stone-300 min-h-[100px] flex flex-col">
            <h3 className="text-[10px] font-black uppercase text-stone-400 tracking-widest mb-2 flex items-center gap-1"><i className="fas fa-drumstick-bite"></i> Instruções: Açougue</h3>
            {butcherInstructions ? (
              <p className="text-[11px] font-medium text-stone-800 whitespace-pre-wrap leading-relaxed">{butcherInstructions}</p>
            ) : (
              <div className="flex-1 flex flex-col gap-3 pt-1">
                <div className="border-b border-stone-300 border-dashed h-4"></div>
                <div className="border-b border-stone-300 border-dashed h-4"></div>
                <div className="border-b border-stone-300 border-dashed h-4"></div>
              </div>
            )}
          </div>
          <div className="p-2 border-b border-stone-300 min-h-[100px] flex flex-col">
            <h3 className="text-[10px] font-black uppercase text-stone-400 tracking-widest mb-2 flex items-center gap-1"><i className="fas fa-fire"></i> Instruções: Chapa</h3>
            {grillInstructions ? (
              <p className="text-[11px] font-medium text-stone-800 whitespace-pre-wrap leading-relaxed">{grillInstructions}</p>
            ) : (
              <div className="flex-1 flex flex-col gap-3 pt-1">
                <div className="border-b border-stone-300 border-dashed h-4"></div>
                <div className="border-b border-stone-300 border-dashed h-4"></div>
                <div className="border-b border-stone-300 border-dashed h-4"></div>
              </div>
            )}
          </div>
        </div>

        <div className="print-grid mt-auto items-stretch">
          <div className="flex flex-col h-full">
            <h3 className="text-[11px] font-black uppercase text-black border-b border-black pb-1 mb-3 tracking-widest">Agendamento</h3>
            <div className="space-y-3 flex-1 flex flex-col justify-end">
              <div>
                <span className="text-[9px] font-bold uppercase text-stone-400 block mb-0.5">Data de Produção</span>
                {productionDate ? (
                  <div className="text-sm font-black text-stone-900 border-b border-stone-900 pb-0.5">
                    {/* Evita conversão de fuso horário usando a string direta */}
                    {productionDate.split('-').reverse().join('/')}
                  </div>
                ) : (
                  <div className="h-6 border-b border-stone-300 border-dashed"></div>
                )}
              </div>
              <div className="mt-auto">
                <span className="text-[9px] font-bold uppercase text-stone-400 block mb-0.5">Data Desejada de Entrega</span>
                {pickupTime ? (
                  <div className="text-sm font-black text-stone-900 border-b border-stone-900 pb-0.5">
                    {pickupTime.includes('T')
                      ? pickupTime.split('T')[0].split('-').reverse().join('/') + ' ' + pickupTime.split('T')[1]
                      : pickupTime}
                  </div>
                ) : (
                  <div className="h-6 border-b border-stone-300 border-dashed"></div>
                )}
              </div>
              {(() => {
                const days = Math.max(0, Number.parseInt(shelfLifeDays || '0', 10) || 0);
                let refExpiry = '';
                if (productionDate && /^\d{4}-\d{2}-\d{2}$/.test(productionDate)) {
                  const [y, m, d] = productionDate.split('-').map(Number);
                  const dt = new Date(y, m - 1, d + days);
                  refExpiry = `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()}`;
                }
                return (
                  <div className="mt-2 pt-2 border-t border-stone-300 text-[10px] text-stone-700 space-y-0.5">
                    <div>
                      <strong>Validade refrigerada ({days}d):</strong>{' '}
                      {refExpiry || 'definir data de produção'} · <strong>Congelado:</strong> 30 dias
                    </div>
                    <div>
                      <strong>Turno:</strong> {shift || '—'} · <strong>Custo do lote:</strong>{' '}
                      {costResults.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      {costResults.missing.length > 0 ? ' (parcial)' : ''}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
          <div className="flex flex-col h-full">
            <h3 className="text-[11px] font-black uppercase text-black border-b border-black pb-1 mb-3 tracking-widest">Responsável</h3>
            <div className="flex-1 flex flex-col pt-1">
              {responsible && (
                <div className="text-sm font-black text-stone-900 mb-2">{responsible}</div>
              )}
              <span className="text-[9px] font-bold uppercase text-stone-400 block mb-1">Assinatura do Responsável</span>
              <div className="flex-1 min-h-[4rem] border-b-2 border-stone-300"></div>
            </div>
          </div>
        </div>
      </div>

      <CalculatorWorkspace
        recipe={recipe} setRecipe={setRecipe} units={targetUnits} setUnits={setTargetUnits}
        results={results} nominalWeight={nominalResults.total} yieldSettings={yieldSettings} setYieldSettings={setYieldSettings} costs={costResults} favorite={isCurrentFavorite} favoritesCount={favorites.length} favorites={favorites} darkMode={darkMode} onToggleDarkMode={() => setDarkMode(prev => !prev)}
        onFavorite={toggleFavorite} onFavorites={() => setShowFavorites(true)}
        onEdit={() => setShowEditor(true)} onCosts={() => setShowCosts(true)}
        onApply={applySuggestion} onGuide={() => setShowGuide(true)}
        onRecipes={() => setShowRecipes(true)} onHistory={() => setShowHistory(true)}
        onCopy={copyToClipboard} copied={copyFeedback}
        onPrint={() => {
          const originalTitle = document.title;
          document.title = `Pedido ${productionId}`;
          void printReport().catch(() => setNotice('Não foi possível abrir a impressão.')).finally(() => { document.title = originalTitle; });
        }}
        productionId={productionId} onNewId={regenerateProductionId}
        productionOrders={productionOrders} onSaveOrder={saveCurrentOrder} onDuplicateOrder={duplicateOrder} onDeleteOrder={deleteOrder}
        productionDate={productionDate} setProductionDate={setProductionDate}
        pickupTime={pickupTime} setPickupTime={setPickupTime}
        butcherInstructions={butcherInstructions} setButcherInstructions={setButcherInstructions}
        grillInstructions={grillInstructions} setGrillInstructions={setGrillInstructions}
        responsible={responsible} setResponsible={setResponsible}
        shift={shift} setShift={setShift}
        shelfLifeDays={shelfLifeDays} setShelfLifeDays={setShelfLifeDays}
        notice={notice} onNotify={setNotice} onRequestConfirm={setConfirmRequest}
        onInstall={deferredPrompt ? handleInstallClick : undefined}
      />
      <main>
        {showEditor && <MeatEditor recipe={recipe} setRecipe={setRecipe} onClose={() => setShowEditor(false)} />}
        {showGuide && <Manual onClose={() => setShowGuide(false)} />}

        {showRecipes && <RecipesModal onClose={() => setShowRecipes(false)} />}
        {showHistory && <HistoryModal onClose={() => setShowHistory(false)} onOpenCare={() => { setShowHistory(false); setShowCare(true) }} onOpenDIY={() => { setShowHistory(false); setShowDIY(true) }} />}
        {showCare && <CareModal onClose={() => setShowCare(false)} onBack={() => { setShowCare(false); setShowHistory(true); }} />}
        {showDIY && <DIYModal onClose={() => setShowDIY(false)} onBack={() => { setShowDIY(false); setShowHistory(true); }} />}
        {showCosts && <CostsModal setPrices={setMeatPrices} costResults={costResults} sellingPrice={sellingPrice} setSellingPrice={setSellingPrice} onClose={() => setShowCosts(false)} unitWeight={recipe.unitWeight} onRequestConfirm={setConfirmRequest} disabledEscape={confirmRequest !== null} />}
        {showFavorites && <FavoritesModal favorites={favorites} onSaveCurrent={handleSaveFavorite} onLoad={handleLoadFavorite} onDelete={handleDeleteFavorite} onClose={() => setShowFavorites(false)} disabledEscape={confirmRequest !== null} />}
        <ConfirmDialog request={confirmRequest} onClose={() => setConfirmRequest(null)} />
      </main>

      {
        needRefresh && (
          <div className="fixed bottom-[calc(96px+env(safe-area-inset-bottom,0px))] right-4 z-[200] bg-[#2C1E16] text-white p-4 rounded-xl shadow-2xl flex items-center gap-4 border border-[#49372e] max-w-xs">
            <div className="flex flex-col">
              <span className="text-[11px] font-bold uppercase text-[#f6bd7d] tracking-wider mb-0.5">Atualização</span>
              <span className="text-xs font-medium leading-tight">Nova versão disponível. Toque para recarregar.</span>
            </div>
            <div className="flex gap-2">
              <button onClick={() => updateServiceWorker(true)} className="bg-[#D9381E] text-white px-3 py-2 rounded-lg text-xs font-bold hover:bg-[#a92917] transition-colors">
                Atualizar
              </button>
              <button onClick={() => setNeedRefresh(false)} aria-label="Fechar aviso de atualização" className="text-[#d6ccc4] hover:text-white transition-colors px-2 min-h-[36px]">
                <i className="fas fa-times" aria-hidden="true"></i>
              </button>
            </div>
          </div>
        )
      }
    </div >
  );
};

export default App;
