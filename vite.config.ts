import { defineConfig } from 'vite'
import monkey from 'vite-plugin-monkey'
import pkg from './package.json'
import { BUNDLE_NAME } from './scripts/config.mjs';

export default defineConfig({
  plugins: [
    monkey({
      entry: 'src/main.ts',
      userscript: {
        name: 'Advanced Code Editor',
        namespace: 'https://github.com/ErilovNikita',
        version: pkg.version,
        description: 'Продвинутый редактор кода в NSMP',
        author: 'ErilovNikita',
        match: ['*://*/sd/admin*'],
        'run-at': 'document-idle',
        grant: 'none',
        noframes: true,
        updateURL: "https://raw.githubusercontent.com/ErilovNikita/nsmp-advanced-code-editor/main/install.user.js",
        downloadURL: "https://raw.githubusercontent.com/ErilovNikita/nsmp-advanced-code-editor/main/install.user.js",
      },
      build: {
        fileName: BUNDLE_NAME,
      }
    })
  ]
})