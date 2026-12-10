import type { CMGlobal } from '../types';

interface Frame {
  kind: 'string' | 'expression';
  delimiter?: string;
  depth?: number;
  inner?: unknown;
  memberPending?: boolean;
}

interface DocState {
  inner: unknown;
  doc: boolean;
  blockComment: boolean;
  memberPending: boolean;
  frames: Frame[];
}

export function ensureJavaDocMode(CM: CMGlobal): void {
  if (!CM || !CM.defineMode || !CM.getMode || (CM.modes && CM.modes['nsd-java-doc'])) return;

  CM.defineMode('nsd-java-doc', function (config, spec) {
    const s = spec as { base?: string } | undefined;
    const base = CM.getMode!(config, s?.base || 'nsd-java') as {
      startState(): unknown;
      copyState?(state: unknown): unknown;
      token(stream: CodeMirror.StringStream, state: unknown): string | null;
      indent?(state: unknown, text: string, line: string): number;
      blankLine?(state: unknown): void;
    };
    if (!base) return {};

    const mode = {
      startState(): DocState {
        return {
          inner: CM.startState!(base),
          doc: false,
          blockComment: false,
          memberPending: false,
          frames: [],
        };
      },
      copyState(state: DocState): DocState {
        return {
          inner: CM.copyState!(base, state.inner),
          doc: state.doc,
          blockComment: state.blockComment,
          memberPending: state.memberPending,
          frames: state.frames.map(frame =>
            Object.assign({}, frame, frame.inner ? { inner: CM.copyState!(base, frame.inner) } : {}),
          ),
        };
      },
      token(stream: CodeMirror.StringStream, state: DocState): string | null {
        const frame = state.frames[state.frames.length - 1];

        if (frame && frame.kind === 'string' && frame.delimiter) {
          const delimiter = frame.delimiter;
          if (stream.match(delimiter)) { state.frames.pop(); return 'string'; }
          if (delimiter[0] === '"' && stream.match('${')) {
            state.frames.push({ kind: 'expression', depth: 1, memberPending: false, inner: CM.startState!(base) });
            return 'meta';
          }
          while (!stream.eol()) {
            if (stream.match(delimiter, false) || (delimiter[0] === '"' && stream.match('${', false))) break;
            if (stream.next() === '\\') stream.next();
          }
          if (stream.eol() && delimiter.length === 1) state.frames.pop();
          return 'string';
        }

        const scope: DocState | Frame = frame && frame.kind === 'expression' ? frame : state;

        if (!state.blockComment) {
          const quote = stream.peek();
          if (quote === '"' || quote === "'") {
            if (scope) scope.memberPending = false;
            const triple = quote.repeat(3);
            const delimiter = stream.match(triple) ? triple : stream.next();
            state.frames.push({ kind: 'string', delimiter: delimiter as string });
            return 'string';
          }
          if (frame && frame.kind === 'expression') {
            if (stream.match('{')) { frame.memberPending = false; frame.depth = (frame.depth ?? 0) + 1; return 'bracket'; }
            if (stream.match('}')) {
              frame.memberPending = false;
              if (--frame.depth! === 0) { state.frames.pop(); return 'meta'; }
              return 'bracket';
            }
          }
        }

        const inner = frame && frame.kind === 'expression' ? frame.inner! : state.inner;
        const style = base.token(stream, inner);
        const text = stream.current();
        const comment = style && /(?:^|\s)comment(?:\s|$)/.test(style);

        if (!comment) {
          state.doc = false;
          state.blockComment = false;
          if (/^\s*$/.test(text)) return style;

          const member = scope.memberPending;
          if (scope) scope.memberPending = /^(?:\?|\*)?\.$/.test(text);
          if (
            member &&
            /^[\p{L}_$][\p{L}\p{N}_$]*$/u.test(text) &&
            !/(?:^|\s)(?:string|number|keyword)(?:\s|$)/.test(style || '')
          ) {
            return stream.match(/^\s*[(\{]/, false) ? 'ide-method' : 'ide-attribute';
          }
          return style;
        }

        if (text.indexOf('/*') === 0) state.blockComment = true;
        if (text.indexOf('*/') >= 0) state.blockComment = false;
        if (text.indexOf('/**') === 0) state.doc = true;
        const doc = state.doc;
        if (text.indexOf('*/') >= 0) state.doc = false;
        return doc ? style + ' ide-javadoc' : style;
      },
      innerMode(state: DocState) {
        return { mode: base, state: state.inner };
      },
      indent(state: DocState, text: string, line: string): number {
        return base.indent ? base.indent(state.inner, text, line) : 0;
      },
      blankLine(state: DocState): void {
        base.blankLine?.(state.inner);
      },
    };

    return mode;
  });
}