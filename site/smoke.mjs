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
  await page.click('#expand')
  assert.equal(new URL(page.url()).hash, '#studio')
  await page.reload()
  assert.equal(await page.isVisible('header'), false)
  await page.keyboard.press('Escape')
  assert.equal(await page.isVisible('header'), true)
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
  assert.deepEqual(errors, [])
  console.log(
    'Passed desktop, mobile, keyboard selection, Studio deep link, replay, diff, approval and decline for',
    url,
  )
} finally {
  await browser.close()
}
