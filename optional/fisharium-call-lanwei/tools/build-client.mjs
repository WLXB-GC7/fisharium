import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
writeFileSync(join(root, 'client.js'), readFileSync(join(root, 'client.template.js'), 'utf8'), 'utf8')
console.log('copied client.template.js -> client.js')
