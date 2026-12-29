import { Capacitor, registerPlugin } from '@capacitor/core';
import { Share } from '@capacitor/share';

const ReportPrinter = registerPlugin<{ print(): Promise<void> }>('ReportPrinter');
const AppHaptics = registerPlugin<{ impact(options?: { style?: 'light' | 'medium' }): Promise<void> }>('AppHaptics');

export function hapticTick(style: 'light' | 'medium' = 'light') {
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  if (Capacitor.isNativePlatform()) {
    void AppHaptics.impact({ style }).catch(() => {});
  } else if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(style === 'medium' ? 18 : 10);
    } catch {
      // Vibration may be blocked by browser policy.
    }
  }
}

export async function printReport() {
  if (Capacitor.isNativePlatform()) await ReportPrinter.print();
  else window.print();
}

export async function copyText(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    try { await navigator.clipboard.writeText(text); return; } catch { /* Try the browser fallback. */ }
  }
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;left:-10000px;top:0;opacity:0';
  const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  document.body.appendChild(field);
  try {
    field.select();
    if (!document.execCommand('copy')) throw new Error('Clipboard unavailable');
  } finally { field.remove(); previous?.focus({ preventScroll: true }); }
}

export async function shareReport(text: string): Promise<'shared' | 'copied'> {
  if (Capacitor.isNativePlatform()) {
    await Share.share({ title: 'Relatório de Produção', text, dialogTitle: 'Enviar relatório' });
    return 'shared';
  }
  if (navigator.share) {
    await navigator.share({ title: 'Relatório de Produção', text });
    return 'shared';
  }
  await copyText(text);
  return 'copied';
}
