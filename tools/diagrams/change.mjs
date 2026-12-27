// File counts describe the diff. The maintained architecture explains behavior.
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }).trimEnd()
const [base, head, out] = process.argv.slice(2)
if (!base || !head || !out) throw Error('usage: change.mjs BASE HEAD OUTPUT_DIRECTORY')
const resolve = rev => git('rev-parse', '--verify', '--end-of-options', rev + '^{tree}')
const ids = [base, head].map(resolve)
const files = git('diff', '--name-only', '--no-renames', '-z', ...ids, '--').split('\0').filter(Boolean)
const counts = new Map()
for (const path of files) {
  // Treat filenames purely as data. Keep labels short and free of Braki syntax.
  const parts = path.split('/')
  const depth = parts.length > 2 ? 2 : parts.length - 1
  const label = depth ? parts.slice(0, depth).join('/').replace(/[^a-zA-Z0-9._/-]/g, '_').slice(0, 27) : 'Root files'
  counts.set(label, (counts.get(label) || 0) + 1)
}
const areas = [...counts].sort(([a, n], [b, m]) => m - n || a.localeCompare(b, 'en'))
if (areas.length > 10) {
  const rest = areas.splice(9)
  areas.push(['Other areas', rest.reduce((total, [, n]) => total + n, 0)])
}
const count = n => n === 1 ? '1 file' : n + ' files'
const lines = ['diagram[Change overview   /   ' + count(files.length) + '](down dark)']
if (areas.length) {
  lines.push('group[Changed paths    /    ' + git('rev-parse', '--verify', '--end-of-options', head + '^{commit}').slice(0, 10) + '](column gap 12 purple) {')
  for (let i = 0; i < areas.length; i += 2) {
    lines.push('  row(gap 16) {')
    for (const [label, n] of areas.slice(i, i + 2)) {
      lines.push('    [' + label + ' | ' + count(n) + '](round teal 296x65)')
    }
    lines.push('  }')
  }
  lines.push('}')
} else {
  lines.push('[No file changes](round teal)')
}
mkdirSync(out, {recursive: true})
const source = lines.join('\n') + '\n'
writeFileSync(join(out, 'changes.braki'), source)
execFileSync(process.env.BRAKI_BIN || 'braki', ['-', '--safe', '-o', join(out, 'changes.svg')], {input: source, timeout: 15000})
