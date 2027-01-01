import React, { useEffect, useRef, useState } from 'react';
import { Recipe, CalculationResult, SuggestedBlend } from '../types';
import { BURGER_SIZES } from './constants';
import { BLEND_ORIGIN_LABELS, getRecipeOrigin, LOCAL_BLENDS } from './data/blends';
import { findBlendGroups, type BlendGroup } from './data/blendLibrary';
import { getBlendImage } from './data/blendImages';
import { shareReport, hapticTick, copyText } from './native';
import { formatButcherReport } from './butcherReport';
import { buildTechSheetCsv } from './exportCsv';
import './workspace.css';
import { clearAppData, readStored, writeStored } from './storage';
import { usePersistentText } from './usePersistentText';
import { EventPlanner, YieldControls } from './ProductionPlanningControls';
import { YieldSettings } from './productionPlanning';
import type { ProductionCosts } from './productionCosts';
import type { ProductionOrder } from './productionOrders';
import ProductionHistory from './ProductionHistory';
import { BackupTools, KitchenMode, SupplyTools, type UsageProfile } from './PracticalTools';
import { BlendComparison } from './BlendComparison';
import { BlendShelf3D } from './BlendShelf3D';
import { AppModal, type ConfirmRequest } from './AppModal';
import { sandwichSuggestion } from './sandwichSuggestions';
import { DEFAULT_SUPPLIES, loadSupplyCatalog, loadSupplyQuantities, SUPPLY_CATALOG_KEY } from './supplies';

type Tab = 'calcular' | 'blends' | 'producao' | 'mais';
type Props = {
  recipe: Recipe; setRecipe: React.Dispatch<React.SetStateAction<Recipe>>;
  units: number; setUnits: React.Dispatch<React.SetStateAction<number>>;
  results: CalculationResult; costs: ProductionCosts;
  domesticCosts: ProductionCosts; domesticPrices: Record<string, number>; onDomesticPrice(key: string, value: number): void;
  nominalWeight: number; yieldSettings: YieldSettings; setYieldSettings(value: YieldSettings): void;
  
  favorite: boolean; favoritesCount: number; favorites: Recipe[]; darkMode: boolean; onToggleDarkMode(): void; onFavorite(): void; onFavorites(): void; onEdit(): void; onCosts(): void;
  onApply(blend: SuggestedBlend): void; onGuide(): void; onRecipes(): void; onHistory(): void;
  onCopy(): void; copied: boolean; onPrint(): void;
  productionId: string; onNewId(): void;
  productionOrders: ProductionOrder[];
  onSaveOrder(): boolean; onDuplicateOrder(order: ProductionOrder, onDuplicated: () => void): void; onDeleteOrder(id: string): boolean;
  productionDate: string; setProductionDate(value: string): void;
  pickupTime: string; setPickupTime(value: string): void;
  butcherInstructions: string; setButcherInstructions(value: string): void;
  grillInstructions: string; setGrillInstructions(value: string): void;
  responsible: string; setResponsible(value: string): void;
  shift: string; setShift(value: string): void;
  shelfLifeDays: string; setShelfLifeDays(value: string): void;
  notice: string; onNotify(message: string): void;
  onRequestConfirm(request: ConfirmRequest): void;
  onInstall?: () => void;
};
const money = (value: number) => Number.isFinite(value) ? value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '—';
const number = (value: number, digits = 0) => value.toLocaleString('pt-BR', { maximumFractionDigits: digits });
const weight = (grams: number) => grams >= 1000 ? `${number(grams / 1000, 3)} kg` : `${number(grams, 1)} g`;
const FAVORITES_CATEGORY = '__favorites__';
const nav = [
  { id: 'calcular', label: 'Calcular', icon: 'fa-calculator' },
  { id: 'blends', label: 'Blends', icon: 'fa-layer-group' },
  { id: 'producao', label: 'Produção', icon: 'fa-clipboard-list' },
  { id: 'mais', label: 'Mais', icon: 'fa-table-cells-large' },
] as const;
const readTab = (): Tab => nav.find(item => `#${item.id}` === window.location.hash)?.id
  || nav.find(item => item.id === readStored('burger-master-active-tab', 'calcular'))?.id || 'calcular';
const Icon = ({ name }: { name: string }) => <i className={`fas ${name}`} aria-hidden="true" />;

function BlendCard({ group, onApply, onComplete }: { group: BlendGroup; onApply(blend: SuggestedBlend): void; onComplete(blend: SuggestedBlend): void }) {
  const [selection, setSelection] = useState<SuggestedBlend>();
  const selectedIndex = Math.max(0, selection ? group.variants.indexOf(selection) : 0);
  const blend = group.variants[selectedIndex];
  const hasVariants = group.variants.length > 1;

  const photo = getBlendImage(blend);
  const suggestion = sandwichSuggestion(blend.name);

  return <article className="wb-library-item">
    <div className="wb-blend-image">
      <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" />
    </div>
    <div className="wb-blend-content">
      <span className="wb-photo-caption">Imagem meramente ilustrativa</span>
      <div className="wb-blend-meta">
        <span className="wb-origin">{BLEND_ORIGIN_LABELS[blend.origin ?? 'reference']}</span>
        <span className="wb-blend-fat">{number(blend.fatRatio * 100)}% de gordura adicionada</span>
      </div>
      <h2>{group.name}</h2>
      {hasVariants && <label className="wb-field wb-blend-variant">
        <span>Variação de {group.name}</span>
        <select value={selectedIndex} onChange={event => setSelection(group.variants[Number(event.target.value)])}>
          {group.variants.map((variant, index) => <option key={index} value={index}>
            {variant.name.startsWith(group.name + ' ') ? variant.name.slice(group.name.length + 1) : variant.name} — {number(variant.fatRatio * 100)}%
          </option>)}
        </select>
      </label>}
      {!hasVariants && blend.name !== group.name && <strong>{blend.name}</strong>}
      <p>{blend.description}</p>
      <span className="wb-cuts">{blend.meats.map(meat => `${meat.name} (${number(meat.ratio * 100, 1)}%)`).join(' · ')}</span>
      <details className="wb-report-preview"><summary>Ingredientes do hambúrguer completo</summary><p>{suggestion.description}</p><small>{suggestion.label}. Revise os insumos, quantidades e custos após aplicar.</small>{suggestion.source && <p><a href={suggestion.source} target="_blank" rel="noopener noreferrer">Consultar fonte da composição</a></p>}</details>
      {blend.sourceUrl && <a className="wb-source" href={blend.sourceUrl} target="_blank" rel="noopener noreferrer">Consultar fonte <Icon name="fa-arrow-up-right-from-square" /></a>}
      <div className="wb-blend-actions">
        <button type="button" className="wb-primary wb-use-blend" onClick={() => onApply(blend)}>Usar blend <Icon name="fa-arrow-right" /></button>
        <button type="button" className="wb-secondary wb-complete-blend" onClick={() => onComplete(blend)}>Montar hambúrguer completo</button>
      </div>
    </div>
  </article>;
}

