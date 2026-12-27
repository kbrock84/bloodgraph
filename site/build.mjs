// Build the same Braki compiler and Blood UI tested by web/. Publish only the browser bundle.
import { execFileSync } from 'node:child_process'
import { unlinkSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('../web/', import.meta.url)))
execFileSync(
  'npm',
  [
    'run',
    'build',
    '--',
    '--base',
    '/studio/',
    '--outDir',
    '../site/public/studio',
    '--emptyOutDir',
  ],
  { stdio: 'inherit' },
)
unlinkSync('../site/public/studio/CNAME')
