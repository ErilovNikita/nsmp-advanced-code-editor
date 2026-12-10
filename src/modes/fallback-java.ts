import type { CMConstructor, CMGlobal } from '../types';

const KEYWORDS = new Set(
  ('abstract assert boolean break byte case catch char class const continue default do double ' +
    'else enum extends final finally float for goto if implements import instanceof int interface ' +
    'long native new package private protected public return short static strictfp super switch ' +
    'synchronized this throw throws transient try void volatile while var record sealed permits yield').split(' '),
);

interface JavaState {
  comment: boolean;
  quote: string | null;
  triple: boolean;
}

export function ensureMode(CM: CMGlobal): void {
  if (!CM || !CM.defineMode || (CM.modes && CM.modes['nsd-java'])) return;

  CM.defineMode('nsd-java', function () {
    return {
      startState(): JavaState {
        return { comment: false, quote: null, triple: false };
      },
      token(stream: CodeMirror.StringStream, state: JavaState): string | null {
        if (state.comment) {
          while (!stream.eol()) {
            if (stream.match('*/')) { state.comment = false; break; }
            stream.next();
          }
          return 'comment';
        }
        if (state.quote) {
          while (!stream.eol()) {
            if (stream.match(state.triple ? state.quote.repeat(3) : state.quote)) { state.quote = null; break; }
            if (stream.next() === '\\') stream.next();
          }
          if (!state.triple) state.quote = null;
          return 'string';
        }
        if (stream.eatSpace()) return null;
        if (stream.match('//')) { stream.skipToEnd(); return 'comment'; }
        if (stream.match('/*')) {
          state.comment = true;
          while (!stream.eol()) {
            if (stream.match('*/')) { state.comment = false; break; }
            stream.next();
          }
          return 'comment';
        }
        const ch = stream.peek();
        if (ch === '"' || ch === "'") {
          state.triple = !!stream.match(ch.repeat(3));
          if (!state.triple) stream.next();
          state.quote = ch;
          return 'string';
        }
        if (stream.match(/^@[\w.]+/)) return 'meta';
        if (stream.match(/^\d[\w.]*/)) return 'number';
        const word = stream.match(/^[\w$]+/) as RegExpMatchArray | null;
        if (word) {
          if (/^(true|false|null)$/.test(word[0])) return 'atom';
          if (KEYWORDS.has(word[0])) return 'keyword';
          return /^[A-Z]/.test(word[0]) ? 'type' : 'variable';
        }
        stream.next();
        return /[+*=!<>?:&|%~^/-]/.test(ch ?? '') ? 'operator' : null;
      },
    };
  });
}

// Экспорт для повторного использования в javadoc-режиме.
export type { JavaState };
export { KEYWORDS };
export type { CMConstructor };