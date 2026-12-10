// scripts/config.mjs
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const pkg = JSON.parse(readFileSync(resolve(here, '../package.json'), 'utf8'))

export const BUNDLE_NAME = `AdvancedCodeEditor.build.v${pkg.version}.user.js`
export const BUNDLE_PATH = `dist/${BUNDLE_NAME}`

export const SIGNED_NAME = BUNDLE_NAME.replace(/\.js$/, '.signed.user.js')
export const SIGNED_PATH = `dist/${SIGNED_NAME}`