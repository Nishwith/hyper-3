import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'
const folder = 'output/playwright/final/'
const browser = await chromium.launch()
async function tour(width, height) {
  const viewport = { width, height }
  const mobile = width < 700
  const ctx = await browser.newContext({
    viewport,
    hasTouch: mobile,
    isMobile: mobile,
    recordVideo: { dir: folder, size: viewport },
  })
  const p = await ctx.newPage()
  const video = p.video()
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto('http://127.0.0.1:4176/', { waitUntil: 'domcontentloaded' })
  await p.locator('.showcase').waitFor()
  await p.evaluate(() => document.fonts.ready)
  await p.waitForTimeout(1850)
  await p.evaluate(() =>
    document.querySelector('#services').scrollIntoView({ behavior: 'smooth' }),
  )
  await p.waitForFunction(
    () =>
      Math.abs(document.querySelector('.stage').getBoundingClientRect().top) <
      1,
  )
  await p.waitForTimeout(1150)
  for (const i of [0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1, 0]) {
    await p.evaluate((i) => {
      const root = document.querySelector('#services')
      const distance = root.offsetHeight - root.firstElementChild.offsetHeight
      const top = root.getBoundingClientRect().top + scrollY
      scrollTo({
        top:
          top +
          (i === 6
            ? distance + innerHeight * 0.72
            : ((i + 0.5) * distance) / 6),
        behavior: 'smooth',
      })
    }, i)
    if (i === 6) {
      await p.waitForFunction(
        () =>
          document.querySelector('#feed').getBoundingClientRect().top <
          innerHeight * 0.4,
      )
      await p.waitForTimeout(1300)
    } else {
      await p.waitForFunction((i) => {
        const e = document.querySelector('.plate' + i)
        return (
          e.getAttribute('aria-hidden') === 'false' &&
          Math.abs(
            document.querySelector('.stage').getBoundingClientRect().top,
          ) < 1 &&
          [...e.querySelectorAll('.part')].every(
            (el) => Number(getComputedStyle(el).opacity) > 0.99,
          )
        )
      }, i)
      await p.waitForTimeout(1020)
      assert(
        await p.locator('.plate' + i).evaluate((el) => {
          const b = el.getBoundingClientRect()
          return b.top >= 0 && b.bottom <= innerHeight
        }),
      )
    }
  }
  await ctx.close()
  const filename = folder + 'services-' + width + '.webm'
  await video.saveAs(filename)
  await video.delete()
  assert.deepEqual(errors, [])
  await review(width,filename)
}
async function review(width,filename){
  const mobile=width<700
  const check = await browser.newPage({
    viewport: { width: mobile ? 800 : 960, height: mobile ? 866 : 600 },
  })
  await check.goto(pathToFileURL(filename).href)
  const duration = await check.evaluate(async () => {
    const v = document.querySelector('video')
    v.pause()
    v.style.display = 'none'
    document.body.style.margin = '0'
    if (!Number.isFinite(v.duration)) {
      v.currentTime = 1e6
      await new Promise((r) => (v.onseeked = r))
    }
    const canvas = document.createElement('canvas')
    canvas.width = innerWidth
    canvas.height = innerHeight
    document.body.prepend(canvas)
    const c = canvas.getContext('2d')
    const cols = 4,
      w = innerWidth / cols,
      h = (w * v.videoHeight) / v.videoWidth
    const n = v.videoWidth < 700 ? 8 : 16
    for (let i = 0; i < n; i++) {
      v.currentTime = ((i + 0.5) * v.duration) / n
      await new Promise((r) => (v.onseeked = r))
      c.drawImage(v, (i % cols) * w, Math.floor(i / cols) * h, w, h)
    }
    return v.duration
  })
  await check
    .locator('canvas')
    .screenshot({ path: folder + 'frames-' + width + '.jpg' })
  await check.close()
  console.log(filename, duration, fs.statSync(filename).size)
}
try {
  if(process.argv[2]==='review') await review(1440,folder+'services-1440.webm')
  else if (process.argv[2] !== '390') await tour(1440, 900)
  if (process.argv[2] === 'review') await review(390,folder+'services-390.webm')
  else if (process.argv[2] !== '1440') await tour(390, 844)
} finally {
  await browser.close()
}


