import type { ProductionOrder } from './productionOrders';
import { useState } from 'react';
import { shareReport } from './native';

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const grams = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
const kg = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const savedDate = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

const formatWeight = (value: number) => (value >= 1000 ? `${kg.format(value / 1000)} kg` : `${grams.format(value)} g`);

export default function ProductionHistory({
  orders,
  onDuplicate,
  onDelete,
  onNotify,
}: {
  orders: ProductionOrder[];
  onDuplicate(order: ProductionOrder): void;
  onDelete(order: ProductionOrder): void;
  onNotify(message: string): void;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const matchingOrders = orders.filter(order => {
    const text = `${order.recipe.name} ${order.id} ${order.responsible || ''}`.toLocaleLowerCase('pt-BR');
    const date = order.productionDate || order.savedAt.slice(0, 10);
    return text.includes(search.trim().toLocaleLowerCase('pt-BR')) && (!fromDate || date >= fromDate) && (!toDate || date <= toDate);
  });
  const selectedOrders = orders.filter(order => selected.includes(order.id));

  const totals = new Map<string, { label: string; grams: number }>();
  selectedOrders.forEach(order =>
    order.costs.items.forEach(item => {
      const key = item.label.trim().toLocaleLowerCase('pt-BR');
      const current = totals.get(key);
      totals.set(key, { label: item.label, grams: (current?.grams ?? 0) + item.grams });
    }),
  );

  const totalGrams = [...totals.values()].reduce((sum, item) => sum + item.grams, 0);

  const historyDiscs = orders.reduce((sum, order) => sum + order.units, 0);
  const historySpent = orders.reduce((sum, order) => sum + order.costs.total, 0);
  const avgPerDisc = historyDiscs > 0 ? historySpent / historyDiscs : 0;
  const cutTotals = new Map<string, { label: string; grams: number }>();
  orders.forEach(order =>
    order.costs.items.forEach(item => {
      const key = item.label.trim().toLocaleLowerCase('pt-BR');
      const current = cutTotals.get(key);
      cutTotals.set(key, { label: item.label, grams: (current?.grams ?? 0) + item.grams });
    }),
  );
  const topCuts = [...cutTotals.values()].sort((a, b) => b.grams - a.grams).slice(0, 3);

  async function shareConsolidated() {
    const lines = [
      `LISTA DE COMPRAS CONSOLIDADA (${selectedOrders.length} ${selectedOrders.length === 1 ? 'pedido' : 'pedidos'})`,
      `Pedidos: ${selectedOrders.map(order => `${order.id} (${order.recipe.name})`).join(', ')}`,
      '',
      'Cortes e gordura:',
      ...[...totals.values()].map(item => `- ${item.label}: ${formatWeight(item.grams)}`),
      '',
      `Total consolidado: ${formatWeight(totalGrams)}`,
    ];
    try {
      const outcome = await shareReport(lines.join('\n'));
      onNotify(
        outcome === 'shared'
          ? 'Lista consolidada pronta para compartilhar.'
          : 'Lista consolidada copiada para enviar ao açougue.',
      );
    } catch {
      onNotify('Não foi possível compartilhar a lista consolidada.');
    }
  }

  return (
    <section className="wb-section" aria-labelledby="production-history-heading">
      <h2 id="production-history-heading">Histórico de produção</h2>
      {orders.length > 0 && <div className="wb-controls wb-history-filters">
        <div className="wb-history-quick-filters" role="group" aria-label="Atalhos de período">
          <button
            type="button"
            className="wb-secondary"
            onClick={() => {
              const now = new Date();
              const past = new Date(now.getTime() - 7 * 86400000);
              setFromDate(past.toISOString().slice(0, 10));
              setToDate(now.toISOString().slice(0, 10));
            }}
          >
            Últimos 7 dias
          </button>
          <button
            type="button"
            className="wb-secondary"
            onClick={() => {
              const now = new Date();
              const start = new Date(now.getFullYear(), now.getMonth(), 1);
              setFromDate(start.toISOString().slice(0, 10));
              setToDate(now.toISOString().slice(0, 10));
            }}
          >
            Este mês
          </button>
          <button
            type="button"
            className="wb-secondary"
            disabled={matchingOrders.length === 0}
            onClick={() => setSelected(matchingOrders.map(order => order.id))}
          >
            Selecionar visíveis ({matchingOrders.length})
          </button>
          {(search || fromDate || toDate) && (
            <button
              type="button"
              className="wb-text"
              onClick={() => { setSearch(''); setFromDate(''); setToDate(''); }}
            >
              Limpar filtros
            </button>
          )}
        </div>
        <div className="wb-field"><label htmlFor="history-search">Buscar blend, pedido ou responsável</label><input id="history-search" type="search" value={search} onChange={event => setSearch(event.target.value)} /></div>
        <div className="wb-field"><label htmlFor="history-from">De</label><input id="history-from" type="date" value={fromDate} onChange={event => setFromDate(event.target.value)} /></div>
        <div className="wb-field"><label htmlFor="history-to">Até</label><input id="history-to" type="date" value={toDate} onChange={event => setToDate(event.target.value)} /></div>
        <p>Filtro por data de produção ou, quando não informada, data de registro. Os totais e pedidos selecionados consideram todo o histórico.</p>
      </div>}
      {orders.length > 0 && (
        <div className="wb-history-kpis" aria-label="Resumo financeiro dos pedidos salvos">
          <div>
            <small>Pedidos salvos</small>
            <strong>{orders.length}</strong>
          </div>
          <div>
            <small>Total de discos</small>
            <strong>{grams.format(historyDiscs)}</strong>
          </div>
          <div>
            <small>Total gasto</small>
            <strong>{money.format(historySpent)}</strong>
          </div>
          <div>
            <small>Custo médio / disco</small>
            <strong>{money.format(avgPerDisc)}</strong>
          </div>
          {topCuts.length > 0 && (
            <div className="wb-history-top-cuts">
              <small>Cortes mais comprados</small>
              <span>{topCuts.map(cut => `${cut.label} (${formatWeight(cut.grams)})`).join(' · ')}</span>
            </div>
          )}
        </div>
      )}
      {selectedOrders.length > 0 && (
        <div className="wb-event-result">
          <strong>
            Compra consolidada · {selectedOrders.length} {selectedOrders.length === 1 ? 'pedido' : 'pedidos'} ·{' '}
            {formatWeight(totalGrams)}
          </strong>
          {[...totals.values()].map(item => (
            <span key={item.label}>
              {item.label}: {formatWeight(item.grams)}
            </span>
          ))}
          <div className="wb-production-actions">
            <button type="button" className="wb-primary" onClick={shareConsolidated}>
              <i className="fas fa-share-nodes" aria-hidden="true" /> Compartilhar / Copiar lista
            </button>
            <button type="button" className="wb-secondary" onClick={() => setSelected([])}>
              Limpar seleção
            </button>
          </div>
        </div>
      )}
      {orders.length === 0 ? (
        <p className="wb-history-empty">Os pedidos salvos aparecem aqui.</p>
      ) : (
        <ul className="wb-history-list">
          {matchingOrders.length === 0 && <li>Nenhum pedido encontrado para os filtros informados.</li>}
          {matchingOrders.map(order => {
            const partial = order.costs.missing.length > 0;
            return (
              <li key={order.id} className="wb-history-order">
                <label>
                  <input
                    type="checkbox"
                    checked={selected.includes(order.id)}
                    onChange={event =>
                      setSelected(previous =>
                        event.target.checked ? [...previous, order.id] : previous.filter(id => id !== order.id),
                      )
                    }
                  />{' '}
                  Incluir na lista de compras
                </label>
                <div className="wb-history-order-head">
                  <div>
                    <h3>{order.recipe.name}</h3>
                    <p>
                      Pedido {order.id} · Salvo em{' '}
                      <time dateTime={order.savedAt}>{savedDate.format(new Date(order.savedAt))}</time>
                    </p>
                    <p>
                      {order.units} {order.units === 1 ? 'disco' : 'discos'} de {order.recipe.unitWeight} g{' '}
                      {partial && <span className="wb-origin">Custo parcial</span>}
                    </p>
                  </div>
                  <div className="wb-history-order-actions">
                    <button type="button" className="wb-secondary" onClick={() => onDuplicate(order)}>
                      <i className="fas fa-copy" aria-hidden="true" /> Duplicar pedido
                    </button>
                    <button
                      type="button"
                      className="wb-history-delete"
                      onClick={() => onDelete(order)}
                      aria-label={`Excluir pedido ${order.id}`}
                    >
                      <i className="fas fa-trash-alt" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <details className="wb-history-details">
                  <summary>Ver detalhes e preços salvos</summary>
                  <dl>
                    <div>
                      <dt>{partial ? 'Custo parcial salvo' : 'Custo total salvo'}</dt>
                      <dd>{money.format(order.costs.total)}</dd>
                    </div>
                    {order.costs.items.map(item => (
                      <div key={item.key}>
                        <dt>
                          {item.label} · {formatWeight(item.grams)}
                        </dt>
                        <dd>{item.pricePerKg === null ? 'Preço faltante' : `${money.format(item.pricePerKg)}/kg`}</dd>
                      </div>
                    ))}
                    {order.productionDate && (
                      <div>
                        <dt>Produção</dt>
                        <dd>
                          <time dateTime={order.productionDate}>
                            {order.productionDate.split('-').reverse().join('/')}
                          </time>
                        </dd>
                      </div>
                    )}
                    {order.pickupTime && (
                      <div>
                        <dt>Retirada</dt>
                        <dd>
                          <time dateTime={order.pickupTime}>{savedDate.format(new Date(order.pickupTime))}</time>
                        </dd>
                      </div>
                    )}
                    {order.butcherInstructions && (
                      <div className="wb-history-instructions">
                        <dt>Instruções para o açougueiro</dt>
                        <dd>{order.butcherInstructions}</dd>
                      </div>
                    )}
                    {order.grillInstructions && (
                      <div className="wb-history-instructions">
                        <dt>Instruções para o chapeiro</dt>
                        <dd>{order.grillInstructions}</dd>
                      </div>
                    )}
                  </dl>
                </details>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
