import type { Editor } from 'codemirror';
import { PREFIX } from './constants';
import { node } from './dom';
import { ensureMode } from './modes/fallback-java';
import { ensureJavaDocMode } from './modes/javadoc';
import { createSearch } from './features/search';
import { createMinimap } from './features/minimap';
import { createFolding } from './features/folding';
import { toggleLineComments } from './features/comment-toggle';
import type { CMGlobal, EditorOptions, MountRecord } from './types';

export function mount(cm: Editor, records: Map<Editor, MountRecord>): void {
    if (records.has(cm) || !cm.getWrapperElement || !cm.on || !cm.off) return;

    const editor = cm.getWrapperElement();
    if (!editor || !editor.isConnected || editor.closest('.' + PREFIX)) return;

    const CM: CMGlobal =
        (window as unknown as { CodeMirror?: CMGlobal }).CodeMirror ||
        ((cm.constructor as unknown as CMGlobal) ?? undefined);

    ensureMode(CM);
    ensureJavaDocMode(CM);

    const options: EditorOptions = {};
    (['mode', 'theme', 'lineNumbers', 'lineWrapping'] as const).forEach(k => {
        options[k] = cm.getOption(k);
    });

    // GWT owns the wrapper's parent relationship and removes it on navigation.
    // Enhance the wrapper in place so parent.removeChild(editor) remains valid.
    const shell = editor;
    const originalStyle = editor.getAttribute('style');
    shell.classList.add(PREFIX);
    shell.style.setProperty('--ide-height', Math.max(320, editor.getBoundingClientRect().height) + 'px');

    const status = node('div', PREFIX + '-status');
    const position = node('span');
    const info = node('span');
    const credit = node('a', PREFIX + '-credit', 'Made with ❤️ by @ErilovNikita');
    credit.href = 'https://github.com/ErilovNikita';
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

    shell.append(status);

    cm.setOption('lineNumbers', true);
    cm.setOption('theme', 'default');

    const search = createSearch(cm, shell);

    const keymap = {
        'Cmd-/': () => toggleLineComments(cm),
        'Ctrl-/': () => toggleLineComments(cm),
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
        toggleLineComments(cm);
    };
    shell.addEventListener('keydown', onKey, true);

    const minimap = createMinimap(cm, shell);
    setLanguage();
    const folding = createFolding(cm);

    cm.on('cursorActivity', update);
    cm.on('change', update);

    function resizeLayout(): void {
        shell.classList.toggle(PREFIX + '-narrow', shell.getBoundingClientRect().width < 600);
        cm.refresh();
        minimap.refresh();
    }

    const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(resizeLayout) : null;
    if (!resize) window.addEventListener('resize', resizeLayout);
    resizeLayout();
    if (resize) {
        resize.observe(shell);
        resize.observe(status);
    }

    records.set(cm, {
        shell,
        cleanup(): void {
            if (resize) resize.disconnect();
            else window.removeEventListener('resize', resizeLayout);

            folding.destroy();
            minimap.destroy();
            search.destroy();
            cm.removeKeyMap(keymap);
            shell.removeEventListener('keydown', onKey, true);

            cm.off('cursorActivity', update);
            cm.off('change', update);

            status.remove();
            shell.classList.remove(PREFIX, PREFIX + '-narrow');
            if (originalStyle === null) editor.removeAttribute('style');
            else editor.setAttribute('style', originalStyle);

            (Object.keys(options) as Array<keyof CodeMirror.EditorConfiguration>).forEach(k => {
                cm.setOption(k, options[k] as never);
            });
            if (editor.isConnected) cm.refresh();
        },
    });

    cm.refresh();
}