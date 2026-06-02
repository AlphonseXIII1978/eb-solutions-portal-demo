import fs from 'fs'
import vm from 'vm'

const src = fs.readFileSync('src/lib/i18n/translations.ts', 'utf8')
const m = src.match(/const en = (\{[\s\S]*?\n\}) as const/)
if (!m) throw new Error('en block not found')
const en = vm.runInNewContext('(' + m[1] + ')', {})

const JA = JSON.parse(fs.readFileSync('scripts/ja-overrides.json', 'utf8'))

function flatten(obj, prefix = '') {
  const out = {}
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k
    if (v && typeof v === 'object' && !Array.isArray(v)) Object.assign(out, flatten(v, path))
    else out[path] = v
  }
  return out
}

function unflatten(flat) {
  const root = {}
  for (const [path, value] of Object.entries(flat)) {
    const keys = path.split('.')
    let cur = root
    for (let i = 0; i < keys.length - 1; i++) {
      cur[keys[i]] = cur[keys[i]] ?? {}
      cur = cur[keys[i]]
    }
    cur[keys[keys.length - 1]] = value
  }
  return root
}

function serializeValue(v, indent = 0) {
  const sp = '  '.repeat(indent)
  if (typeof v === 'string') return JSON.stringify(v)
  const lines = ['{']
  for (const [k, val] of Object.entries(v)) {
    const key = /^[a-zA-Z_$][\w$]*$/.test(k) && !k.includes(' ') ? k : JSON.stringify(k)
    lines.push(`${sp}  ${key}: ${serializeValue(val, indent + 1)},`)
  }
  lines.push(`${sp}}`)
  return lines.join('\n')
}

const flatEn = flatten(en)
const flatJa = {}
for (const [path, val] of Object.entries(flatEn)) {
  flatJa[path] = JA[path] ?? val
}
const ja = unflatten(flatJa)

const header =
  '/** Japanese UI strings — see scripts/ja-overrides.json for explicit translations */\nexport const ja = '
fs.writeFileSync('src/lib/i18n/translationsJa.ts', header + serializeValue(ja, 0) + '\n')

const missing = Object.keys(flatEn).filter((k) => !JA[k])
console.log(`Generated ja: ${Object.keys(flatEn).length} keys, ${Object.keys(JA).length} JA overrides, ${missing.length} English fallbacks`)
