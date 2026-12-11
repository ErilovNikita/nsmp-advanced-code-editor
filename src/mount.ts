import type { Editor } from 'codemirror';
import { homepage, author } from '../package.json';
import { PREFIX } from './constants';
import { node } from './dom';
import { observeLayout } from './resize';
import { ensureMode } from './modes/fallback-java';
import { ensureJavaDocMode } from './modes/javadoc';
import { ensureGroovyMode } from './modes/groovy';
import { ensureXmlGroovyMode } from './modes/xml-groovy';
import { createSearch } from './features/search';
import { createMinimap } from './features/minimap';
import { createFolding } from './features/folding';
import { toggleLineComments } from './features/comment-toggle';
import type { CMGlobal, EditorOptions, MountRecord } from './types';

export function mount(cm: Editor, records: Map<Editor, MountRecord>): void {
    if (records.has(cm) || !cm.getWrapperElement || !cm.on || !cm.off) return;

    const editor = cm.getWrapperElement();
    if (!editor || !editor.isConnected || editor.closest('.' + PREFIX)) return;
    // Audit records contain paired XML viewers, rather than script editors.
    const comparison = /^#adminLogRecord:/.test(window.location?.hash ?? '') ||
        !!editor.closest('.CodeMirror-merge, .mergely-column');

    const CM: CMGlobal =
        (window as unknown as { CodeMirror?: CMGlobal }).CodeMirror ||
        ((cm.constructor as unknown as CMGlobal) ?? undefined);

    ensureMode(CM);
    ensureJavaDocMode(CM);
    ensureGroovyMode(CM);
    ensureXmlGroovyMode(CM);

    const options: EditorOptions = {};
    (['mode', 'theme', 'lineNumbers', 'lineWrapping', 'dragDrop'] as const).forEach(k => {
        options[k] = cm.getOption(k);
    });
    const mode = options.mode;
    const modeName = typeof mode === 'string' ? mode : (mode as { name?: string } | null)?.name;
    const xml = modeName === 'xml' || /(?:^|\/)xml$|\+xml$/.test(modeName ?? '');

    // GWT owns the wrapper's parent relationship and removes it on navigation.
    // Enhance the wrapper in place so parent.removeChild(editor) remains valid.
    const shell = editor;
    const originalStyle = editor.getAttribute('style');
    shell.classList.add(PREFIX);
    if (comparison) shell.classList.add(PREFIX + '-comparison');
    shell.style.setProperty('--ide-height', Math.max(320, editor.getBoundingClientRect().height) + 'px');

    const status = node('div', PREFIX + '-status');
    const position = node('span');
    const info = node('span');
    const credit = node('a', PREFIX + '-credit', `Made with ❤️ by @${author}`);
    credit.href = homepage;
    credit.target = '_blank';
    credit.rel = 'noopener noreferrer';
    status.append(position, info, credit);

    function update(): void {
        const p = cm.getCursor();
        position.textContent = 'Стр ' + (p.line + 1) + ', стлб ' + (p.ch + 1) + '  ·  Строк: ' + cm.lineCount();
        info.textContent = cm.getOption('readOnly') ? 'Только чтение' : '';
        info.hidden = !cm.getOption('readOnly');
    }

    function setLanguage(): void {
        const mime = 'text/x-java';
        const spec = CM?.mimeModes?.[mime];
        const name = typeof spec === 'string' ? spec : spec && (spec as { name: string }).name;

        if (CM?.modes && name && CM.modes[name]) cm.setOption('mode', mime);
        else if (CM?.modes && CM.modes['nsd-java']) cm.setOption('mode', 'nsd-java');

        if (CM?.modes && CM.modes['nsd-java-doc']) {
            const currentMode = cm.getOption('mode');
            const baseMode = typeof currentMode === 'string' ? currentMode : undefined;
            cm.setOption('mode', { name: 'nsd-java-doc', ...(baseMode ? { base: baseMode } : {}) });
        }
        update();
    }

    if (!comparison) shell.append(status);

    cm.setOption('lineNumbers', true);
    cm.setOption('theme', 'default');
    // The host may reject edits without setting CodeMirror's readOnly option.
    // Disable text dragging at its source, before mousedown starts a move.
    cm.setOption('dragDrop', false);

    const search = createSearch(cm, shell);

    const keymap = {
        'Cmd-/': () => toggleLineComments(cm, xml),
        'Ctrl-/': () => toggleLineComments(cm, xml),
        'Cmd-F': () => search.open(),
        'Ctrl-F': () => search.open(),
    };
    cm.addKeyMap(keymap);

    const onKey = (event: KeyboardEvent): void => {
        if (
            (event.metaKey || event.ctrlKey) &&
            !event.altKey &&
            !event.shiftKey &&
            !event.isComposing &&
            (event.code === 'KeyF' || event.key.toLowerCase() === 'f')
        ) {
            event.preventDefault();
            event.stopPropagation();
            search.open();
            return;
        }
        if (event.code !== 'Slash' || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey || event.isComposing) return;
        event.preventDefault();
        event.stopPropagation();
        toggleLineComments(cm, xml);
    };
    shell.addEventListener('keydown', onKey, true);

    // Also suppress native browser dragging and incoming drops.
    const onDrag = (event: DragEvent): void => {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (event.dataTransfer) event.dataTransfer.dropEffect = 'none';
    };
    const dragEvents = ['dragstart', 'dragenter', 'dragover', 'drop'] as const;
    dragEvents.forEach(name => shell.addEventListener(name, onDrag, true));

    const minimap = comparison ? null : createMinimap(cm, shell);
    if (xml && !comparison && CM?.modes?.['nsd-xml-groovy']) cm.setOption('mode', 'nsd-xml-groovy');
    if (comparison || xml) update();
    else setLanguage();
    const folding = comparison ? null : createFolding(cm, xml);

    cm.on('cursorActivity', update);
    cm.on('change', update);

    function resizeLayout(): void {
        shell.classList.toggle(PREFIX + '-narrow', shell.getBoundingClientRect().width < 600);
        cm.refresh();
        minimap?.refresh();
    }

    const stopResize = observeLayout(shell, status, resizeLayout);

    records.set(cm, {
        shell,
        cleanup(): void {
            stopResize();

            folding?.destroy();
            minimap?.destroy();
            search.destroy();
            cm.removeKeyMap(keymap);
            shell.removeEventListener('keydown', onKey, true);
            dragEvents.forEach(name => shell.removeEventListener(name, onDrag, true));

            cm.off('cursorActivity', update);
            cm.off('change', update);

            status.remove();
            shell.classList.remove(PREFIX, PREFIX + '-narrow', PREFIX + '-comparison');
            if (originalStyle === null) editor.removeAttribute('style');
            else editor.setAttribute('style', originalStyle);

            (Object.keys(options) as Array<keyof CodeMirror.EditorConfiguration>).forEach(k => {
                cm.setOption(k, options[k] as never);
            });
            if (editor.isConnected) cm.refresh();
        },
    });

}
