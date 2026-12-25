import { stops, length } from '../src/route.js'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  for (const [width, height, base] of [
    [820, 1180, 130],
    [1180, 820, 150],
    [390, 844, 50],
    [1366, 768, 30],
    [320, 568, 70],
    [740, 360, 90],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      reducedMotion: 'reduce',
      isMobile: width !== 1366,
      hasTouch: width !== 1366,
      deviceScaleFactor: width === 1366 ? 1 : 2,
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(String(e)))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    await page.goto(process.env.SITE_URL || 'http://127.0.0.1:5173/')
    await page.getByRole('button', { name: /Start 3D journey/ }).click()
    await page.locator('body.fallback').waitFor({ state: 'detached', timeout: 30000 })
    await page.waitForSelector('dialog button:nth-of-type(10)', {
      state: 'attached',
      timeout: 12000,
    })
    await page.evaluate(() => document.fonts.ready)
    assert.equal(await page.locator('.fallback').count(), 0)
    for (let i = 0; i < stops.length; i++) {
      await page.evaluate(
        (n) => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * n),
        stops[i] / length,
      )
      await page.waitForTimeout(300)
      assert.equal(Number(await page.locator('#progress span').textContent()), i + 1)
      await page.screenshot({ path: '/tmp/test' + (base + i) + '.jpg', scale: 'css' })
      assert.equal(await page.locator('#label').isVisible(), i === 0)
      const bounds = await page.locator('main').boundingBox()
      const header = await page.locator('header').boundingBox()
      const footer = await page.locator('footer').boundingBox()
      assert(
        bounds.y > header.y + header.height && bounds.y + bounds.height < footer.y,
        JSON.stringify({ width, height, i, bounds, header, footer }),
      )
    }
    await page.click('#next')
    await page.waitForTimeout(400)
    assert.match(await page.locator('h1').innerText(), /Starfall/)
    console.log(width, height, 'all chapters')
    await page.close()
    assert.deepEqual(errors, [])
  }
} finally {
  await browser.close()
}
