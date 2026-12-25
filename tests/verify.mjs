import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto(process.env.SITE_URL || 'http://127.0.0.1:5173/')
  await page.getByRole('button', { name: /Start 3D journey/ }).click()
  await page.locator('body.fallback').waitFor({ state: 'detached', timeout: 30000 })
  await page.waitForSelector('dialog button:nth-of-type(6)', { state: 'attached' })
  await page.evaluate(() => document.fonts.ready)
  assert.equal(await page.locator('.fallback').count(), 0)
  const shot = async (n) => page.screenshot({ path: '/tmp/test' + n + '.jpg' })
  await shot(10)
  for (const [w, h] of [
    [1366, 768],
    [390, 844],
  ]) {
    await page.setViewportSize({ width: w, height: h })
    await page.waitForTimeout(500)
    for (const [i, p] of [
      0, 0.16, 0.35, 0.55, 0.72, 1.8, 3.2, 4.6, 5.75, 6.6, 7.85, 8.85, 10.8, 18.55, 0,
    ].entries()) {
      await page.evaluate((f) => scrollTo(0, innerHeight * f), p)
      await page.waitForTimeout(i === 14 ? 1950 : 310)
      if ([0, 5, 7, 9, 10, 11, 12, 13, 14].includes(i)) await shot(w + i)
    }
    await page.waitForFunction(
      () => document.querySelector('h1').innerText.includes('Starfall'),
      null,
      { timeout: 12000 },
    )
    const title = await page.locator('main').boundingBox()
    const header = await page.locator('header').boundingBox()
    console.log(w, title.y, header.y + header.height)
    assert(title.y > header.y + header.height)
    assert.match(await page.locator('h1').innerText(), /Starfall/)
  }
  await page.click('#menu')
  await page.click('details summary')
  assert.equal(await page.locator('details a').count(), 6)
  await page.getByText('Eighty little lights', { exact: true }).first().click()
  await page.waitForFunction(
    () => document.querySelector('h1').innerText.includes('Eighty'),
    null,
    { timeout: 12000 },
  )
  await page.keyboard.press('ArrowRight')
  await page.waitForFunction(
    () => document.querySelector('h1').innerText.includes('keeper'),
    null,
    { timeout: 12000 },
  )
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
