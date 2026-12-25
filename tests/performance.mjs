import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { length, stops } from '../src/route.js'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  for (const [width, height, deviceScaleFactor] of [
    [1366, 768, 1],
    [390, 844, 3],
    [820, 1180, 2],
    [1180, 820, 2],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor,
      isMobile: deviceScaleFactor > 1,
      hasTouch: deviceScaleFactor > 1,
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(String(e)))
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    await page.goto(process.env.SITE_URL || 'http://127.0.0.1:4173/')
    await page.getByRole('button', { name: /Start 3D journey/ }).click()
    await page.locator('body.fallback').waitFor({ state: 'detached', timeout: 30000 })
    await page.waitForFunction(
      () =>
        document.querySelector('canvas').width > 300 &&
        document.querySelector('#progress span').textContent === '01',
    )
    const data = await page.evaluate(
      async ({ length, stops }) => {
        const next = () => new Promise(requestAnimationFrame)
        await next()
        const ready = Math.round(await next())
        const bytes = performance
          .getEntriesByType('resource')
          .reduce((n, r) => n + r.encodedBodySize, 0)
        const canvas = document.querySelector('canvas')
        const full = document.documentElement.scrollHeight - innerHeight
        const samples = []
        for (const i of [0, 4, 10]) {
          const timings = []
          const start = await next()
          let prev = start
          while (prev - start < 1550) {
            scrollTo(0, ((stops[i] + (prev - start) / 720) * full) / length)
            const now = await next()
            if (prev - start > 340) timings.push(now - prev)
            prev = now
          }
          timings.sort((a, b) => a - b)
          samples.push({
            fps: Math.round((timings.length * 1000) / timings.reduce((a, b) => a + b, 0)),
            p95: Math.round(timings[Math.floor(0.95 * timings.length)]),
          })
        }
        return { ready, bytes, buffer: [canvas.width, canvas.height], samples }
      },
      { length, stops },
    )
    console.log(width, JSON.stringify(data))
    assert.deepEqual(errors, [])
    await page.close()
  }
} finally {
  await browser.close()
}
