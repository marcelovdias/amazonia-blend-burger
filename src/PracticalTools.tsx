import React, { useState } from 'react';
import type { CalculationResult } from '../types';
import type { ProductionCosts } from './productionCosts';
import { readStored, writeStored } from './storage';
import { shareReport } from './native';
import type { ConfirmRequest } from './AppModal';

export type UsageProfile = 'domestic' | 'business';

const money = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function KitchenMode({
  results,
  onNotify,
}: {
  results: CalculationResult;
  onNotify(message: string): void;
}) {
  const [awake, setAwake] = useState(false);
  const [lock, setLock] = useState<WakeLockSentinel | null>(null);
  const steps = [
    ...results.meats.map(m => `Pesar ${m.name}: ${m.weight.toLocaleString('pt-BR', { maximumFractionDigits: 0 })} g`),
    `Pesar gordura: ${results.fat.toLocaleString('pt-BR', { maximumFractionDigits: 0 })} g`,
    'Moer os ingredientes',
    'Misturar o blend',
    `Modelar ${results.units} discos`,
  ];

  return (
    <details className="wb-section wb-planning">
      <summary>Modo cozinha</summary>
      <p>Marque as etapas durante o preparo. A lista é reiniciada ao sair da tela.</p>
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
      <ul className="kitchen-list" key={JSON.stringify(steps)}>
        {steps.map(step => (
          <li key={step}>
            <label>
              <input type="checkbox" /> {step}
            </label>
          </li>
        ))}
      </ul>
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
}: {
  costs: ProductionCosts;
  usageProfile: UsageProfile;
}) {
  const [values, setValues] = useState<Record<string, number>>(readInitialSandwichCosts);
  const [margin, setMargin] = useState(() => {
    const saved = readStored('burger-master-desired-margin', 60);
    return Number.isFinite(saved) ? Math.max(0, Math.min(95, saved)) : 60;
  });

  const visibleItems =
    usageProfile === 'domestic'
      ? SANDWICH_ITEMS.filter(item => !item.businessOnly)
      : SANDWICH_ITEMS;

  const extras = visibleItems.reduce((sum, item) => sum + (Number(values[item.key]) || 0), 0);
  const total = costs.perUnit + extras;
  const isBusiness = usageProfile === 'business';

  return (
    <details id="sandwich-costs" className="wb-section wb-planning">
      <summary>{isBusiness ? 'Custo do lanche completo' : 'Custo estimado por lanche'}</summary>
      <p>
        {isBusiness
          ? 'Informe o custo por lanche de cada item tradicional. O custo do disco vem do lote atual.'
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
              value={values[item.key] ?? 0}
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
        <div className="wb-field">
          <label htmlFor="desired-margin">Margem desejada (%)</label>
          <input
            id="desired-margin"
            type="number"
            min="0"
            max="95"
            value={margin}
            onChange={e => {
              const next = Math.max(0, Math.min(95, Number(e.target.value) || 0));
              setMargin(next);
              writeStored('burger-master-desired-margin', next);
            }}
          />
        </div>
      )}
      <div className="wb-event-result">
        <strong>
          {costs.missing.length ? 'Custo parcial' : isBusiness ? 'Custo por lanche' : 'Custo estimado do lanche'}:{' '}
          {money(total)}
        </strong>
        {isBusiness && (
          <span>
            Preço sugerido com margem de {margin}%:{' '}
            {costs.missing.length ? 'preencha os preços da carne' : money(total / (1 - margin / 100))}
          </span>
        )}
        <span>Inclui apenas os custos informados.</span>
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
