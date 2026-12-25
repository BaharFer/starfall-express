import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { stops, length } from '../src/route.js'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1100, height: 690 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto(process.env.SITE_URL || 'http://127.0.0.1:5173/')
  await page.getByRole('button', { name: /Start 3D journey/ }).click()
  await page.locator('body.fallback').waitFor({ state: 'detached', timeout: 30000 })
  await page.waitForSelector('dialog button:nth-of-type(10)', { state: 'attached' })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(500)
  const scroll = async (t) =>
    page.evaluate(
      (r) => scrollTo(0, r * (document.documentElement.scrollHeight - innerHeight)),
      t / length,
    )
  async function visit(t) {
    await scroll(t)
    const i = stops.findLastIndex((s) => s <= t)
    const expected =
      (1 + i + (i === stops.length - 1 ? 0 : (t - stops[i]) / (stops[i + 1] - stops[i]))) /
      stops.length
    await page.waitForFunction(
      (goal) =>
        Math.abs(
          parseFloat(document.querySelector('#progress div div').style.transform.slice(7)) - goal,
        ) < 0.004,
      expected,
      { timeout: 16000 },
    )
  }
  const times = await page.evaluate(async () => {
    let t = performance.now(),
      frames = []
    for (let i = 0; i < 18; i++) {
      await new Promise(requestAnimationFrame)
      const next = performance.now()
      frames.push(Math.round(next - t))
      t = next
    }
    return frames
  })
  console.log('Frame intervals (ms)', times)
  console.log('Drawing buffer', await page.locator('canvas').evaluate((c) => [c.width, c.height]))
  const samples = [
    9.49, 10.48, 11.02, 11.47, 11.67, 11.81, 11.95, 12.12, 12.36, 19.69, 21.94, 22.58, 23.16, 23.63,
    24.13, 24.54, 24.95, 25.33, 26.12, 32.81, 41.05, 43.25, 25.33, 12.36,
  ]
  for (const [i, t] of samples.entries()) {
    await visit(t)
    await page.screenshot({ path: '/tmp/test' + (100 + i) + '.jpg' })
  }
  await scroll(0.8)
  await page.waitForTimeout(180)
  await scroll(9.4)
  await page.waitForTimeout(90)
  await visit(0)
  await page.waitForFunction(() => document.querySelector('h1').innerText.includes('Starfall'))
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
