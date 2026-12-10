import type { Editor } from 'codemirror';
import { PREFIX, SCAN_DEBOUNCE_MS, SCAN_INTERVAL_MS } from './constants';
import { mount } from './mount';
import type { MountRecord } from './types';

export interface Scanner {
  scan(): void;
  destroy(): void;
}

export function createScanner(records: Map<Editor, MountRecord>): Scanner {
  let timer: number | null = null;

  function scan(): void {
    timer = null;

    records.forEach((record, cm) => {
      if (!record.shell.isConnected) {
        record.cleanup();
        records.delete(cm);
      }
    });

    const candidates = new Set<Editor>();
    document.querySelectorAll('.CodeMirror').forEach(el => {
      const cm = (el as HTMLElement & { CodeMirror?: Editor }).CodeMirror;
      if (cm) candidates.add(cm);
    });

    Object.keys(window)
      .filter(k => /^cm\d+$/.test(k))
      .forEach(k => {
        try {
          const cm = (window as unknown as Record<string, Editor | undefined>)[k];
          if (cm) candidates.add(cm);
        } catch {
          /* inaccessible property */
        }
      });

    candidates.forEach(cm => {
      try {
        mount(cm, records);
      } catch (error) {
        console.error('[AdvancedCodeEditor]', error);
      }
    });
  }

  function schedule(): void {
    if (timer === null) timer = window.setTimeout(scan, SCAN_DEBOUNCE_MS);
  }

  const observer = new MutationObserver(mutations => {
    if (mutations.some(m => !(m.target as Element).closest?.(`.${PREFIX}`))) schedule();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

  const interval = window.setInterval(scan, SCAN_INTERVAL_MS);

  return {
    scan,
    destroy(): void {
      observer.disconnect();
      if (timer !== null) clearTimeout(timer);
      clearInterval(interval);
    },
  };
}