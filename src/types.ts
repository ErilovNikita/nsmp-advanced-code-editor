import type { Editor } from 'codemirror';

/** Минимальный контракт CodeMirror-конструктора, который нам нужен. */
export interface CMConstructor {
  defineMode?(name: string, factory: (config?: unknown, spec?: unknown) => unknown): void;
  getMode?(config: unknown, spec: string): unknown;
  startState?(mode: unknown): unknown;
  copyState?(mode: unknown, state: unknown): unknown;
  modes?: Record<string, unknown>;
  mimeModes?: Record<string, string | { name: string }>;
}

/** Глобальный CodeMirror (может отсутствовать). */
export type CMGlobal = CMConstructor | undefined;

/** Снимок опций редактора для восстановления при cleanup. */
export type EditorOptions = Record<string, unknown>;

/** Публичный API, который кладётся в window[KEY]. */
export interface AdvancedCodeEditorApi {
  destroy(): void;
}

/** Запись о смонтированном редакторе. */
export interface MountRecord {
  shell: HTMLElement;
  cleanup(): void;
}

/** Контроллер фичи (search / minimap / folding). */
export interface FeatureController {
  destroy(): void;
}

/** Дополнительные методы CodeMirror, которых нет в @types. */
export interface ExtendedEditor extends Editor {
  constructor: CMConstructor & Editor['constructor'];
}