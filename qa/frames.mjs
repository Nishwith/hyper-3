import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const browser = await chromium.launch()
const folder = 'output/playwright/'
const page = await browser.newPage()
await page.goto(pathToFileURL(folder + 'review.html').href)
for (const width of [1440, 390]) {
  await page
    .getByText(width === 1440 ? 'Desktop' : 'Mobile', { exact: true })
    .last()
    .click()
  assert(
    await page.locator('main img').evaluateAll((imgs) =>
      Promise.all(
        imgs.map((i) => {
          i.loading = 'eager'
          return i.decode()
        }),
      ).then(() => imgs.length === 30),
    ),
  )
  const video = page.locator('video').nth(width === 1440 ? 0 : 1)
  const duration = await video.evaluate(async (v) => {
    await v.play()
    v.pause()
    if (!Number.isFinite(v.duration)) {
      v.currentTime = 1e7
      await new Promise((r) => (v.onseeked = r))
    }
    return v.duration
  })
  console.log(width, duration)
  assert(duration > 30)
  await page.setViewportSize({
    width: width === 1440 ? 1000 : 960,
    height: width === 1440 ? 630 : 1040,
  })
  await video.evaluate(async (v, duration) => {
    const canvas = document.createElement('canvas')
    canvas.width = innerWidth
    canvas.height = innerHeight
    document.body.style = 'margin:0'
    document.body.prepend(canvas)
    const c = canvas.getContext('2d'),
      cols = v.videoWidth === 1440 ? 4 : 6
    const w = canvas.width / cols,
      h = (w * v.videoHeight) / v.videoWidth
    const count = cols * (cols === 4 ? 4 : 3)
    for (let i = 0; i < count; i++) {
      v.currentTime =
        i === 0 ? 0.65 : i === 1 ? 1.85 : (i * (duration - 0.6)) / (count - 1)
      await new Promise((r) => (v.onseeked = r))
      c.drawImage(v, (i % cols) * w, Math.floor(i / cols) * h, w, h)
    }
  }, duration)
  await page
    .locator('canvas')
    .screenshot({ path: folder + 'after/frames-' + width + '.jpg' })
  await page.evaluate(() => document.querySelector('canvas').remove())
}
await browser.close()
