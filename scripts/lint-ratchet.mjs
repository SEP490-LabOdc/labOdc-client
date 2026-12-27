// Lint still fails on old code, so only an increase fails the check.
// Lower the limits when the counts go down.
import { relative } from 'node:path'
import { ESLint } from 'eslint'

const MAX_ERRORS = 141
const MAX_WARNINGS = 4
// Low counts mean nothing if ESLint skipped the app, so require most of src to be linted.
const MIN_APP_FILES = 500

// Throws, and so fails the check, if ESLint itself cannot run.
const results = await new ESLint().lintFiles(['.'])
const sum = (key) => results.reduce((total, file) => total + file[key], 0)
const errors = sum('errorCount')
const warnings = sum('warningCount')
// Backslashes are normalised so that Windows paths match too.
const appFiles = results.filter((file) =>
  /^src\/.+\.tsx?$/.test(relative(process.cwd(), file.filePath).replaceAll('\\', '/')),
).length

console.log(`errors: ${errors} (limit ${MAX_ERRORS}), warnings: ${warnings} (limit ${MAX_WARNINGS})`)

if (errors > MAX_ERRORS || warnings > MAX_WARNINGS) {
  console.error('Lint count went up. Run "npm run lint" and fix the new problems.')
  process.exitCode = 1
}

if (appFiles < MIN_APP_FILES) {
  console.error(
    `ESLint linted only ${appFiles} src/**/*.ts(x) files (expected at least ${MIN_APP_FILES}). Check the ignores and "files" patterns in eslint.config.js.`,
  )
  process.exitCode = 1
}
