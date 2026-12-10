import { defineConfig } from 'vite';
import monkey from 'vite-plugin-monkey';

export default defineConfig({
  plugins: [
    monkey({
      entry: 'src/main.ts',
      userscript: {
        name: 'Advanced Code Editor',
        namespace: 'https://github.com/ErilovNikita',
        version: '1.0.0',
        description: 'Продвинутый редактор кода в NSMP',
        author: 'ErilovNikita',
        match: ['*://*/sd/admin*'],
        'run-at': 'document-idle',
        grant: 'none',
        noframes: true,
      },
      build: {
        fileName: 'advanced-code-editor.build.js',
      },
    }),
  ],
});