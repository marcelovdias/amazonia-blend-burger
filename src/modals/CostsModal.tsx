import React, { useState } from 'react';
import { SUGGESTED_PRICES } from '../constants';
import { DEFAULT_MEAT_PRICES } from '../data/meatPrices';
import { AppModal, type ConfirmRequest } from '../AppModal';
import { parsePrice, type ProductionCosts } from '../productionCosts';

export type CostsModalProps = {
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

export const CostsModal = ({ setPrices, costResults, sellingPrice, setSellingPrice, onClose, unitWeight, onRequestConfirm, disabledEscape }: CostsModalProps) => {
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
