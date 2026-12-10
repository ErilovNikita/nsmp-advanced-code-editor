import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve, dirname } from 'node:path'
import { BUNDLE_PATH, SIGNED_PATH } from './config.mjs';

const BUNDLE = resolve(BUNDLE_PATH);
const SIGNED = resolve(SIGNED_PATH);
const KEY = resolve('secrets', 'private.pem')

function fail(message: string): never {
    console.error(`❌ ${message}`)
    process.exit(1)
}

if (!existsSync(BUNDLE)) fail(`Не найден собранный бандл: ${BUNDLE}. Сначала выполните "npm run build".`)

const keyDir = dirname(KEY)
if (!existsSync(keyDir)) fail(`Папка с ключом не найдена: ${keyDir}\n` +
    `   Создайте её: mkdir -p ${keyDir}\n` +
    `   И положите туда private.pem (папка в .gitignore).`,
)

if (!existsSync(KEY)) fail(
    `Не найден приватный ключ: ${KEY}\n` +
    `   Положите его в ${keyDir}/private.pem.\n` +
    `   Папка ${keyDir}/ должна быть в .gitignore.`,
)

const keyStat = statSync(KEY)
if (!keyStat.isFile()) fail(`Ожидался файл, а не папка: ${KEY}`)
if (keyStat.size === 0) fail(`Файл ключа пустой: ${KEY}. Проверьте, что ключ скопирован полностью.`)

if (process.platform !== 'win32' && (keyStat.mode & 0o077) !== 0) {
    console.warn(
        `⚠️  Файл ключа доступен для чтения другим пользователям (${KEY}).\n` +
        `   Рекомендуется: chmod 600 ${KEY}`,
    )
}

const code = readFileSync(BUNDLE, 'utf8')

if (code.startsWith('/*SIGNATURE:')) {
    console.log('ℹ️  Бандл уже содержит подпись — пропускаем.')
    process.exit(0)
}

let signatureBuffer: Buffer
try {
    signatureBuffer = execFileSync(
        'openssl',
        ['dgst', '-sha256', '-sign', KEY, BUNDLE],
        { encoding: 'buffer' },
    )
} catch (error) {
    const stderr = (error as { stderr?: Buffer }).stderr?.toString().trim();
    fail(
        `openssl не смог подписать бандл.\n` +
        (stderr ? `   stderr: ${stderr}\n` : '') +
        `   Проверьте, что:\n` +
        `   - openssl установлен (openssl version);\n` +
        `   - ${KEY} — валидный PEM-ключ;\n` +
        `   - ключ не защищён паролем (иначе нужен -passin).`,
    )
}

const signatureBase64 = signatureBuffer.toString('base64')
writeFileSync(SIGNED, `/*SIGNATURE:${signatureBase64}*/\n\n` + code)
console.log(`✅ Бандл подписан: ${SIGNED}`)