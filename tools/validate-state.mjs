#!/usr/bin/env node
// Validate one or more JSON files against FishariumState v1.
// Usage: node tools/validate-state.mjs fixtures/example.state.json
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { validateFishariumState } from '../src/validator.js'

const registry = JSON.parse(readFileSync(new URL('../src/registry.json', import.meta.url), 'utf8'))
const known = registry.organs.map(o => o.id)
const knownSubs = registry.subsystems.map(s => s.id)
const files = process.argv.slice(2)
if (files.length === 0) {
  console.error('usage: node tools/validate-state.mjs <state.json> [...]')
  process.exit(64)
}
let failed = 0
for (const file of files) {
  try {
    const raw = JSON.parse(readFileSync(resolve(file), 'utf8'))
    const result = validateFishariumState(raw, known, knownSubs)
    if (result.ok) {
      console.log(`OK   ${file} — ${raw.organs.length} organ(s) from ${raw.source.label}`)
    } else {
      failed += 1
      console.error(`FAIL ${file}`)
      for (const error of result.errors) console.error('  - ' + error)
    }
  } catch (error) {
    failed += 1
    console.error(`FAIL ${file} — ${error.message}`)
  }
}
process.exit(failed === 0 ? 0 : 1)
