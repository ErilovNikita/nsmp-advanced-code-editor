import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mount } from '../src/mount';
import { PREFIX } from '../src/constants';

// Model the DOM ownership contract used by GWT during navigation.
class Element {
  parentNode: Element | null = null;
  children: Element[] = [];
  attributes = new Map<string, string>();
  classes = new Set<string>();
  className = '';
  style = { setProperty() {} };
  classList = {
    add: (...names: string[]) => names.forEach(name => this.classes.add(name)),
    remove: (...names: string[]) => names.forEach(name => this.classes.delete(name)),
    toggle() {},
  };
  get isConnected(): boolean { return this === root || !!this.parentNode?.isConnected; }
  append(...nodes: Element[]) {
    nodes.forEach(node => { node.remove(); node.parentNode = this; this.children.push(node); });
  }
  removeChild(node: Element) {
    const index = this.children.indexOf(node);
    if (index < 0) throw new DOMException('Node is not a child', 'NotFoundError');
    this.children.splice(index, 1);
    node.parentNode = null;
  }
  remove() { this.parentNode?.removeChild(this); }
  closest() { return this.classes.has(PREFIX) ? this : null; }
  getAttribute(name: string) { return this.attributes.get(name) ?? null; }
  setAttribute(name: string, value: string) { this.attributes.set(name, value); }
  removeAttribute(name: string) { this.attributes.delete(name); }
  getBoundingClientRect() { return { height: 360, width: 800 }; }
  listeners = new Map<string, EventListener>();
  addEventListener(name: string, listener: EventListener) { this.listeners.set(name, listener); }
  removeEventListener(name: string, listener: EventListener) {
    if (this.listeners.get(name) === listener) this.listeners.delete(name);
  }
  getContext() { return null; }
}
const root = new Element();
Object.assign(globalThis, {
  document: { createElement: () => new Element() },
  window: { addEventListener() {}, removeEventListener() {} },
  requestAnimationFrame: () => 1,
  cancelAnimationFrame() {},
});

test('GWT can remove and reuse the original editor after mounting', () => {
  const parent = new Element();
  const wrapper = new Element();
  const originalChild = new Element();
  root.append(parent);
  parent.append(wrapper);
  wrapper.append(originalChild);
  wrapper.setAttribute('style', 'height: 360px');
  const options = new Map<string, unknown>([['theme', 'original'], ['lineNumbers', false], ['dragDrop', true]]);
  const cm = {
    getWrapperElement: () => wrapper,
    getOption: (name: string) => options.get(name),
    setOption: (name: string, value: unknown) => options.set(name, value),
    getCursor: () => ({ line: 0, ch: 0 }), lineCount: () => 0,
    firstLine: () => 0, lastLine: () => -1,
    on() {}, off() {}, addKeyMap() {}, removeKeyMap() {}, refresh() {}, clearGutter() {},
    operation: (action: () => void) => action(),
  } as unknown as Parameters<typeof mount>[0];
  const records = new Map();
  mount(cm, records);
  assert.equal(options.get('dragDrop'), false);
  for (const readOnly of [true, false, 'nocursor', false]) {
    options.set('readOnly', readOnly);
    for (const name of ['dragstart', 'dragenter', 'dragover', 'drop']) {
      let prevented = false;
      let stopped = false;
      const dataTransfer = { dropEffect: 'move' };
      wrapper.listeners.get(name)!({
        preventDefault() { prevented = true; },
        stopImmediatePropagation() { stopped = true; },
        dataTransfer,
      } as unknown as Event);
      assert.equal(prevented, true, name);
      assert.equal(stopped, true, name);
      assert.equal(dataTransfer.dropEffect, 'none', name);
    }
  }
  assert.equal(wrapper.parentNode, parent);
  assert.deepEqual(parent.children, [wrapper]);
  assert.doesNotThrow(() => parent.removeChild(wrapper));
  records.get(cm).cleanup();
  for (const name of ['dragstart', 'dragenter', 'dragover', 'drop']) {
    assert.equal(wrapper.listeners.has(name), false);
  }
  records.delete(cm);
  assert.deepEqual(wrapper.children, [originalChild]);
  assert.equal(wrapper.getAttribute('style'), 'height: 360px');
  assert.equal(options.get('theme'), 'original');
  assert.equal(options.get('dragDrop'), true);
  parent.append(wrapper);
  mount(cm, records);
  records.get(cm).cleanup();
  assert.deepEqual(parent.children, [wrapper]);
  assert.deepEqual(wrapper.children, [originalChild]);

  // Configuration dialogs keep their XML mode and native tag-folding gutter,
  // while receiving the same status bar and search UI as script editors.
  for (const mode of ['application/xml', 'text/xml', 'xml', { name: 'xml' }]) {
    records.delete(cm);
    options.set('mode', mode);
    const gutters = ['CodeMirror-linenumbers', 'CodeMirror-foldgutter'];
    options.set('gutters', gutters);
    mount(cm, records);
    assert.equal(records.get(cm).shell, wrapper);
    assert.equal(options.get('mode'), mode);
    assert.equal(options.get('gutters'), gutters);
    assert.equal(wrapper.children.some(child => child.className === PREFIX + '-status'), true);
    assert.equal(wrapper.children.some(child => child.className === PREFIX + '-search'), true);
    let prevented = false;
    wrapper.listeners.get('keydown')!({
      code: 'Slash', key: '/', ctrlKey: true,
      preventDefault() { prevented = true; }, stopPropagation() {},
    } as unknown as Event);
    assert.equal(prevented, false);
    records.get(cm).cleanup();
    assert.deepEqual(wrapper.children, [originalChild]);
  }

  // Audit comparisons must retain XML highlighting and the host's diff gutters.
  records.delete(cm);
  Object.assign(window, { location: { hash: '#adminLogRecord:adminLogRecord$104902' } });
  options.set('mode', 'application/xml');
  options.set('gutters', ['CodeMirror-linenumbers', 'diff-gutter']);
  mount(cm, records);
  assert.equal(wrapper.classes.has(PREFIX + '-comparison'), true);
  assert.equal(options.get('mode'), 'application/xml');
  assert.deepEqual(options.get('gutters'), ['CodeMirror-linenumbers', 'diff-gutter']);
  assert.equal(wrapper.children.some(child => child.className === PREFIX + '-minimap'), false);
  assert.equal(wrapper.children.some(child => child.className === PREFIX + '-status'), false);
  records.get(cm).cleanup();
  assert.equal(wrapper.classes.has(PREFIX + '-comparison'), false);
  assert.deepEqual(wrapper.children, [originalChild]);
  Object.assign(window, { location: { hash: '' } });
});
