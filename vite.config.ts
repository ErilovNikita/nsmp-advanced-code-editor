import { defineConfig } from 'vite'
import monkey from 'vite-plugin-monkey'
import { version, author, name } from './package.json'
import { BUNDLE_NAME } from './scripts/config.mjs';

export default defineConfig({
  plugins: [
    monkey({
      entry: 'src/main.ts',
      userscript: {
        name: 'Advanced Code Editor',
        namespace: `https://github.com/${author}`,
        version: version,
        description: 'Продвинутый редактор кода в NSMP',
        author: author,
        match: ['*://*/sd/admin*'],
        'run-at': 'document-idle',
        grant: 'none',
        noframes: true,
        updateURL: `https://raw.githubusercontent.com/${author}/${name}/main/install.user.js`,
        downloadURL: `https://raw.githubusercontent.com/${author}/${name}/main/install.user.js`,
      },
      build: {
        fileName: BUNDLE_NAME,
      }
    })
  ]
})