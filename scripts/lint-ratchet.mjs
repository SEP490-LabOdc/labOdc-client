// Lint still fails on old code, so only an increase fails the check.
// Lower the limits when the counts go down.
import { ESLint } from 'eslint'

const MAX_ERRORS = 141
const MAX_WARNINGS = 4

// Throws, and so fails the check, if ESLint itself cannot run.
const results = await new ESLint().lintFiles(['.'])
const sum = (key) => results.reduce((total, file) => total + file[key], 0)
const errors = sum('errorCount')
const warnings = sum('warningCount')

console.log(`errors: ${errors} (limit ${MAX_ERRORS}), warnings: ${warnings} (limit ${MAX_WARNINGS})`)

if (errors > MAX_ERRORS || warnings > MAX_WARNINGS) {
  console.error('Lint count went up. Run "npm run lint" and fix the new problems.')
  process.exitCode = 1
}
