import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { chromium } from 'playwright'

// Only approve the local fixture checked into this repository.
const origin = 'http://127.0.0.1:18472'
const fixture = readFileSync('web/src/diagram/workspace-check.braki', 'utf8')
const root = mkdtempSync(join(tmpdir(), 'bg-studio-'))
const tm = (...args) =>
  execFileSync('tmux', ['-S', join(root, 'tmux'), '-f', '/dev/null', ...args], {
    cwd: root,
    encoding: 'utf8',
    timeout: 5000,
    env: {
      ...process.env,
      HOME: root,
      BRAKI_EDITOR_ORIGIN: origin,
      NEOBLOOD_GRAPHICS: '0',
      NEOBLOOD_MOTION: '0',
      NEOBLOOD_SYSTEM_TOOLS: '1',
    },
  })
async function expectTerminal(expression) {
  let screen
  for (let i = 0; i < 120; i++) {
    screen = tm('capture-pane', '-p', '-J')
    if (expression.test(screen)) return screen
    await sleep(110)
  }
  throw Error(
    'Expected ' +
      expression +
      ' in terminal. ' +
      screen.replace(/[a-f0-9]{64}/g, '[private]').slice(-2700),
  )
}
const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
})
try {
  tm(
    'new-session',
    '-d',
    '-x',
    '148',
    '-y',
    '43',
    'bloodgraph edit --neoblood --no-open || sleep 10',
  )
  const pattern =
    /http:\/\/127\.0\.0\.1:18472\/studio\/#connect=\d+\.[a-f0-9]{64}/
  const link = (await expectTerminal(pattern)).match(pattern)[0]
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 180))
  })
  page.setDefaultTimeout(6500)
  const click = (selector) => page.locator(selector).first().click()
  const take = async (name) => {
    if (process.env.SHOTS)
      await page.screenshot({ path: join(process.env.SHOTS, name + '.png') })
  }
  const action = (name) => click('dialog[open] [data-action="' + name + '"]')
  await page.goto(origin + '/studio/')
  await page.waitForSelector('#name:has-text("Workspace check")')
  await take('Studio-Canvas')
  await click('[data-header=code]')
  const source = page.locator('#source')
  assert.equal(await source.inputValue(), fixture)
  const changed = fixture.replace('echo Ready', 'echo Studio-approved')
  await source.fill(changed)
  await page.waitForTimeout(550)
  await click('[data-header=canvas]')
  await click('[data-header=run]')
  await take('Studio-Plan')
  await action('connect')
  await page.fill('input[name=link]', link)
  await click('#pair button.primary')
  await action('saveRun')
  await page.waitForSelector('dialog[open] [data-action=launch]')
  const file = join(root, '.braki', 'workspace-check.braki')
  assert.equal(readFileSync(file, 'utf8'), changed)
  await take('Studio-Review')
  await action('launch')
  await page.waitForTimeout(420)
  const reply = await page.locator('dialog[open]').innerText()
  if (!reply.includes('Review in your terminal'))
    throw Error(reply.slice(0, 250))
  await expectTerminal(/Start project workflow/)
  for (const prompt of [
    /pwd/,
    /uname -s/,
    /uname -m/,
    /date -u/,
    /echo Studio-approved/,
  ]) {
    tm('send-keys', 'y', 'Enter')
    await expectTerminal(prompt)
  }
  tm('send-keys', 'y', 'Enter')
  await expectTerminal(/5\/5 done/)
  console.log(
    'PASS edited source > project > Neoblood > approved real 5-step fork/join',
  )
  tm('send-keys', 'e', ':q', 'Enter')
  await sleep(2700)
  await page.keyboard.press('Escape')
  await click('[data-header=run]')
  await action('launchTui')
  await expectTerminal(/REVIEW/)
  await expectTerminal(/Workspace check/)
  tm('send-keys', 'n')
  await expectTerminal(/q close/)
  tm('send-keys', 'q')
  await expectTerminal(/NORMAL/)
  console.log('PASS full Braki review > declined > back in Neoblood')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  try {
    tm('kill-server')
  } catch {}
  rmSync(root, { recursive: true, force: true })
}
