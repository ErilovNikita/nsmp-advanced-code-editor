import type { Editor, Position, TextMarker, EditorConfiguration } from 'codemirror';
import { node } from '../dom';
import { collectXmlFoldRanges } from './xml-folding';
import { PREFIX } from '../constants';
import type { FeatureController } from '../types';

interface FoldRange {
  from: Position;
  to: Position;
}

type GutterSpec = string | { className: string; style?: string };

const FOLD_GUTTER = 'nsd-fold-gutter';

export function collectFoldRanges(cm: Editor, xml = false): Map<number, FoldRange> {
  const stack: Array<{ line: number; ch: number }> = [];
  const ranges = new Map<number, FoldRange>();

  for (let line = cm.firstLine(); line <= cm.lastLine(); line++) {
    const tokens = cm.getLineTokens(line, true);
    tokens.forEach(token => {
      if (xml && !/(?:^|\s)nsd-groovy(?:\s|$)/.test(token.type || '')) {
        if (token.type === 'atom' && /<!\[CDATA\[|\]\]>/.test(token.string)) stack.length = 0;
        return;
      }
      if (/(?:^|\s)(?:string(?:-2)?|comment|meta)(?:\s|$)/.test(token.type || '')) return;
      for (let offset = 0; offset < token.string.length; offset++) {
        const ch = token.start + offset;
        if (token.string[offset] === '{') stack.push({ line, ch: ch + 1 });
        else if (token.string[offset] === '}' && stack.length) {
          const from = stack.pop()!;
          if (line > from.line) {
            const old = ranges.get(from.line);
            if (!old || from.ch < old.from.ch) ranges.set(from.line, { from, to: { line, ch } });
          }
        }
      }
    });
  }
  if (xml) collectXmlFoldRanges(cm).forEach((range, line) => {
    const old = ranges.get(line);
    if (!old || range.from.ch < old.from.ch) ranges.set(line, range);
  });
  return ranges;
}

export function createFolding(cm: Editor, xml = false): FeatureController {
  const originalGutters = cm.getOption('gutters') as GutterSpec[] | undefined;

  const nextGutters: GutterSpec[] = (originalGutters ?? ['CodeMirror-linenumbers'])
    .filter((name: GutterSpec) =>
      typeof name === 'string'
        ? name !== 'CodeMirror-foldgutter' && name !== FOLD_GUTTER
        : name.className !== FOLD_GUTTER,
    )
    .concat(FOLD_GUTTER);
  cm.setOption('gutters', nextGutters);

  const folded = new Set<TextMarker>();
  let ranges = new Map<number, FoldRange>();
  let timer = 0;
  let destroyed = false;

  function foldedAt(line: number): TextMarker | null {
    for (const marker of folded) {
      const found = marker.find();
      if (found && 'from' in found && found.from.line === line) return marker;
    }
    return null;
  }

  function toggle(line: number): void {
    if (timer) {
      clearTimeout(timer);
      rebuild();
    }
    const existing = foldedAt(line);
    if (existing) {
      existing.clear();
      return;
    }
    const range = ranges.get(line);
    if (!range) return;

    const widget = node('button', PREFIX + '-fold-widget', '…');
    widget.type = 'button';
    widget.title = 'Развернуть блок';
    widget.setAttribute('aria-label', 'Развернуть блок');

    const marker = cm.markText(range.from, range.to, {
      collapsed: true,
      replacedWith: widget,
      clearOnEnter: true,
      inclusiveLeft: false,
      inclusiveRight: false,
    });
    folded.add(marker);
    widget.addEventListener('click', event => {
      event.preventDefault();
      marker.clear();
    });
    marker.on('clear', () => {
      folded.delete(marker);
      if (!destroyed) {
        render();
        cm.refresh();
      }
    });
    render();
    cm.refresh();
  }

  function render(): void {
    cm.operation(() => {
      cm.clearGutter(FOLD_GUTTER);
      ranges.forEach((_range, line) => {
        const collapsed = !!foldedAt(line);
        const arrow = node('button', PREFIX + '-fold-toggle', collapsed ? '▸' : '▾');
        arrow.type = 'button';
        arrow.title = collapsed ? 'Развернуть блок' : 'Свернуть блок';
        arrow.setAttribute('aria-label', arrow.title + ', строка ' + (line + 1));
        arrow.setAttribute('aria-expanded', String(!collapsed));
        arrow.addEventListener('click', event => {
          event.preventDefault();
          event.stopPropagation();
          toggle(line);
        });
        cm.setGutterMarker(line, FOLD_GUTTER, arrow);
      });
    });
  }

  function rebuild(): void {
    timer = 0;
    ranges = collectFoldRanges(cm, xml);
    render();
  }

  function change(): void {
    clearTimeout(timer);
    timer = window.setTimeout(rebuild, 120);
  }

  function gutterClick(_instance: Editor, line: number, name: string): void {
    if (name === FOLD_GUTTER) toggle(line);
  }

  cm.on('changes', change);
  cm.on('gutterClick', gutterClick);
  rebuild();

  return {
    destroy(): void {
      destroyed = true;
      clearTimeout(timer);
      cm.off('changes', change);
      cm.off('gutterClick', gutterClick);
      folded.forEach(marker => marker.clear());
      folded.clear();
      cm.clearGutter(FOLD_GUTTER);
      cm.setOption('gutters', originalGutters ?? ['CodeMirror-linenumbers']);
    },
  };
}

// Явное подавление неиспользуемых импортов в strict-режиме (EditorConfiguration
// оставлен для совместимости с локальными расширениями типов).
export type { EditorConfiguration };
