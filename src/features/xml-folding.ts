import type { Editor, Position } from 'codemirror';

export interface FoldRange { from: Position; to: Position }

export function collectXmlFoldRanges(cm: Editor): Map<number, FoldRange> {
  const lines: string[] = [];
  const offsets: number[] = [];
  let length = 0;
  for (let line = cm.firstLine(); line <= cm.lastLine(); line++) {
    offsets.push(length);
    const text = cm.getLine(line);
    lines.push(text);
    length += text.length + 1;
  }
  const source = lines.join('\n');
  function position(offset: number): Position {
    let low = 0, high = offsets.length;
    while (low + 1 < high) {
      const middle = (low + high) >>> 1;
      if (offsets[middle] <= offset) low = middle;
      else high = middle;
    }
    return { line: low + cm.firstLine(), ch: offset - offsets[low] };
  }
  const ranges = new Map<number, FoldRange>();
  const stack: Array<{ name: string; end: number }> = [];
  function add(from: number, to: number): void {
    const range = { from: position(from), to: position(to) };
    const old = ranges.get(range.from.line);
    if (range.to.line > range.from.line && (!old || old.from.ch > range.from.ch)) ranges.set(range.from.line, range);
  }
  // Quoted '>' and fake tags inside comments/CDATA must never affect nesting.
  const markup = /<!--[\s\S]*?(?:-->|$)|<!\[CDATA\[[\s\S]*?(?:\]\]>|$)|<\?[\s\S]*?(?:\?>|$)|<!DOCTYPE(?:[^>"'\[]|"[^"]*"|'[^']*'|\[[\s\S]*?\])*?>|<\/?([\w:.-]+)(?:[^<>"']|"[^"]*"|'[^']*')*>/g;
  for (const match of source.matchAll(markup)) {
    const text = match[0], start = match.index!;
    if (text.startsWith('<![CDATA[')) {
      if (text.endsWith(']]>')) add(start + 9, start + text.length - 3);
    } else if (text.startsWith('<!--')) {
      if (text.endsWith('-->')) add(start + 4, start + text.length - 3);
    } else if (match[1]) {
      if (text.startsWith('</')) {
        const top = stack[stack.length - 1];
        if (top?.name === match[1]) { stack.pop(); add(top.end, start); }
        else stack.length = 0; // Do not collapse across malformed nesting.
      } else if (!/\/\s*>$/.test(text)) stack.push({ name: match[1], end: start + text.length });
    }
  }
  return ranges;
}
