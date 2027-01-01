import React, { useState, useMemo, useEffect } from 'react';
import { printReport, hapticTick, copyText } from './src/native';
import { Recipe, CalculationResult, SuggestedBlend } from './types';
import { BURGER_SIZES } from './src/constants';
import { DEFAULT_MEAT_PRICES } from './src/data/meatPrices';
import CalculatorWorkspace from './src/CalculatorWorkspace';
import { ConfirmDialog, type ConfirmRequest } from './src/AppModal';
import { MeatEditor } from './src/modals/MeatEditor';
import { CostsModal } from './src/modals/CostsModal';
import { Manual, HistoryModal, CareModal, DIYModal, RecipesModal } from './src/modals/GuideModals';
import { FavoritesModal, areRecipesEqual } from './src/modals/FavoritesModal';
import { usePersistentText } from './src/usePersistentText';
import { readStored, writeStored } from './src/storage';
import { bounded, DEFAULT_YIELD, purchaseForYield, YieldSettings } from './src/productionPlanning';
import { calculateProductionCosts } from './src/productionCosts';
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
  const [domesticPrices, setDomesticPrices] = useState<Record<string, number>>(() => {
    const saved = readStored<Record<string, number> | null>('burger-master-domestic-prices-v1', null);
    return saved && typeof saved === 'object' ? saved : meatPrices;
  });
  const [sellingPrice, setSellingPrice] = useState<number>(() => { const value = readStored('burger-master-selling-price', 35); return Number.isFinite(value) && value >= 0 ? value : 35; });



  const [productionDate, setProductionDate] = usePersistentText('burger-master-production-date');
  const [pickupTime, setPickupTime] = usePersistentText('burger-master-pickup-time');
  const [butcherInstructions, setButcherInstructions] = usePersistentText('burger-master-butcher-instructions');
  const [grillInstructions, setGrillInstructions] = usePersistentText('burger-master-grill-instructions');
  const [responsible, setResponsible] = usePersistentText('burger-master-responsible');
  const [shift, setShift] = usePersistentText('burger-master-shift', 'Noite');
  const [shelfLifeDays, setShelfLifeDays] = usePersistentText('burger-master-shelf-life', '');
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
    writeStored('burger-master-domestic-prices-v1', domesticPrices);
    writeStored('burger-master-selling-price', sellingPrice);
    writeStored('burger-master-favorites', favorites);
  }, [recipe, targetUnits, meatPrices, domesticPrices, sellingPrice, favorites]);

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

  // Modo Casa: custo só da carne, com preços próprios, sem mão de obra nem preço de venda.
  const domesticCosts = useMemo(
    () => calculateProductionCosts(nominalResults, domesticPrices, 0, 0, recipe.fatSource),
    [nominalResults, domesticPrices, recipe.fatSource],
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
      setShelfLifeDays(order.shelfLifeDays ?? '');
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

  const copyToClipboard = async () => {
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

    try {
      await copyText(text);
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2000);
    } catch { setNotice('Não foi possível copiar a lista neste dispositivo.'); }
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
          .print-only { display: block !important; width: 100%; height: auto; box-sizing: border-box; }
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
                      <strong>Prazo refrigerado informado:</strong>{' '}
                      {shelfLifeDays ? `${days} dias${refExpiry ? ` (data calculada: ${refExpiry})` : ''}` : 'não informado'}
                      {' '}· Conferir condições e normas aplicáveis; não é garantia de validade.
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
        results={results} nominalWeight={nominalResults.total} yieldSettings={yieldSettings} setYieldSettings={setYieldSettings} costs={costResults} domesticCosts={domesticCosts} domesticPrices={domesticPrices} onDomesticPrice={(key, value) => setDomesticPrices(prev => ({ ...prev, [key]: value }))} favorite={isCurrentFavorite} favoritesCount={favorites.length} favorites={favorites} darkMode={darkMode} onToggleDarkMode={() => setDarkMode(prev => !prev)}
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
