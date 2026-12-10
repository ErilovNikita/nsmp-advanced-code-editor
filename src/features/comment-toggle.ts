import type { Editor, Position } from 'codemirror';

export function toggleLineComments(cm: Editor): void {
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

  const targets = Array.from(lines)
    .sort((a, b) => a - b)
    .filter(line => /\S/.test(cm.getLine(line)));
  if (!targets.length) return;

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