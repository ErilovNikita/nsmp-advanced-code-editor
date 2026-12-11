import type { Editor, Position } from 'codemirror';

export function toggleLineComments(cm: Editor, xml = false): void {
  if (cm.getOption('readOnly')) return;

  const lines = new Set<number>();
  cm.listSelections().forEach(range => {
    const from: Position =
      range.anchor.line < range.head.line ||
      (range.anchor.line === range.head.line && range.anchor.ch <= range.head.ch)
        ? range.anchor
        : range.head;
    const to: Position = from === range.anchor ? range.head : range.anchor;
    const last = to.line > from.line && to.ch === 0 ? to.line - 1 : to.line;
    for (let line = from.line; line <= last; line++) lines.add(line);
  });

  const selectedLines = Array.from(lines).sort((a, b) => a - b);
  const targets = Array.from(lines)
    .sort((a, b) => a - b)
    .filter(line => /\S/.test(cm.getLine(line)));
  if (!targets.length) return;

  if (xml && !targets.every(line => cm.getLineTokens(line, true)
    .filter(token => token.string.trim())
    .every(token => /(?:^|\s)nsd-groovy(?:\s|$)/.test(token.type || '')))) {
    toggleXmlComments(cm, selectedLines);
    return;
  }

  const uncomment = targets.every(line => /^\s*\/\//.test(cm.getLine(line)));

  cm.operation(() => {
    targets.forEach(line => {
      const text = cm.getLine(line);
      const indent = (text.match(/^\s*/) as RegExpMatchArray)[0].length;
      if (uncomment) {
        const length = text.slice(indent, indent + 3) === '// ' ? 3 : 2;
        cm.replaceRange('', { line, ch: indent }, { line, ch: indent + length }, '+comment');
      } else {
        cm.replaceRange('// ', { line, ch: indent }, undefined, '+comment');
      }
    });
  });
}
// One XML comment per contiguous selection also supports multiline opening
// tags. Never introduce nested comments or the forbidden XML sequence "--".
function toggleXmlComments(cm: Editor, lines: number[]): void {
  const groups: number[][] = [];
  lines.forEach(line => {
    const group = groups[groups.length - 1];
    if (group && line === group[group.length - 1] + 1) group.push(line);
    else groups.push([line]);
  });
  const edits = groups.map(group => {
    const nonempty = group.filter(line => /\S/.test(cm.getLine(line)));
    if (!nonempty.length) return null;
    const first = nonempty[0], last = nonempty[nonempty.length - 1];
    const from = { line: first, ch: cm.getLine(first).search(/\S/) };
    const to = { line: last, ch: cm.getLine(last).trimEnd().length };
    const text = cm.getRange(from, to);
    if (text.startsWith('<!--') && text.endsWith('-->')) {
      const inner = text.slice(4, -3);
      if (inner.includes('<!--') || inner.includes('-->')) return null;
      return { from, to, text: inner.replace(/^ /, '').replace(/ $/, '') };
    }
    if (text.includes('--') || group.some(line => cm.getLineTokens(line, true)
      .some(token => /(?:^|\s)comment(?:\s|$)/.test(token.type || '')))) return null;
    return { from, to, text: '<!-- ' + text + ' -->' };
  });
  if (edits.some(edit => !edit)) return;
  cm.operation(() => {
    edits.reverse().forEach(edit => {
      if (edit) cm.replaceRange(edit.text, edit.from, edit.to, '+comment');
    });
  });
}
