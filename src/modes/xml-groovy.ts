import type { CMGlobal } from '../types';

interface Mode {
  token(stream: CodeMirror.StringStream, state: unknown): string | null;
  blankLine?(state: unknown): void;
  indent?(state: unknown, text: string, line: string): number;
}
interface State { xml: unknown; groovy: unknown; cdata: boolean }

// Keep XML parsing (including attributes, comments and entities) in the host's
// XML mode. CDATA is Groovy by default in NSMP configuration documents.
export function ensureXmlGroovyMode(CM: CMGlobal): void {
  if (!CM?.defineMode || !CM.getMode || !CM.startState || !CM.copyState ||
      !CM.modes?.xml || CM.modes['nsd-xml-groovy']) return;
  CM.defineMode('nsd-xml-groovy', config => {
    const xml = CM.getMode!(config, 'application/xml') as Mode;
    const groovy = CM.getMode!(config, 'groovy') as Mode;
    return {
      startState(): State {
        return { xml: CM.startState!(xml), groovy: CM.startState!(groovy), cdata: false };
      },
      copyState(state: State): State {
        return { xml: CM.copyState!(xml, state.xml), groovy: CM.copyState!(groovy, state.groovy), cdata: state.cdata };
      },
      token(stream: CodeMirror.StringStream, state: State): string | null {
        if (state.cdata && stream.match(']]>', false)) {
          state.cdata = false;
          return xml.token(stream, state.xml);
        }
        if (state.cdata) {
          const end = stream.string.indexOf(']]>', stream.pos);
          const original = stream.string;
          if (end >= 0) stream.string = original.slice(0, end);
          try {
            const style = groovy.token(stream, state.groovy);
            return (style ? style + ' ' : '') + 'nsd-groovy';
          } finally { stream.string = original; }
        }
        const opening = stream.match('<![CDATA[', false);
        const original = stream.string;
        if (opening) stream.string = original.slice(0, stream.pos + 9);
        let style: string | null;
        try { style = xml.token(stream, state.xml); }
        finally { stream.string = original; }
        // A CDATA-looking sequence inside an XML comment or attribute is text.
        if (opening && style === 'atom') {
          state.cdata = true;
          state.groovy = CM.startState!(groovy);
        }
        return style;
      },
      blankLine(state: State): void {
        (state.cdata ? groovy : xml).blankLine?.(state.cdata ? state.groovy : state.xml);
      },
      indent(state: State, text: string, line: string): number {
        const inner = state.cdata ? groovy : xml;
        return inner.indent?.(state.cdata ? state.groovy : state.xml, text, line) ?? 0;
      },
      innerMode(state: State) {
        return state.cdata ? { mode: groovy, state: state.groovy } : { mode: xml, state: state.xml };
      },
      electricChars: '/>',
    };
  });
}
