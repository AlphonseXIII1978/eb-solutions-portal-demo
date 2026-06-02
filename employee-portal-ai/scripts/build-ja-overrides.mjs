import fs from 'fs'
import vm from 'vm'
import path from 'path'
import { fileURLToPath } from 'url'
import { JA_TRANSLATIONS } from './ja-translations-map.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')
const translationsPath = path.join(root, 'src/lib/i18n/translations.ts')
const outputPath = path.join(__dirname, 'ja-overrides.json')

const src = fs.readFileSync(translationsPath, 'utf8')
const m = src.match(/const en = (\{[\s\S]*?\n\}) as const/)
if (!m) throw new Error('en block not found in translations.ts')

const en = vm.runInNewContext('(' + m[1] + ')', {})

function flatten(obj, prefix = '') {
  const out = {}
  for (const [k, v] of Object.entries(obj)) {
    const pathKey = prefix ? `${prefix}.${k}` : k
    if (v && typeof v === 'object') Object.assign(out, flatten(v, pathKey))
    else out[pathKey] = v
  }
  return out
}

const flatEn = flatten(en)
const flatJa = {}

for (const key of Object.keys(flatEn)) {
  if (!JA_TRANSLATIONS[key]) {
    throw new Error(`Missing Japanese translation for key: ${key}`)
  }
  flatJa[key] = JA_TRANSLATIONS[key]
}

const extraKeys = Object.keys(JA_TRANSLATIONS).filter((k) => !(k in flatEn))
if (extraKeys.length) {
  throw new Error(`Stale JA keys not in en: ${extraKeys.join(', ')}`)
}

fs.writeFileSync(outputPath, JSON.stringify(flatJa, null, 2) + '\n')

console.log(`Wrote ${outputPath}`)
console.log(`Keys: ${Object.keys(flatJa).length}`)
