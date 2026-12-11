import assert from 'node:assert/strict';
import { test } from 'node:test';
import { toggleLineComments } from '../src/features/comment-toggle';

function editor(source: string, last = source.split('\n').length - 1, groovy = false) {
  let value = source;
  const lines = () => value.split('\n');
  const index = (p: {line: number; ch: number}) => lines().slice(0, p.line).reduce((n, s) => n+s.length+1, 0) + p.ch;
  const cm = {
    getOption: () => false,
    listSelections: () => [{ anchor: {line: 0, ch: 0}, head: {line: last, ch: lines()[last].length} }],
    getLine: (n: number) => lines()[n],
    getLineTokens: (n: number) => [{string: lines()[n], type: groovy ? 'nsd-groovy' : source.startsWith('<!--') ? 'comment' : 'tag'}],
    getRange: (from: any, to: any) => value.slice(index(from), index(to)),
    replaceRange: (text: string, from: any, to = from) => { value = value.slice(0,index(from)) + text + value.slice(index(to)); },
    operation: (fn: () => void) => fn(),
  } as unknown as Parameters<typeof toggleLineComments>[0];
  return { cm, value: () => value };
}

test('XML line comments preserve indentation and toggle back', () => {
  const e = editor('  <tag/>  ');
  toggleLineComments(e.cm, true);
  assert.equal(e.value(), '  <!-- <tag/> -->  ');
  toggleLineComments(e.cm, true);
  assert.equal(e.value(), '  <tag/>  ');
});

test('multiline XML tags and blank lines use a single block comment', () => {
  const source = '  <tag\n    attr="value">\n\n  </tag>';
  const e = editor(source);
  toggleLineComments(e.cm, true);
  assert.equal(e.value(), '  <!-- <tag\n    attr="value">\n\n  </tag> -->');
  toggleLineComments(e.cm, true);
  assert.equal(e.value(), source);
});

test('Groovy in XML uses line comments', () => {
  const e = editor('  def x = 1\n  return x', 1, true);
  toggleLineComments(e.cm, true);
  assert.equal(e.value(), '  // def x = 1\n  // return x');
  toggleLineComments(e.cm, true);
  assert.equal(e.value(), '  def x = 1\n  return x');
});

test('XML never nests comments or inserts forbidden double hyphens', () => {
  for (const source of ['<tag>\n<!-- existing -->\n</tag>', '<tag value="a--b"/>', '<!-- start\ninside\nend -->']) {
    const e = editor(source, source.startsWith('<!--') ? 1 : undefined);
    toggleLineComments(e.cm, true);
    assert.equal(e.value(), source);
  }
});
