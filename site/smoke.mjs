import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'

const url = process.argv[2] || 'https://bloodgraph.dev/'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
})
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 950 },
    reducedMotion: 'reduce',
  })
  page.setDefaultTimeout(12000)
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  const response = await page.goto(url)
  assert.equal(response.status(), 200)
  assert.equal(await page.locator('#network .node').count(), 8)
  assert.equal(await page.locator('#network .node.active').count(), 3)
  if (
    process.argv.includes('--capture') &&
    new URL(url).hostname === '127.0.0.1'
  ) {
    await page.setViewportSize({ width: 1200, height: 630 })
    const style = await page.addStyleTag({
      content:
        'body{padding:0 42px}header,footer,.detail,.rail{display:none}.hero{margin:43px 0 34px}.hero p{font-size:17px}.bar{min-height:56px;padding:10px 18px}.controls{visibility:hidden!important}.panel{margin:0}',
    })
    await page.screenshot({ path: 'site/public/cover.png' })
    await style.evaluate((s) => s.remove())
    await page.setViewportSize({ width: 1440, height: 950 })
  }
  await page.click('#play')
  await page.click('#play')
  assert.match(await page.innerText('#play'), /Play/)
  await page.locator('#network [data-node="2"]').press('Enter')
  assert.equal(await page.innerText('#who'), 'Claude Code')
  for (const width of [1440, 1100, 880, 390, 320]) {
    await page.setViewportSize({ width, height: 840 })
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    )
    const group = width > 1008 ? '#network' : '#compact'
    assert.equal(await page.locator(group + ' .node:visible').count(), 8)
  }
  await page.setViewportSize({ width: 390, height: 840 })
  await page.click('#compact [data-node="3"]')
  assert.equal(await page.innerText('#who'), 'OpenCode')
  await page.click('#play')
  await page.waitForSelector('#accept:visible')
  await page.click('#changes')
  assert.equal(await page.isVisible('#diff'), true)
  await page.click('#accept')
  assert.match(await page.innerText('#detail'), /Approved/)
  await page.click('#restart')
  assert.equal(await page.isVisible('#diff'), false)
  await page.click('#rail [data-stage="4"]')
  await page.click('#reject')
  assert.match(await page.innerText('#detail'), /Declined/)
  await page.setViewportSize({ width: 1360, height: 860 })
  await page.click('#studio')
  await page.waitForSelector('#name:has-text("Workspace check")')
  assert.equal(new URL(page.url()).pathname, '/studio/')
  assert.equal(await page.getAttribute('html', 'data-style'), 'neoblood')
  assert.match(await page.innerText('#name'), /Workspace check/)
  const toolbar = (name) => page.click('[data-header="' + name + '"]')
  await toolbar('code')
  const source = page.locator('#source')
  const initial = await source.inputValue()
  assert.match(initial, /echo Ready/)
  await source.fill('diagram[Test]\nbad = run("broken", "unterminated')
  await toolbar('run')
  await page.waitForSelector('dialog[open] [data-action=code]')
  assert.equal(await page.locator('dialog [data-action=connect]').count(), 0)
  await page.keyboard.press('Escape')
  const changed = initial.replace('echo Ready', 'echo From-Studio')
  await source.fill(changed)
  await toolbar('canvas')
  await toolbar('run')
  await page.waitForSelector('dialog[open] [data-action=connect]')
  assert.match(await page.innerText('dialog[open]'), /echo From-Studio/)
  await page.keyboard.press('Escape')
  await page.reload()
  await page.waitForSelector('#name:has-text("Workspace check")')
  await toolbar('code')
  assert.equal(await source.inputValue(), changed)
  await source.fill('a = opencode("Check")(model edit)\nb = opencode("Patch")(can edit, model localdev/build)\n{a} > {b}\n')
  await page.waitForTimeout(550)
  await toolbar('run')
  const review = page.locator('dialog[open]')
  assert.match(await review.innerText(), /OpenCode · edit · Read only/)
  assert.match(await review.innerText(), /OpenCode · localdev\/build · Can edit files/)
  assert.doesNotMatch(await review.innerText(), /needs full Braki review/)
  await page.keyboard.press('Escape')
  await source.fill(changed)
  await page.waitForTimeout(550)
  await page.goto(new URL('/#studio', url).href)
  await page.waitForSelector('#name:has-text("Workspace check")')
  await page.goto(url)
  await page.click('a.name')
  await page.waitForSelector('#name:has-text("Fix terminal zoom")')
  await toolbar('run')
  await page.waitForSelector('dialog[open] [data-action=connect]')
  assert.match(await page.innerText('dialog[open]'), /OpenCode · Read only/)
  assert.equal(await page.locator('.plan .step').count(), 8)
  assert.match(await page.innerText('dialog[open]'), /needs full Braki review/)
  await page.setViewportSize({ width: 390, height: 820 })
  assert.ok(
    await page
      .locator('dialog[open]')
      .evaluate((d) => d.scrollWidth <= d.clientWidth + 1),
  )
  assert.deepEqual(errors, [])
  console.log(
    'Passed replay, desktop and mobile layouts, Studio links, source edits, validation, persistence and plan inspection for',
    url,
  )
} finally {
  await browser.close()
}
