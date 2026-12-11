import type { Editor } from 'codemirror';
import { node } from '../dom';
import { PREFIX } from '../constants';
import type { FeatureController } from '../types';

export function createMinimap(cm: Editor, shell: HTMLElement): FeatureController & { refresh(): void } {
  const map = node('div', PREFIX + '-minimap');
  map.tabIndex = 0;
  map.setAttribute('role', 'slider');
  map.setAttribute('aria-label', 'Миникарта кода');
  map.setAttribute('aria-valuemin', '1');

  const canvas = node('canvas');
  const viewport = node('div', PREFIX + '-viewport');
  map.append(canvas, viewport);
  shell.append(map);

  const context = canvas.getContext('2d');
  let frame = 0;
  let dirty = true;
  let scale = 3;
  const offset = 0;

  function draw(): void {
    frame = 0;
    const footer = shell.querySelector('.' + PREFIX + '-status');
    shell.style.setProperty(
      '--ide-footer-height',
      (footer ? footer.getBoundingClientRect().height : 22) + 'px',
    );

    const height = map.clientHeight;
    const width = map.clientWidth;
    if (!height || !width || !context) return;

    const count = cm.lineCount();
    const scroll = cm.getScrollInfo();
    const first = cm.lineAtHeight(scroll.top, 'local');
    const last = cm.lineAtHeight(scroll.top + scroll.clientHeight, 'local');

    scale = Math.min(3, height / Math.max(count, 1));

    const ratio = window.devicePixelRatio || 1;
    if (dirty || canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      context.font = '3px monospace';
      context.textBaseline = 'top';

      const step = Math.max(1, Math.ceil(count / Math.max(height * 2, 1)));
      for (let line = 0; line < count; line += step) {
        const text = cm.getLine(line).replace(/\t/g, '    ').slice(0, 72);
        context.fillStyle = /^\s*\/\//.test(text)
          ? '#7b9870'
          : /\b(class|import|public|return|if|for|new)\b/.test(text)
            ? '#9871ac'
            : '#7e94a9';
        context.fillText(text, 5, line * scale, width - 10);
      }
      dirty = false;
    }

    const top = Math.min(height - 4, first * scale);
    viewport.style.top = top + 'px';
    viewport.style.height =
      Math.min(height - top, Math.max(4, (last - first + 1) * scale)) + 'px';

    map.setAttribute('aria-valuemax', String(count));
    map.setAttribute('aria-valuenow', String(first + 1));
  }

  function schedule(): void {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function change(): void {
    dirty = true;
    schedule();
  }

  function jump(event: PointerEvent): void {
    const line = Math.max(
      0,
      Math.min(
        cm.lineCount() - 1,
        Math.floor((event.clientY - map.getBoundingClientRect().top + offset) / scale),
      ),
    );
    cm.scrollTo(null, Math.max(0, cm.heightAtLine(line, 'local') - cm.getScrollInfo().clientHeight / 2));
  }

  map.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    event.preventDefault();
    map.focus({ preventScroll: true });
    map.setPointerCapture(event.pointerId);
    jump(event);
  });
  map.addEventListener('selectstart', event => event.preventDefault());
  map.addEventListener('dragstart', event => event.preventDefault());
  map.addEventListener('pointermove', event => {
    if (map.hasPointerCapture(event.pointerId)) jump(event);
  });
  map.addEventListener('keydown', event => {
    if (!['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const scroll = cm.getScrollInfo();
    const delta = event.key.startsWith('Page') ? scroll.clientHeight : cm.defaultTextHeight();
    cm.scrollTo(
      null,
      event.key === 'Home' ? 0 : event.key === 'End' ? scroll.height : scroll.top + (/Up$/.test(event.key) ? -delta : delta),
    );
  });

  cm.on('change', change);
  cm.on('scroll', schedule);
  cm.on('refresh', schedule);
  schedule();

  return {
    refresh: change,
    destroy(): void {
      cancelAnimationFrame(frame);
      cm.off('change', change);
      cm.off('scroll', schedule);
      cm.off('refresh', schedule);
      map.remove();
    },
  };
}