export default function CalculatorWorkspace(p: Props) {
  const [tab, setTab] = useState<Tab>(readTab);
  const [category, setCategory] = usePersistentText('burger-master-library-category', Object.keys(LOCAL_BLENDS)[0]);
  const [search, setSearch] = usePersistentText('burger-master-library-search');
  const [productionView, setProductionView] = useState<'current' | 'history'>('current');
  const [showBatchLabel, setShowBatchLabel] = useState(false);
  const [butcherPhone, setButcherPhone] = usePersistentText('burger-master-butcher-phone');
  const [rememberPortal, setRememberPortal] = useState(() => readStored('burger-master-skip-portal', false));
  const [discsPerSandwich, setDiscsPerSandwichState] = useState(() => {
    const saved = readStored('burger-master-discs-per-sandwich', 1);
    return Number.isInteger(saved) && saved >= 1 && saved <= 4 ? saved : 1;
  });
  const setDiscsPerSandwich = (next: number) => { setDiscsPerSandwichState(next); writeStored('burger-master-discs-per-sandwich', next); };
  const [usageProfile, setUsageProfile] = useState<UsageProfile>(() => {
    const path = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    if (path === '/casa' || path === '/domestico') {
      writeStored('burger-master-usage-profile', 'domestic');
      return 'domestic';
    }
    if (path === '/hamburgueria' || path === '/pro') {
      writeStored('burger-master-usage-profile', 'business');
      return 'business';
    }
    const saved = readStored<UsageProfile>('burger-master-usage-profile', 'business');
    return saved === 'domestic' ? 'domestic' : 'business';
  });
  const [showModuleGate, setShowModuleGate] = useState<boolean>(() => {
    const path = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    if (path === '/casa' || path === '/domestico' || path === '/hamburgueria' || path === '/pro') return false;
    const isWebRoot = window.location.protocol.startsWith('http') && (path === '' || path === '/');
    const skip = readStored('burger-master-skip-portal', false);
    if (isWebRoot && !skip) return true;
    try {
      return !localStorage.getItem('burger-master-usage-profile');
    } catch {
      return false;
    }
  });
  const isDomestic = usageProfile === 'domestic';
  const selectProfile = (next: UsageProfile, saveSkip?: boolean) => {
    hapticTick('light');
    setUsageProfile(next);
    setShowModuleGate(false);
    writeStored('burger-master-usage-profile', next);
    if (typeof saveSkip === 'boolean') {
      setRememberPortal(saveSkip);
      writeStored('burger-master-skip-portal', saveSkip);
    }
    if (window.location.protocol.startsWith('http')) {
      const targetPath = next === 'domestic' ? '/casa' : '/hamburgueria';
      window.history.replaceState(null, '', `${targetPath}${window.location.hash}`);
    }
  };
  const printBatchLabelOnly = () => {
    setShowBatchLabel(false);
    document.body.classList.add('is-printing-label');
    const cleanup = () => document.body.classList.remove('is-printing-label');
    window.addEventListener('afterprint', cleanup, { once: true });
    window.setTimeout(cleanup, 1500);
    p.onPrint();
  };
  const openPlanning = (id: string) => {
    const panel = document.getElementById(id);
    if (panel instanceof HTMLDetailsElement) {
      panel.open = true;
      panel.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      panel.querySelector('summary')?.focus({ preventScroll: true });
    }
  };
  const [unitsDraft, setUnitsDraft] = useState(String(p.units));
  const [fatDraft, setFatDraft] = useState(String(Math.round(p.recipe.fatRatio * 100)));
  useEffect(() => setUnitsDraft(String(p.units)), [p.units]);
  useEffect(() => setFatDraft(String(Math.round(p.recipe.fatRatio * 100))), [p.recipe.fatRatio]);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const restore = (next: Tab, focus: boolean) => {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (focus) heading.current?.focus({ preventScroll: true });
        let y = 0;
        try { y = Number(sessionStorage.getItem(`burger-master-scroll-${next}`)) || 0; } catch { /* Private browsing fallback. */ }
        window.scrollTo(0, y);
      }));
    };
    let activeTab = readTab();
    if (!window.location.hash) window.history.replaceState(null, '', `#${activeTab}`);
    restore(activeTab, false);
    const saveScroll = () => {
      try { sessionStorage.setItem(`burger-master-scroll-${activeTab}`, String(window.scrollY)); } catch { /* Session-only continuity. */ }
    };
    const onHash = () => { const next = readTab(); writeStored('burger-master-active-tab', next); setTab(next); activeTab = next; restore(next, true); };
    window.addEventListener('hashchange', onHash);
    window.addEventListener('scroll', saveScroll, { passive: true });
    window.addEventListener('pagehide', saveScroll);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('scroll', saveScroll);
      window.removeEventListener('pagehide', saveScroll);
    };
  }, []);
  const go = (next: Tab) => { window.location.hash = next; };
  const fat = Math.round(p.recipe.fatRatio * 100);
  const fatDescription = fat <= 20 ? 'Equilíbrio clássico' : fat <= 25 ? 'Suculência equilibrada' : fat <= 30 ? 'Alta suculência, ideal para smash' : 'Teor elevado de gordura';
  const fatPresets = [
    { value: 20, label: '20% · Clássico' },
    { value: 25, label: '25% · Suculento' },
    { value: 30, label: '30% · Smash' },
  ];
  const meatColors = ['#8c2d19', '#b45309', '#5c4033', '#7f1d1d'];
  const ingredients = [
    ...p.results.meats.map((m, idx) => ({ name: m.name, weight: m.weight, percent: m.ratioInTotal * 100, isFat: false, color: meatColors[idx % meatColors.length] })),
    { name: p.recipe.fatSource ? `Gordura (${p.recipe.fatSource})` : 'Gordura animal', weight: p.results.fat, percent: fat, isFat: true, color: '#e09f3e' },
  ];
  const title = tab === 'calcular'
    ? (isDomestic ? 'Monte seu hambúrguer' : 'Sua produção de blends')
    : tab === 'blends'
      ? 'Encontre seu próximo blend'
      : tab === 'producao'
        ? (isDomestic ? 'Preparo em casa' : 'Seu pedido de produção')
        : 'Mais do Amazônia Blend Burger';
  const blendGroups: BlendGroup[] = tab === 'blends'
    ? (!search && category === FAVORITES_CATEGORY
      ? p.favorites.map((fav, idx) => ({
          key: fav.id || `fav-${idx}-${fav.name}`,
          name: fav.name,
          variants: [{
            id: fav.id,
            name: fav.name,
            origin: fav.origin,
            description: fav.grindMethod || 'Blend salvo nos seus favoritos.',
            fatRatio: fav.fatRatio,
            fatSource: fav.fatSource,
            meats: fav.meats,
          }],
        }))
      : findBlendGroups(search, category))
    : [];
  const partialCost = p.costs.missing.length > 0;
  const savedOrder = p.productionOrders.some(order => order.id === p.productionId);
  const businessReport = `AMAZÔNIA BLEND BURGER\nPedido ${p.productionId}\nBlend: ${p.recipe.name}\n${p.units} discos de ${p.recipe.unitWeight} g\nPeso nominal: ${weight(p.nominalWeight)}\nCompra estimada: ${weight(p.results.total)}\nPerda: ${p.yieldSettings.lossPercent}% · Sobrepeso: ${p.yieldSettings.extraPercent}%\n\n${ingredients.map(item => `${item.name}: ${weight(item.weight)}`).join('\n')}\n\nProdução: ${p.productionDate || '—'}\nRetirada: ${p.pickupTime.replace('T', ' ') || '—'}\nResponsável: ${p.responsible || '—'}\nTurno: ${p.shift || '—'}\nPrazo refrigerado informado: ${p.shelfLifeDays ? `${p.shelfLifeDays} dias` : 'não informado'} (confira as condições e normas aplicáveis)\nAçougueiro: ${p.butcherInstructions || '—'}\nChapeiro: ${p.grillInstructions || '—'}`;
  const domesticReport = formatButcherReport({ recipeName: p.recipe.name, units: p.units, unitWeight: p.recipe.unitWeight,
    totalWeight: p.results.total, ingredients, grindMethod: p.recipe.grindMethod, pickupTime: p.pickupTime, instructions: p.butcherInstructions });
  const share = async () => {
    try {
      const result = await shareReport(businessReport);
      if (result === 'copied') p.onNotify('Relatório copiado para a área de transferência.');
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) p.onNotify('Não foi possível compartilhar. Tente copiar a lista.');
    }
  };
  const copyOrder = async (text: string) => {
    try { await copyText(text); p.onNotify('Pedido copiado para a área de transferência.'); }
    catch { p.onNotify('Não foi possível copiar o pedido neste dispositivo.'); }
  };

  const ingredientList = <>
    <div
      className="wb-composition-bar"
      role="img"
      aria-label={`Composição do blend: ${ingredients.map(item => `${item.name} ${number(item.percent, 1)}%`).join(', ')}`}
    >
      {ingredients.map((item, index) => (
        <span
          key={`${item.name}-bar-${index}`}
          style={{ width: `${item.percent}%`, backgroundColor: item.color }}
        />
      ))}
    </div>
    <ul className="wb-ingredients">{ingredients.map((item, index) => <li key={`${item.name}-${index}`}>
      <span className={`wb-ingredient-icon ${item.isFat ? 'is-fat' : ''}`}><Icon name={item.isFat ? 'fa-droplet' : 'fa-drumstick-bite'} /></span>
      <span className="wb-ingredient-name">
        <span className="wb-ingredient-dot" style={{ backgroundColor: item.color }} aria-hidden="true" />
        {item.name}
        <small>{number(item.percent, 1)}% do blend</small>
      </span>
      <strong>{weight(item.weight)}</strong>
    </li>)}</ul>
  </>;

  const shareDomesticList = async () => {
    try {
      const result = await shareReport(domesticReport);
      p.onNotify(result === 'shared' ? 'Lista pronta para compartilhar.' : 'Lista copiada para a área de transferência.');
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) p.onNotify('Não foi possível compartilhar. Tente copiar a lista.');
    }
  };
  const sendToButcher = () => {
    const digits = butcherPhone.replace(/\D/g, '');
    if (digits.length >= 10) {
      const phone = digits.startsWith('55') ? digits : `55${digits}`;
      const url = `https://wa.me/${phone}?text=${encodeURIComponent(domesticReport)}`;
      window.open(url, '_blank', 'noopener,noreferrer');
      p.onNotify('Abrindo WhatsApp do açougueiro com o pedido.');
      return;
    }
    void shareDomesticList();
  };

  const flowRef = useRef<HTMLOListElement>(null);
  const highlightTouchedStep = (event: React.TouchEvent<HTMLOListElement>) => {
    const touch = event.touches[0];
    if (!touch || !flowRef.current) return;
    const touched = document.elementFromPoint(touch.clientX, touch.clientY)?.closest('.wb-flow button') ?? null;
    flowRef.current.querySelectorAll('button').forEach(button => button.classList.toggle('is-touch-over', button === touched));
  };
  const clearTouchedStep = () => {
    flowRef.current?.querySelectorAll('button').forEach(button => button.classList.remove('is-touch-over'));
  };

  const summary = <aside className="wb-summary" id="lote-resumo" aria-label={isDomestic ? 'Resumo da compra' : 'Resumo do lote'}>
    <div className="wb-summary-title"><h2>{isDomestic ? 'Resumo da compra' : 'Resumo do lote'}</h2><Icon name="fa-scale-balanced" /></div>
    <dl className="wb-summary-stats">
      <div><dt>Rendimento previsto</dt><dd>{number(p.results.units)} <span>discos</span></dd></div>
      <div><dt>{isDomestic ? 'Peso por disco' : 'Peso nominal'}</dt><dd>{isDomestic ? `${number(p.recipe.unitWeight)} g` : weight(p.nominalWeight)}</dd></div>
      <div><dt>Necessário para o lote</dt><dd>{weight(p.results.total)}</dd></div>
      {!isDomestic && <>
        <div><dt>{partialCost ? 'Custo parcial por disco' : 'Custo por disco'}</dt><dd>{money(p.costs.perUnit)}</dd></div>
        <div><dt>{partialCost ? 'Ingredientes com preço' : 'Ingredientes'}</dt><dd>{money(p.costs.ingredientCost)}</dd></div>
        <div><dt>Mão de obra</dt><dd>{money(p.costs.laborCost)}</dd></div>
        <div><dt>{partialCost ? 'Custo parcial do lote' : 'Custo total'}</dt><dd>{money(p.costs.total)}</dd></div>
      </>}
    </dl>
    <p className="wb-summary-note">{isDomestic
      ? 'Quantidade total do blend. Consulte a lista de compras para descontar o estoque informado.'
      : `Necessidade calculada com perda de ${number(p.yieldSettings.lossPercent, 2)}% e sobrepeso de ${number(p.yieldSettings.extraPercent, 2)}%. A lista de compras desconta o estoque informado. Custos com os preços cadastrados.`}</p>
    <button className="wb-primary" onClick={() => {
      if (tab === 'producao') {
        if (isDomestic) void shareDomesticList();
        else p.onPrint();
      } else {
        setProductionView('current');
        go('producao');
      }
    }}><Icon name={tab === 'producao' ? (isDomestic ? 'fa-share-nodes' : 'fa-print') : 'fa-arrow-right'} />{tab === 'producao' ? (isDomestic ? 'Compartilhar lista' : 'Imprimir ou salvar PDF') : (isDomestic ? 'Ir para o preparo' : 'Preparar pedido')}</button>
    {!isDomestic && <button className="wb-summary-link" onClick={p.onCosts}>Revisar preços e custos <Icon name="fa-arrow-up-right-from-square" /></button>}
  </aside>;

  return <div className={`wb no-print ${tab === 'calcular' ? 'has-mobile-dock' : ''}`} data-profile={usageProfile}>
    <a className="wb-skip" href="#workspace-content">Ir para o conteúdo</a>
    <header className="wb-header"><div className="wb-header-inner">
      <a className="wb-brand" href="#calcular" aria-label={`Amazônia Blend Burger (${isDomestic ? 'Casa' : 'Pro'}), calculadora`}>
        <span className="wb-brand-mark"><Icon name="fa-burger" /></span>
        <span>Amazônia Blend <strong>Burger</strong></span>
      </a>
      <div className="wb-profile-switch" role="group" aria-label="Cenário de uso">
        <button type="button" aria-pressed={isDomestic} onClick={() => selectProfile('domestic')}>
          <Icon name="fa-house" /><span><strong>Doméstico</strong><small>Para reunir pessoas</small></span>
        </button>
        <button type="button" aria-pressed={!isDomestic} onClick={() => selectProfile('business')}>
          <Icon name="fa-store" /><span><strong>Hamburgueria</strong><small>Para produzir e vender</small></span>
        </button>
      </div>
      <button className="wb-header-favorite" onClick={p.onFavorites} aria-label={p.favoritesCount > 0 ? `Abrir favoritos (${p.favoritesCount} salvos)` : 'Abrir favoritos'}>
        <Icon name="fa-bookmark" />
        <span>Favoritos</span>
        {p.favoritesCount > 0 && <span className="wb-header-badge" aria-hidden="true">{p.favoritesCount}</span>}
      </button>
    </div></header>
    <main className="wb-main" id="workspace-content">
      <div className="wb-page-heading"><div><h1 ref={heading} tabIndex={-1}>{title}</h1><p>{tab === 'calcular' ? (isDomestic ? 'Escolha o blend e a quantidade para o seu churrasco ou jantar.' : 'Organize o lote, estime o rendimento e acompanhe os custos.') : tab === 'blends' ? 'Receitas da sua biblioteca, disponíveis sem internet.' : tab === 'producao' ? (isDomestic ? 'Confira a lista do açougue e acompanhe o passo a passo.' : 'Confira as quantidades e combine os detalhes do preparo.') : 'Suas receitas, referências e ferramentas.'}</p></div>{tab === 'calcular' && <button className="wb-secondary wb-new-blend" onClick={p.onEdit}><Icon name="fa-plus" />Criar blend</button>}</div>
      {tab === 'calcular' && <nav className="wb-flow" aria-label="Etapas do planejamento">
        <span>{isDomestic ? 'Para seu encontro' : 'Fluxo da produção'}</span>
        <ol ref={flowRef} onTouchStart={highlightTouchedStep} onTouchMove={highlightTouchedStep} onTouchEnd={clearTouchedStep} onTouchCancel={clearTouchedStep}>
          <li><button type="button" onClick={() => go('blends')}>1. Blend</button></li>
          <li><button type="button" onClick={() => { const input = document.getElementById('batch-units'); input?.scrollIntoView({ block: 'center' }); input?.focus(); }}>2. Quantidade</button></li>
          <li><button type="button" onClick={() => openPlanning('sandwich-costs')}>3. {isDomestic ? 'Gastos' : 'Custos'}</button></li>
          <li><button type="button" onClick={() => openPlanning('service-shopping')}>4. Compras</button></li>
          <li><button type="button" onClick={() => { setProductionView('current'); go('producao'); }}>5. Preparo</button></li>
        </ol>
      </nav>}

      {!isDomestic && (tab === 'calcular' || (tab === 'producao' && productionView === 'current')) && partialCost &&
        <div className="wb-cost-warning">
          <div role="status"><strong>Custo parcial</strong><p>Preços faltantes em {p.costs.missing.join(', ')}.</p></div>
          <button className="wb-secondary" onClick={p.onCosts}>Cadastrar preços</button>
        </div>}

      {tab === 'calcular' && <div className="wb-layout">
        <div className="wb-form-column">
          {!isDomestic && (
            <section className="wb-profile-intro" aria-label="Ferramentas para hamburgueria">
              <div className="wb-profile-intro-head">
                <span className="wb-profile-intro-icon"><Icon name="fa-chart-line" /></span>
                <div>
                  <span className="wb-profile-eyebrow">MODO HAMBURGUERIA</span>
                  <h2>Mais controle da compra à venda</h2>
                  <p>Ajuste perdas, mão de obra e margem para planejar sua operação.</p>
                </div>
              </div>
              <div className="wb-profile-actions">
                <button type="button" onClick={() => openPlanning('yield-planning')}><Icon name="fa-scale-balanced" /><span>Ajustar rendimento</span></button>
                <button type="button" onClick={() => openPlanning('sandwich-costs')}><Icon name="fa-calculator" /><span>Calcular preço de venda</span></button>
              </div>
            </section>
          )}
          <section className="wb-section wb-blend-current" aria-labelledby="current-blend">
            <div className="wb-section-head"><h2 id="current-blend">Seu blend</h2><button className="wb-text" onClick={() => go('blends')}>Trocar <Icon name="fa-arrow-right" /></button></div>
            <div className="wb-recipe-row"><span className="wb-recipe-icon"><Icon name="fa-burger" /></span><div><span className="wb-origin">{BLEND_ORIGIN_LABELS[getRecipeOrigin(p.recipe)]}</span><h3>{p.recipe.name}</h3><p>{p.recipe.meats.map(m => m.name).join(' + ')}</p></div><button className={`wb-save ${p.favorite ? 'is-saved' : ''}`} onClick={p.onFavorite} aria-label={p.favorite ? 'Remover blend dos favoritos' : 'Salvar blend nos favoritos'} aria-pressed={p.favorite}><Icon name="fa-heart" /></button></div>
            <button className="wb-text wb-edit-link" onClick={p.onEdit}><Icon name="fa-pen" />Editar composição</button>
          </section>
          <section className="wb-section" aria-labelledby="batch-settings">
            <div className="wb-section-head"><h2 id="batch-settings">Configure o lote</h2><span className="wb-auto"><Icon name="fa-check" />Cálculo automático</span></div>
            <div className="wb-controls">
              <div className="wb-field"><label htmlFor="batch-units">Quantidade de discos de carne</label><div className="wb-stepper"><button aria-label="Diminuir quantidade" disabled={p.units <= 1} onClick={() => { hapticTick('light'); p.setUnits(value => Math.max(1, value - 1)); }}><Icon name="fa-minus" /></button><input id="batch-units" name="quantity" type="number" inputMode="numeric" min="1" step="1" value={unitsDraft} onChange={event => { setUnitsDraft(event.target.value); const value = Number(event.target.value); if (Number.isSafeInteger(value) && value >= 1) p.setUnits(value); }} onBlur={() => setUnitsDraft(String(p.units))} /><button aria-label="Aumentar quantidade" onClick={() => { hapticTick('light'); p.setUnits(value => value + 1); }}><Icon name="fa-plus" /></button></div><div className="wb-qty-chips" role="group" aria-label="Somar discos rapidamente">{(usageProfile === 'domestic' ? [2, 4, 10] : [10, 20, 50]).map(delta => <button key={delta} type="button" onClick={() => { hapticTick('light'); p.setUnits(value => value + delta); }}>+{delta}</button>)}</div></div>
              <div className="wb-field"><label htmlFor="burger-weight">Peso por hambúrguer</label><select id="burger-weight" value={p.recipe.unitWeight} onChange={event => p.setRecipe(recipe => ({ ...recipe, unitWeight: Number(event.target.value) }))}>{!BURGER_SIZES.some(size => size.weight === p.recipe.unitWeight) && <option value={p.recipe.unitWeight}>{p.recipe.unitWeight} g · Personalizado</option>}{BURGER_SIZES.map(size => <option key={size.id} value={size.weight}>{size.weight} g · {size.label}</option>)}</select></div>
            </div>
            <div className="wb-fat-control">
              <div className="wb-fat-heading">
                <label htmlFor="fat-number">Gordura adicionada</label>
                <div className="wb-fat-number">
                  <input id="fat-number" type="number" inputMode="numeric" min="18" max="40" value={fatDraft} onChange={event => {
                    setFatDraft(event.target.value);
                    const value = event.target.valueAsNumber;
                    if (Number.isInteger(value) && value >= 18 && value <= 40) {
                      p.setRecipe(recipe => ({ ...recipe, fatRatio: value / 100 }));
                    }
                  }} onBlur={() => setFatDraft(String(fat))} />
                  <span>%</span>
                </div>
              </div>
              <div className="wb-fat-presets" role="group" aria-label="Atalhos de gordura">
                {fatPresets.map(preset => (
                  <button
                    key={preset.value}
                    type="button"
                    aria-pressed={fat === preset.value}
                    onClick={() => { hapticTick('light'); p.setRecipe(recipe => ({ ...recipe, fatRatio: preset.value / 100 })); }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <input aria-label="Percentual de gordura adicionada" aria-describedby="fat-help" type="range" min="18" max="40" value={fat} onChange={event => p.setRecipe(recipe => ({ ...recipe, fatRatio: event.target.valueAsNumber / 100 }))} />
              <div className="wb-range-labels"><span>18%</span><span>40%</span></div>
              <p id="fat-help"><strong>{fatDescription}.</strong> Percentual de gordura adicionada ao lote. Não representa o teor total exato, pois os cortes também têm gordura natural.</p>
            </div>
          </section>
          <section className="wb-section" aria-labelledby="ingredient-heading"><div className="wb-section-head"><h2 id="ingredient-heading">Ingredientes para compra</h2><button className="wb-text" onClick={p.onCopy}><Icon name={p.copied ? 'fa-check' : 'fa-copy'} />{p.copied ? 'Copiado' : 'Copiar'}</button></div>{ingredientList}<p className="wb-preparation"><Icon name="fa-kitchen-set" />{p.recipe.grindMethod}</p></section>
          {isDomestic ? (
            <EventPlanner key="event" unitWeight={p.recipe.unitWeight} onNotify={p.onNotify} onApply={(count, discs) => { p.setUnits(count); setDiscsPerSandwich(discs); p.onNotify('Quantidade e discos por lanche aplicados ao lote.'); }} />
          ) : [
            <YieldControls key="yield" value={p.yieldSettings} unitWeight={p.recipe.unitWeight} onChange={p.setYieldSettings} />,
            <EventPlanner key="event" unitWeight={p.recipe.unitWeight} onNotify={p.onNotify} onApply={(count, discs) => { p.setUnits(count); setDiscsPerSandwich(discs); p.onNotify('Quantidade e discos por lanche aplicados ao lote.'); }} />,
          ]}
          {isDomestic && <details id="domestic-prices" className="wb-section wb-planning" open>
            <summary>Preços das carnes (modo Casa)</summary>
            <p>Custo só da carne, sem mão de obra, margem ou taxas. Estes preços são exclusivos do modo Casa e não alteram os da Hamburgueria.</p>
            <div className="wb-controls">
              {p.domesticCosts.items.map(item => (
                <div className="wb-field" key={item.key}>
                  <label htmlFor={`domestic-price-${item.key}`}>{item.label} (R$/kg)</label>
                  <input
                    id={`domestic-price-${item.key}`}
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    placeholder="0"
                    value={p.domesticPrices[item.key] ? String(p.domesticPrices[item.key]) : ''}
                    onChange={event => p.onDomesticPrice(item.key, Math.max(0, Number(event.target.value) || 0))}
                  />
                  <small>{weight(item.grams)} no lote · {item.pricePerKg === null ? 'sem preço' : money((item.pricePerKg ?? 0) * item.grams / 1000)}</small>
                </div>
              ))}
            </div>
            <p className="wb-summary-note">Carne: {money(p.domesticCosts.perUnit)} por disco · {money(p.domesticCosts.total)} no lote{p.domesticCosts.missing.length ? ` · sem preço em ${p.domesticCosts.missing.join(', ')}` : ''}.</p>
          </details>}
          <SupplyTools costs={isDomestic ? p.domesticCosts : p.costs} usageProfile={usageProfile} units={p.units} results={p.results}
            recipe={p.recipe} setRecipe={p.setRecipe} discsPerSandwich={discsPerSandwich} setDiscsPerSandwich={setDiscsPerSandwich} onNotify={p.onNotify} onRequestConfirm={p.onRequestConfirm} />
        </div>
        {summary}
      </div>}

      {tab === 'blends' && <section className="wb-library" aria-label="Biblioteca de blends">
        <BlendShelf3D
          groups={blendGroups}
          onApply={blend => {
            p.onApply(blend);
            go('calcular');
            p.onNotify(`${blend.name} aplicado ao lote.`);
          }}
        />
        <BlendComparison />
        <div className="wb-library-discover"><div className="wb-library-intro"><span>ENCONTRE SEU PRÓXIMO BLEND</span><p>Do clássico ao smash, encontre a combinação para o seu lote.</p><small className="wb-library-disclaimer">As imagens dos blends são meramente ilustrativas e representam o estilo de preparo.</small></div><div className="wb-library-tools"><div className="wb-search"><Icon name="fa-magnifying-glass" /><input type="search" aria-label="Buscar blend por nome, corte ou percentual de gordura" placeholder="Buscar por nome, corte ou gordura…" value={search} onChange={event => setSearch(event.target.value)} /></div><button className="wb-secondary" onClick={p.onEdit}><Icon name="fa-plus" />Criar blend</button></div>
        <div className="wb-categories" aria-label="Categorias">
          <button
            type="button"
            aria-pressed={!search && category === FAVORITES_CATEGORY}
            onClick={() => { setCategory(FAVORITES_CATEGORY); setSearch(''); }}
          >
            <Icon name="fa-bookmark" /> Favoritos ({p.favorites.length})
          </button>
          {Object.keys(LOCAL_BLENDS).map(cat => <button key={cat} aria-pressed={!search && category === cat} onClick={() => { setCategory(cat); setSearch(''); }}>{cat}</button>)}
        </div></div>
        <p className="wb-results-count" role="status">{blendGroups.length} {blendGroups.length === 1 ? 'resultado' : 'resultados'}</p>
        <div className="wb-blend-list">{blendGroups.map(group => <BlendCard key={group.key} group={group} onComplete={blend => {
          const suggestion = sandwichSuggestion(blend.name);
          const catalog = loadSupplyCatalog(readStored<unknown>(SUPPLY_CATALOG_KEY, null));
          const extraSupplies = [{ key: 'sugestao-cogumelos', label: 'Cogumelos (sugestão)', unit: 'g', defaultQty: 0 }, { key: 'sugestao-jalapeno', label: 'Jalapeño (sugestão)', unit: 'g', defaultQty: 0 }, { key: 'sugestao-pepperoni', label: 'Pepperoni (sugestão)', unit: 'g', defaultQty: 0 }, { key: 'sugestao-black-pudding', label: 'Black pudding (sugestão)', unit: 'g', defaultQty: 0 }];
          const expectedSupplies = [...DEFAULT_SUPPLIES, ...extraSupplies];
          const missingExtras = extraSupplies.filter(item => suggestion.amounts[item.key] > 0 && !catalog.some(existing => existing.key === item.key));
          const nextCatalog = [...catalog, ...missingExtras];
          const incompatible = Object.keys(suggestion.amounts).filter(key => {
            const expected = expectedSupplies.find(item => item.key === key);
            const actual = nextCatalog.find(item => item.key === key);
            return suggestion.amounts[key] > 0 && (!expected || !actual || actual.unit !== expected.unit);
          });
          if (incompatible.length) { p.onNotify('Revise o cadastro dos insumos: faltam itens ou suas unidades foram alteradas.'); return; }
          p.onRequestConfirm({ title: 'Aplicar montagem completa?', message: `As quantidades dos ingredientes básicos serão substituídas por estimativas editáveis.${missingExtras.length ? ` Serão adicionados ao cadastro: ${missingExtras.map(item => item.label).join(', ')}; informe seus preços.` : ''} Insumos personalizados, preços e embalagens permanecem; revise tudo antes de comprar.`, confirmLabel: 'Aplicar montagem', onConfirm: () => {
            const kit = loadSupplyQuantities(readStored<unknown>('burger-master-service-kit-v1', null));
            const applicable = Object.fromEntries(Object.entries(suggestion.amounts).filter(([key]) => nextCatalog.some(item => item.key === key && item.unit === expectedSupplies.find(original => original.key === key)?.unit)));
            const previousKit = localStorage.getItem('burger-master-service-kit-v1');
            const previousCatalog = localStorage.getItem(SUPPLY_CATALOG_KEY);
            try { if (missingExtras.length) localStorage.setItem(SUPPLY_CATALOG_KEY, JSON.stringify(nextCatalog)); localStorage.setItem('burger-master-service-kit-v1', JSON.stringify({ ...kit, ...applicable })); }
            catch { try { if (previousCatalog === null) localStorage.removeItem(SUPPLY_CATALOG_KEY); else localStorage.setItem(SUPPLY_CATALOG_KEY, previousCatalog); if (previousKit === null) localStorage.removeItem('burger-master-service-kit-v1'); else localStorage.setItem('burger-master-service-kit-v1', previousKit); } catch { /* Storage unavailable. */ } p.onNotify('Não foi possível salvar a montagem neste dispositivo.'); return; }
            setDiscsPerSandwich(suggestion.discs);
            p.onApply(blend); go('calcular'); p.onNotify('Montagem aplicada. Revise quantidades, ingredientes adicionais e custos.');
          } });
        }} onApply={blend => {
          p.onApply(blend);
          go('calcular');
          p.onNotify(`${blend.name} aplicado ao lote.`);
        }} />)}</div>
        {!blendGroups.length && (!search && category === FAVORITES_CATEGORY
          ? <div className="wb-empty"><Icon name="fa-bookmark" /><h2>Nenhum favorito salvo ainda</h2><p>Toque no coração em qualquer blend para salvá-lo aqui.</p><button className="wb-secondary" onClick={() => setCategory(Object.keys(LOCAL_BLENDS)[0])}>Ver biblioteca</button></div>
          : <div className="wb-empty"><Icon name="fa-magnifying-glass" /><h2>Nenhum blend encontrado</h2><p>Tente buscar um nome, um corte ou um percentual como 20%.</p><button className="wb-secondary" onClick={() => setSearch('')}>Limpar busca</button></div>)}
      </section>}

      {tab === 'producao' && (isDomestic ? (
        <div className="wb-layout">
          <div className="wb-form-column">
            <section className="wb-section">
              <div className="wb-section-head">
                <h2>Lista para o açougue</h2>
                <button className="wb-text" onClick={() => go('calcular')}><Icon name="fa-arrow-left" />Ajustar lote</button>
              </div>
              <h3 className="wb-order-recipe">{p.recipe.name}</h3>
              {ingredientList}
              <div className="wb-field"><label htmlFor="domestic-pickup-date">Data e hora da retirada (opcional)</label><input id="domestic-pickup-date" type="datetime-local" value={p.pickupTime} onChange={event => p.setPickupTime(event.target.value)} /></div>
              <div className="wb-field"><label htmlFor="domestic-butcher-notes">Instruções para o açougueiro (opcional)</label><textarea id="domestic-butcher-notes" rows={3} placeholder="Ex.: moer a gordura separadamente…" value={p.butcherInstructions} onChange={event => p.setButcherInstructions(event.target.value)} /></div>
              <details className="wb-report-preview"><summary>Prévia do pedido para o açougue</summary><pre>{domesticReport}</pre></details>
              <div className="wb-production-actions">
                <button className="wb-primary" onClick={shareDomesticList}><Icon name="fa-share-nodes" />Enviar ao açougue</button>
                <button type="button" className="wb-secondary" onClick={p.onPrint}><Icon name="fa-print" />Imprimir / PDF</button>
                <button type="button" className="wb-secondary" onClick={() => void copyOrder(domesticReport)}><Icon name="fa-copy" />Copiar pedido</button>
              </div>
            </section>
            <KitchenMode
              results={p.results}
              recipe={p.recipe}
              usageProfile={usageProfile}
              onNotify={p.onNotify}
              defaultOpen
            />
          </div>
          {summary}
        </div>
      ) : <>
        <div className="wb-production-switch" role="group" aria-label="Visualização de produção">
          <button className="wb-secondary" aria-pressed={productionView === 'current'} onClick={() => setProductionView('current')}>Pedido atual</button>
          <button className="wb-secondary" aria-pressed={productionView === 'history'} onClick={() => setProductionView('history')}>Histórico</button>
        </div>
        {productionView === 'history' ? <ProductionHistory orders={p.productionOrders} onDuplicate={order => {
          p.onDuplicateOrder(order, () => {
            setProductionView('current');
            p.onNotify('Novo pedido criado com os preços atuais. Defina as datas e salve o pedido.');
            heading.current?.focus();
          });
        }} onDelete={order => {
          p.onRequestConfirm({
            title: 'Excluir pedido do histórico?',
            message: `O pedido ${order.id} (${order.recipe.name}) será removido deste dispositivo.`,
            confirmLabel: 'Excluir',
            tone: 'danger',
            onConfirm: () => {
              p.onNotify(p.onDeleteOrder(order.id) ? 'Pedido removido do histórico.' : 'Não foi possível remover o pedido.');
            },
          });
        }} onNotify={p.onNotify} /> : <div className="wb-layout">
          <div className="wb-form-column">
            <section className="wb-section">
              <div className="wb-section-head">
                <h2>Pedido {p.productionId}</h2>
                <button className="wb-text" onClick={p.onNewId} aria-label="Gerar novo identificador do pedido"><Icon name="fa-rotate" />Novo ID</button>
              </div>
              <h3 className="wb-order-recipe">{p.recipe.name}</h3>
              {ingredientList}
              <details className="wb-report-preview"><summary>Prévia do pedido para o açougue</summary><p>Para editar as instruções e datas, use os detalhes do preparo abaixo.</p><pre>{businessReport}</pre></details>
              <div className="wb-production-actions">
                <button type="button" className="wb-primary" onClick={share}><Icon name="fa-share-nodes" />Enviar ao açougue</button>
                <button type="button" className="wb-secondary" onClick={p.onPrint}><Icon name="fa-print" />Imprimir / PDF</button>
                <button type="button" className="wb-secondary" onClick={() => void copyOrder(businessReport)}><Icon name="fa-copy" />Copiar pedido</button>
              </div>
              <button className="wb-text" onClick={() => go('calcular')}><Icon name="fa-arrow-left" />Ajustar lote</button>
            </section>
            <KitchenMode
              results={p.results}
              recipe={p.recipe}
              usageProfile={usageProfile}
              butcherInstructions={p.butcherInstructions}
              grillInstructions={p.grillInstructions}
              onNotify={p.onNotify}
            />
            <section className="wb-section">
              <h2 className="wb-form-title">Detalhes do preparo</h2>
              <div className="wb-controls">
                <div className="wb-field"><label htmlFor="production-date">Data de produção</label><input id="production-date" type="date" value={p.productionDate} onChange={event => p.setProductionDate(event.target.value)} /></div>
                <div className="wb-field"><label htmlFor="pickup-date">Data e hora da retirada</label><input id="pickup-date" type="datetime-local" value={p.pickupTime} onChange={event => p.setPickupTime(event.target.value)} /></div>
                <div className="wb-field"><label htmlFor="order-responsible">Responsável pela produção</label><input id="order-responsible" type="text" placeholder="Ex.: nome do açougueiro ou chef" value={p.responsible} onChange={event => p.setResponsible(event.target.value)} /></div>
                <div className="wb-field"><label htmlFor="order-shift">Turno</label><select id="order-shift" value={p.shift} onChange={event => p.setShift(event.target.value)}>
                  <option value="Manhã">Manhã</option>
                  <option value="Tarde">Tarde</option>
                  <option value="Noite">Noite</option>
                  <option value="Integral">Integral</option>
                </select></div>
                <div className="wb-field"><label htmlFor="order-shelf-life">Prazo refrigerado definido pela operação (dias, opcional)</label><input id="order-shelf-life" type="number" inputMode="numeric" min="0" max="30" value={p.shelfLifeDays} onChange={event => p.setShelfLifeDays(event.target.value)} /><small>Informe apenas prazo validado para as condições e normas aplicáveis; o app não garante a validade.</small></div>
                <div className="wb-field"><label htmlFor="butcher-phone">WhatsApp do açougueiro (opcional, com DDD)</label><input id="butcher-phone" type="tel" inputMode="tel" placeholder="Ex.: 92999998888" value={butcherPhone} onChange={event => setButcherPhone(event.target.value)} /><small>Se preenchido, o botão abaixo abre direto a conversa com o pedido pronto.</small></div>
              </div>
              <div className="wb-field"><label htmlFor="butcher-notes">Instruções para o açougueiro</label><textarea id="butcher-notes" rows={3} placeholder="Ex.: moer a gordura separadamente…" value={p.butcherInstructions} onChange={event => p.setButcherInstructions(event.target.value)} /></div>
              <div className="wb-field"><label htmlFor="grill-notes">Instruções para o chapeiro</label><textarea id="grill-notes" rows={3} placeholder="Ex.: peso e formato de cada hambúrguer…" value={p.grillInstructions} onChange={event => p.setGrillInstructions(event.target.value)} /></div>
              <div className="wb-production-actions">
                <button className="wb-primary" onClick={() => p.onNotify(p.onSaveOrder() ? 'Pedido salvo no histórico.' : 'Não foi possível salvar o pedido neste dispositivo.')}>
                  <Icon name="fa-floppy-disk" />{savedOrder ? 'Salvar alterações' : 'Salvar pedido'}
                </button>
                <button className="wb-secondary" onClick={share}><Icon name="fa-share-nodes" />Compartilhar pedido</button>
                <button type="button" className="wb-secondary" onClick={sendToButcher}><Icon name="fa-brands fa-whatsapp" />Enviar só ao açougue</button>
                <button type="button" className="wb-secondary" onClick={() => setShowBatchLabel(true)}><Icon name="fa-tag" />Etiqueta de lote</button>
                <button type="button" className="wb-secondary" onClick={() => {
                  const csv = buildTechSheetCsv({
                    recipeName: p.recipe.name,
                    productionId: p.productionId,
                    units: p.units,
                    unitWeight: p.recipe.unitWeight,
                    totalWeight: p.results.total,
                    productionDate: p.productionDate,
                    responsible: p.responsible,
                    shift: p.shift,
                    costs: p.costs,
                    ingredients,
                  });
                  try {
                    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = `ficha-tecnica-${p.productionId}.csv`;
                    link.click();
                    setTimeout(() => URL.revokeObjectURL(url), 1000);
                    p.onNotify('Ficha técnica exportada em CSV.');
                  } catch {
                    void shareReport(csv).then(() => p.onNotify('CSV copiado/compartilhado.'));
                  }
                }}><Icon name="fa-file-csv" />Exportar CSV</button>
                <button type="button" className="wb-secondary" onClick={p.onPrint}><Icon name="fa-print" />Imprimir / PDF</button>
              </div>
            </section>
          </div>
          {summary}
        </div>}
      </>)}

      {tab === 'mais' && <section className="wb-more" aria-label="Conteúdo e ferramentas">
        <BackupTools onNotify={p.onNotify} onRequestConfirm={p.onRequestConfirm} />
        <button
          type="button"
          className="wb-more-item"
          onClick={() => selectProfile(isDomestic ? 'business' : 'domestic')}
        >
          <span className="wb-more-icon"><Icon name={isDomestic ? 'fa-store' : 'fa-house'} /></span>
          <span>
            <strong>Trocar módulo ({isDomestic ? 'Casa → Hamburgueria' : 'Hamburgueria → Casa'})</strong>
            <small>{isDomestic ? 'Ative CMV, estoque, perdas, etiqueta de lote e CSV.' : 'Volte para a interface simples de preparo em casa.'}</small>
          </span>
          <Icon name="fa-chevron-right" />
        </button>
        <button
          type="button"
          className="wb-more-item"
          role="switch"
          aria-checked={p.darkMode}
          onClick={() => { hapticTick('light'); p.onToggleDarkMode(); }}
        >
          <span className="wb-more-icon"><Icon name={p.darkMode ? 'fa-sun' : 'fa-moon'} /></span>
          <span><strong>Modo escuro</strong><small>Reduz o brilho da tela em ambientes escuros.</small></span>
          <span className={`wb-switch ${p.darkMode ? 'is-on' : ''}`} aria-hidden="true"><span /></span>
        </button>
        {[
        { title: 'Meus favoritos', text: 'Volte aos blends que você salvou.', icon: 'fa-heart', action: p.onFavorites },
        ...(!isDomestic ? [{ title: 'Preços e custos', text: 'Atualize os valores dos ingredientes e o preço de venda.', icon: 'fa-coins', action: p.onCosts }] : []),
        { title: 'Dicas de preparo', text: 'Consulte orientações para o seu hambúrguer.', icon: 'fa-lightbulb', action: p.onGuide },
        { title: 'Receitas', text: 'Explore preparos e acompanhamentos.', icon: 'fa-utensils', action: p.onRecipes },
        { title: 'Enciclopédia burger', text: 'História, cuidados e equipamentos.', icon: 'fa-book-open', action: p.onHistory },
        ...(p.onInstall ? [{ title: 'Instalar aplicativo', text: 'Adicione à tela inicial do seu dispositivo.', icon: 'fa-mobile-screen', action: p.onInstall }] : []),
      ].map(item => <button className="wb-more-item" key={item.title} onClick={item.action}><span className="wb-more-icon"><Icon name={item.icon} /></span><span><strong>{item.title}</strong><small>{item.text}</small></span><Icon name="fa-chevron-right" /></button>)}
        <a className="wb-more-item" href="./landing/index.html"><span className="wb-more-icon"><Icon name="fa-fire" /></span><span><strong>Página de apresentação</strong><small>Vitrine interativa com camadas do hambúrguer e estilos de blend.</small></span><Icon name="fa-chevron-right" /></a>
        <a className="wb-more-item" href="./privacy.html"><span className="wb-more-icon"><Icon name="fa-shield-halved" /></span><span><strong>Política de privacidade</strong><small>Saiba quais dados são usados e como apagá-los.</small></span><Icon name="fa-chevron-right" /></a>
        <button className="wb-more-item" onClick={() => {
          p.onRequestConfirm({
            title: 'Apagar dados deste dispositivo?',
            message: 'Receitas salvas, favoritos, preços, pedidos, instruções e preferências serão removidos. A exclusão não pode ser desfeita.',
            confirmLabel: 'Apagar tudo',
            tone: 'danger',
            onConfirm: () => {
              try { clearAppData(); window.location.replace('./#calcular'); window.location.reload(); }
              catch { p.onNotify('Não foi possível apagar os dados. Use as configurações de armazenamento do aparelho.'); }
            },
          });
        }}><span className="wb-more-icon"><Icon name="fa-trash-can" /></span><span><strong>Apagar dados deste dispositivo</strong><small>Remove os seus dados salvos e restaura os padrões.</small></span><Icon name="fa-chevron-right" /></button>
        <p className="wb-about">Amazônia Blend Burger · Calculadora técnica<br />Receitas e preferências salvas neste dispositivo.</p></section>}
    </main>
    {tab === 'calcular' && (
      <div className="wb-mobile-dock" aria-label="Resumo rápido do lote">
        <div className="wb-mobile-dock-inner">
          <button
            type="button"
            className="wb-mobile-dock-info"
            onClick={() => document.getElementById('lote-resumo')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          >
            <strong>{number(p.results.units)} {p.results.units === 1 ? 'disco' : 'discos'} · {weight(p.results.total)}</strong>
            <span>{isDomestic
              ? `${number(p.recipe.unitWeight)} g por disco · Ver resumo`
              : (partialCost ? `Custo parcial · ${money(p.costs.total)}` : `${money(p.costs.perUnit)}/un. · Total ${money(p.costs.total)}`)}</span>
          </button>
          <button
            type="button"
            className="wb-primary wb-mobile-dock-cta"
            onClick={() => {
              setProductionView('current');
              go('producao');
            }}
          >
            <Icon name="fa-arrow-right" /> {isDomestic ? 'Preparo' : 'Preparar'}
          </button>
        </div>
      </div>
    )}
    <nav className="wb-nav" aria-label="Navegação principal"><div>{nav.map(item => {
      const label = item.id === 'producao' && isDomestic ? 'Preparo' : item.label;
      const icon = item.id === 'producao' && isDomestic ? 'fa-utensils' : item.icon;
      return <a key={item.id} href={`#${item.id}`} aria-current={tab === item.id ? 'page' : undefined}><span><Icon name={icon} /></span>{label}</a>;
    })}</div></nav>
    <div className={`wb-notice ${p.notice || p.copied ? 'is-visible' : ''}`} role="status" aria-live="polite">{p.notice || (p.copied ? 'Lista copiada para a área de transferência.' : '')}</div>
    {showBatchLabel && (
      <AppModal
        title="Etiqueta de lote"
        subtitle={`Pedido ${p.productionId}`}
        onClose={() => setShowBatchLabel(false)}
        footer={
          <div className="wb-production-actions">
            <button
              type="button"
              className="wb-primary"
              onClick={async () => {
                const text = [
                  'AMAZÔNIA BLEND BURGER — ETIQUETA DE LOTE',
                  `Blend: ${p.recipe.name}`,
                  `Pedido: ${p.productionId}`,
                  `Lote: ${p.units} ${p.units === 1 ? 'disco' : 'discos'} × ${p.recipe.unitWeight} g (${weight(p.nominalWeight)})`,
                  `Produção: ${p.productionDate ? p.productionDate.split('-').reverse().join('/') : '—'}`,
                  `Turno: ${p.shift || '—'} · Resp.: ${p.responsible || '—'}`,
                  p.shelfLifeDays ? `Prazo refrigerado informado: ${p.shelfLifeDays} dias` : '',
                ].filter(Boolean).join('\n');
                try {
                  await copyText(text);
                  p.onNotify('Etiqueta copiada.');
                } catch {
                  p.onNotify('Não foi possível copiar a etiqueta.');
                }
              }}
            >
              <Icon name="fa-copy" />Copiar etiqueta
            </button>
            <button type="button" className="wb-secondary" onClick={printBatchLabelOnly}>
              <Icon name="fa-print" />Imprimir etiqueta
            </button>
          </div>
        }
      >
        <div className="wb-batch-label">
          <strong>Amazônia Blend Burger</strong>
          <h3>{p.recipe.name}</h3>
          <dl>
            <div><dt>Pedido</dt><dd>{p.productionId}</dd></div>
            <div><dt>Quantidade</dt><dd>{p.units} {p.units === 1 ? 'disco' : 'discos'} × {p.recipe.unitWeight} g</dd></div>
            <div><dt>Peso nominal</dt><dd>{weight(p.nominalWeight)}</dd></div>
            <div><dt>Produção</dt><dd>{p.productionDate ? p.productionDate.split('-').reverse().join('/') : '—'}</dd></div>
            <div><dt>Turno</dt><dd>{p.shift || '—'}</dd></div>
            <div><dt>Responsável</dt><dd>{p.responsible || '—'}</dd></div>
            {p.shelfLifeDays && <div><dt>Prazo informado</dt><dd>{p.shelfLifeDays} dias (refrig.)</dd></div>}
          </dl>
        </div>
      </AppModal>
    )}
    <div className="wb-print-label-only" aria-hidden="true">
      <div className="wb-batch-label">
        <strong>Amazônia Blend Burger</strong>
        <h3>{p.recipe.name}</h3>
        <dl>
          <div><dt>Pedido</dt><dd>{p.productionId}</dd></div>
          <div><dt>Quantidade</dt><dd>{p.units} {p.units === 1 ? 'disco' : 'discos'} × {p.recipe.unitWeight} g</dd></div>
          <div><dt>Peso nominal</dt><dd>{weight(p.nominalWeight)}</dd></div>
          <div><dt>Produção</dt><dd>{p.productionDate ? p.productionDate.split('-').reverse().join('/') : '—'}</dd></div>
          <div><dt>Turno</dt><dd>{p.shift || '—'}</dd></div>
          <div><dt>Responsável</dt><dd>{p.responsible || '—'}</dd></div>
          {p.shelfLifeDays && <div><dt>Prazo informado</dt><dd>{p.shelfLifeDays} dias (refrig.)</dd></div>}
        </dl>
      </div>
    </div>
    {showModuleGate && (
      <div className="wb-module-gate" role="dialog" aria-modal="true" aria-labelledby="module-gate-title">
        <div className="wb-module-gate-card">
          <span className="wb-shelf-eyebrow">AMAZÔNIA BLEND BURGER</span>
          <h2 id="module-gate-title">Como você vai usar o app hoje?</h2>
          <p>Escolha seu módulo para adaptar telas, atalhos e ferramentas. Você pode trocar quando quiser na aba Mais.</p>
          <div className="wb-module-grid">
            <button type="button" className="wb-module-card" onClick={() => selectProfile('domestic', rememberPortal)}>
              <span className="wb-module-icon"><Icon name="fa-house" /></span>
              <strong>Casa / Churrasco</strong>
              <small>Escolha o blend, calcule por pessoas, veja sugestões de montagem e use o Modo Cozinha com timer.</small>
            </button>
            <button type="button" className="wb-module-card is-pro" onClick={() => selectProfile('business', rememberPortal)}>
              <span className="wb-module-icon"><Icon name="fa-store" /></span>
              <strong>Hamburgueria (Pro)</strong>
              <small>Ficha técnica completa, CMV, taxas, estoque, etiqueta de lote, histórico consolidado e CSV/PDF.</small>
            </button>
          </div>
          <label className="wb-module-remember">
            <input type="checkbox" checked={rememberPortal} onChange={e => setRememberPortal(e.target.checked)} />
            Lembrar minha escolha e entrar direto da próxima vez
          </label>
        </div>
      </div>
    )}
  </div>;
}
