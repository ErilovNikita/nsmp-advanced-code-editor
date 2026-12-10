import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';

const banner = `// ==UserScript==
// @name         Script Editor
// @namespace    https://github.com/ErilovNikita
// @version      1.0.0
// @description  Редактор скриптов с подсветкой, поиском, миникартой и сворачиванием блоков.
// @author       ErilovNikita
// @match        *://*/sd/admin*
// @run-at       document-idle
// @grant        none
// @noframes
// ==/UserScript==
`;

export default defineConfig({
  build: {
    target: 'es2020',
    minify: false,
    sourcemap: false,
    lib: {
      entry: 'src/main.ts',
      name: 'AdvancedCodeEditorBundle',
      formats: ['iife'],
      fileName: () => 'AdvancedCodeEditor.build.js',
    },
    rollupOptions: {
      output: {
        banner,
        // Никаких экспортов наружу — только side-effect
        footer: '',
      },
    },
  },
});