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

export async function shareReport(text: string): Promise<'shared' | 'copied'> {
  if (Capacitor.isNativePlatform()) {
    await Share.share({ title: 'Relatório de Produção', text, dialogTitle: 'Enviar relatório' });
    return 'shared';
  }
  if (navigator.share) {
    await navigator.share({ title: 'Relatório de Produção', text });
    return 'shared';
  }
  await navigator.clipboard.writeText(text);
  return 'copied';
}
