import React, { useState } from 'react';
import type { Recipe } from '../../types';
import { BLEND_ORIGIN_LABELS, getRecipeOrigin } from '../data/blends';
import { AppModal } from '../AppModal';

export const areRecipesEqual = (r1: Recipe, r2: Recipe) => {
  if (r1.id && r2.id && r1.id === r2.id) return true;
  // Comparação profunda sem depender do ID
  return r1.name === r2.name &&
    Math.abs(r1.fatRatio - r2.fatRatio) < 0.001 && // float precision
    JSON.stringify(r1.meats) === JSON.stringify(r2.meats);
};

export const FavoritesModal = ({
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
