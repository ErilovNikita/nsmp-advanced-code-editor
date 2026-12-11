import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRequire } from 'node:module';
import { ensureGroovyMode } from '../src/modes/groovy.js';
import { ensureXmlGroovyMode } from '../src/modes/xml-groovy';
import { collectFoldRanges } from '../src/features/folding';

const require = createRequire(import.meta.url);
const CM = require('codemirror/addon/runmode/runmode.node.js');
require('codemirror/mode/xml/xml.js');
ensureGroovyMode(CM);
ensureXmlGroovyMode(CM);

function editor(source: string) {
  const lines = source.split('\n');
  const mode = CM.getMode({ indentUnit: 4 }, 'nsd-xml-groovy');
  const state = CM.startState(mode);
  const tokens = lines.map(line => {
    const stream = new CM.StringStream(line);
    const result: Array<{ start: number; string: string; type: string | null }> = [];
    while (!stream.eol()) {
      stream.start = stream.pos;
      const type = mode.token(stream, state);
      assert.ok(stream.pos > stream.start, 'tokenizer must advance');
      result.push({ start: stream.start, string: stream.current(), type });
    }
    return result;
  });
  return {
    cm: { firstLine: () => 0, lastLine: () => lines.length - 1, getLine: (n: number) => lines[n], getLineTokens: (n: number) => tokens[n] } as unknown as Parameters<typeof collectFoldRanges>[0],
    tokens, mode, state,
  };
}

test('XML switches to Groovy in CDATA and back on the same line', () => {
  const { tokens } = editor(`<script-object-searcher mime-type="application/x-groovy"><![CDATA[
String serial = item.properties.serialNumber?.toString()
def object = utils.findFirst('objectBase$OK', [removed: false])
if (!serial?.trim()) throw new IllegalArgumentException("Missing \${serial}")
]]></script-object-searcher><next attr="value"/>`);
  assert.ok(tokens[0].some(t => t.type === 'attribute'));
  assert.ok(tokens[2].some(t => t.string === 'def' && t.type?.includes('keyword')));
  assert.ok(tokens[2].some(t => t.type?.includes('atom')));
  assert.ok(tokens[3].some(t => t.string === 'throw' && t.type?.includes('keyword')));
  assert.ok(tokens[3].some(t => t.string === 'serial' && t.type?.includes('variable')));
  assert.ok(tokens[4].some(t => t.string === 'next' && t.type === 'tag'));
  assert.ok(tokens[4].every(t => !t.type?.includes('nsd-groovy')));
});

test('nested XML, CDATA and Groovy braces fold without fake tags or string braces', () => {
  const { cm } = editor(`<config>
<ns:script attr=">">
<![CDATA[
def text = "<fake> {"
if (true) {
  println text
}
]]>
</ns:script>
<empty/>
<!-- <fake>
</fake> -->
</config>`);
  const ranges = collectFoldRanges(cm, true);
  assert.deepEqual([...ranges.keys()].sort((a,b) => a-b), [0,1,2,4,10]);
  assert.deepEqual(ranges.get(1), { from: {line: 1, ch: 20}, to: {line: 8, ch: 0} });
  assert.deepEqual(ranges.get(4), { from: {line: 4, ch: 11}, to: {line: 6, ch: 0} });
});

test('CDATA-like text in XML comments and attributes stays XML', () => {
  const { tokens } = editor(`<root attr="<![CDATA[ not code">
<!-- <![CDATA[ def fake = true -->
<next/>
</root>`);
  assert.ok(tokens.flat().every(t => !t.type?.includes('nsd-groovy')));
});

test('Groovy multiline strings, slashy regex and comments do not leak into XML', () => {
  const { tokens, mode, state } = editor(`<root><![CDATA[
def text = """first
second \${42}"""
def regex = /a<b>/
/* unfinished comment
]]><next/>
</root>`);
  assert.ok(tokens[2].some(t => t.type?.includes('string')));
  assert.ok(tokens[3].some(t => t.type?.includes('string')));
  assert.ok(tokens[5].some(t => t.string === 'next' && t.type === 'tag'));
  assert.doesNotThrow(() => mode.copyState(state));
});
