import { KEY } from './constants';
import { STYLE_TEXT } from './styles';
import { createScanner } from './scanner';
import type { MountRecord } from './types';
import type { Editor } from 'codemirror';

declare global {
  interface Window {
    AdvancedCodeEditor?: { destroy(): void };
  }
}

(function bootstrap(): void {
  'use strict';

  window[KEY]?.destroy();

  const records = new Map<Editor, MountRecord>();

  const style = document.createElement('style');
  style.textContent = STYLE_TEXT;
  document.head.appendChild(style);

  const scanner = createScanner(records);

  window[KEY] = {
    destroy(): void {
      scanner.destroy();
      records.forEach(r => r.cleanup());
      records.clear();
      style.remove();
      delete window[KEY];
    },
  };

  scanner.scan();
})();