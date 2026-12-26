import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

test('change diagram handles empty trees, renames, odd names and truncation', t => {
  const root = mkdtempSync(join(tmpdir(), 'braki-change-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const git = (...args) => execFileSync('git', args, { cwd: root })
  git('init', '-q')
  const draw = base => {
    const script = fileURLToPath(new URL('./change.mjs', import.meta.url))
    execFileSync(process.execPath, [script, base, 'HEAD', 'out'], { cwd: root })
    assert.match(readFileSync(join(root, 'out/changes.svg'), 'utf8'), /^<svg /)
    return readFileSync(join(root, 'out/changes.braki'), 'utf8')
  }
  const commit = () => git('-c', 'user.name=Braki', '-c', 'user.email=test@example.invalid', 'commit', '-qm', 'fixture')
  writeFileSync(join(root, 'old'), 'hello')
  git('add', 'old')
  commit()
  git('mv', 'old', 'new')
  for (let n = 0; n < 14; n++) {
    const path = join(root, 'area' + n + ']\n[unsafe')
    mkdirSync(path)
    writeFileSync(join(path, 'sample'), '')
  }
  git('add', '-A')
  commit()
  const source = draw('HEAD^')
  assert.match(source, /16 files/)
  assert.match(source, /Other areas/)
  assert.doesNotMatch(source, /\[unsafe/)
  assert.match(draw('HEAD'), /No file changes/)
})
