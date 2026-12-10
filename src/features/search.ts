import type { Editor, TextMarker, Position } from 'codemirror';
import { node } from '../dom';
import { PREFIX } from '../constants';
import type { FeatureController } from '../types';

interface MatchRange {
  from: number;
  to: number;
}

export function createSearch(cm: Editor, shell: HTMLElement): FeatureController & { open(): void } {
  const panel = node('div', PREFIX + '-search');
  panel.hidden = true;
  panel.setAttribute('role', 'search');

  const field = node('div', PREFIX + '-search-field');
  const icon = node('span', '', '⌕');
  icon.setAttribute('aria-hidden', 'true');

  const input = node('input');
  input.type = 'text';
  input.placeholder = 'Найти в коде…';
  input.setAttribute('aria-label', 'Поиск по коду');
  field.append(icon, input);

  const result = node('span', PREFIX + '-search-result');
  result.setAttribute('role', 'status');
  result.setAttribute('aria-live', 'polite');

  let matches: MatchRange[] = [];
  let current = -1;
  let marker: TextMarker | null = null;
  let overlay: CodeMirror.Mode<unknown> | null = null;

  function clear(): void {
    if (marker) marker.clear();
    marker = null;
    if (overlay) cm.removeOverlay(overlay as CodeMirror.Mode<unknown>);
    overlay = null;
  }

  function button(label: string, title: string, action: () => void): HTMLButtonElement {
    const b = node('button', '', label);
    b.type = 'button';
    b.title = title;
    b.setAttribute('aria-label', title);
    b.addEventListener('click', action);
    return b;
  }

  const previous = button('↑', 'Предыдущее совпадение (Shift + Enter)', () => navigate(-1));
  const next = button('↓', 'Следующее совпадение (Enter)', () => navigate(1));

  function count(): void {
    result.textContent = (current < 0 ? 0 : current + 1) + ' из ' + matches.length;
    previous.disabled = next.disabled = !matches.length;
  }

  function select(): void {
    if (marker) marker.clear();
    marker = null;
    if (current >= 0) {
      const match = matches[current];
      const from = cm.posFromIndex(match.from);
      const to = cm.posFromIndex(match.to);
      cm.setSelection(from, to);
      cm.scrollIntoView({ from, to }, 50);
      marker = cm.markText(from, to, {
        css: 'background:#ffd68a;outline:1px solid #d9a441;color:#263445',
      });
    }
    count();
  }

  function navigate(delta: number): void {
    if (!matches.length) return;
    current = (current + delta + matches.length) % matches.length;
    select();
  }

  function rebuild(): void {
    clear();
    matches = [];
    current = -1;
    const query = input.value;
    if (query) {
      const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'gi');
      const text = cm.getValue();
      let match: RegExpExecArray | null;
      while ((match = regex.exec(text))) {
        matches.push({ from: match.index, to: match.index + match[0].length });
      }
      const cursor = cm.indexFromPos(cm.getCursor('from'));
      current = matches.findIndex(item => item.from >= cursor);
      if (current < 0 && matches.length) current = 0;

      const tokenRegex = new RegExp(escaped, 'i');
      overlay = {
        token(stream: CodeMirror.StringStream) {
          if (stream.match(tokenRegex)) return 'ide-search-match';
          while (!stream.eol()) {
            stream.next();
            if (stream.match(tokenRegex, false)) break;
          }
          return null;
        },
      } as CodeMirror.Mode<unknown>;
      cm.addOverlay(overlay);
    }
    select();
  }

  function close(): void {
    panel.hidden = true;
    clear();
    cm.focus();
  }

  panel.append(field, result, previous, next, button('×', 'Закрыть поиск (Esc)', close));
  shell.append(panel);

  input.addEventListener('input', rebuild);
  panel.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (event.key === 'Escape') close();
      else navigate(event.shiftKey ? -1 : 1);
    }
  });

  function change(): void {
    if (!panel.hidden) rebuild();
  }
  cm.on('change', change);
  count();

  return {
    open(): void {
      const selection = cm.getSelection();
      if (selection && !/[\r\n]/.test(selection)) input.value = selection;
      panel.hidden = false;
      input.focus();
      input.select();
      rebuild();
    },
    destroy(): void {
      clear();
      cm.off('change', change);
      panel.remove();
    },
  };
}

// Подавление неиспользуемого импорта Position в strict-режиме.
export type { Position };