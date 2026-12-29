import React, { useState } from 'react';
import type { MeatComponent, Recipe } from '../../types';
import { AppModal } from '../AppModal';

export const MeatEditor = ({ recipe, setRecipe, onClose }: {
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
