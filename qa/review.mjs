import { chromium } from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const base = 'http://127.0.0.1:4176/'
const folder = 'output/playwright/after/'
const stills = process.argv.includes('--stills')
const browser = await chromium.launch()
fs.mkdirSync(folder, { recursive: true })
async function capture(width, height) {
  const viewport = { width, height }
  const ctx = await browser.newContext({
    viewport,
    hasTouch: width < 700,
    isMobile: width < 700,
    reducedMotion: stills ? 'reduce' : 'no-preference',
    recordVideo: stills ? undefined : { dir: folder, size: viewport },
  })
  const page = await ctx.newPage()
  page.setDefaultTimeout(18000)
  const video = page.video(),
    errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'warning') errors.push(m.text())
  })
  const wait = (ms) => page.waitForTimeout(stills ? 120 : ms)
  const shot = async (name, selector) => {
    if (!stills) return
    const options = { path: folder + name + '-' + width + '.jpg', quality: 91 }
    if (!selector) return page.screenshot(options)
    const clip = await page.locator(selector).evaluate((el) => {
      const r = el.getBoundingClientRect()
      return {
        x: 0,
        y: Math.round(scrollY + r.top),
        width: innerWidth,
        height: Math.floor(r.height),
      }
    })
    return page.screenshot({ ...options, fullPage: true, clip })
  }
  const go = async (selector, ms = 1300) => {
    await page
      .locator(selector)
      .evaluate(
        (el, stills) =>
          el.scrollIntoView({ behavior: stills ? 'instant' : 'smooth' }),
        stills,
      )
    await wait(ms)
  }
  const click = async (label) => {
    const el = page.getByRole('button', { name: label, exact: true })
    if (width < 700) await el.tap()
    else await el.click()
  }
  await page.goto(base, { waitUntil: 'domcontentloaded' })
  await page.locator('.settle').waitFor()
  await wait(1850)
  await shot('opening')
  if (width > 700 && !stills) {
    const box = await page.locator('.settle').boundingBox()
    await page.mouse.move(box.x + box.width * 0.18, box.y + box.height * 0.65, {
      steps: 18,
    })
    await page.mouse.move(box.x + box.width * 0.86, box.y + box.height * 0.29, {
      steps: 28,
    })
    await wait(440)
    assert(
      await page
        .locator('.settle')
        .evaluate((el) => el.style.transform.includes('rotate')),
    )
  }
  for (const [name, action] of [
    ['line', 'Next'],
    ['construction', 'Next'],
    ['fold', 'Next'],
  ]) {
    await click(action + ' artwork')
    await wait(1550)
    await shot(name)
  }
  if (!stills)
    await page.evaluate(() =>
      scrollBy({ top: innerHeight * 0.45, behavior: 'smooth' }),
    )
  await wait(900)
  await go('#about', 1500)
  await shot('about', '#about')
  await go('#services', 1750)
  for (let i = 0; i < 6; i++) {
    if (i) await click('Next service')
    await page.waitForFunction(() =>
      [...document.querySelectorAll('.part')].every(
        (el) => Number(getComputedStyle(el).opacity) > 0.99,
      ),
    )
    await wait(660)
    if (!stills)
      assert(
        await page
          .locator('.plate')
          .evaluate(
            (el) => el.getBoundingClientRect().bottom <= innerHeight + 1,
          ),
      )
    assert.equal(
      await page
        .locator('.discipline button')
        .nth(i)
        .getAttribute('aria-pressed'),
      'true',
    )
    await shot('service' + i, '#services')
  }
  await go('#feed', 1800)
  await page.evaluate(async () =>
    Promise.all(
      [...document.querySelectorAll('.frame img')].map((im) => {
        im.loading = 'eager'
        return im.decode()
      }),
    ),
  )
  await page.waitForFunction(() =>
    [...document.querySelectorAll('.frame img')]
      .slice(0, innerWidth < 700 ? 2 : 3)
      .every((i) => i.naturalWidth > 0),
  )
  await shot('feed', '#feed')
  for (let i = 0; i < 4; i++) {
    await click('Next work')
    await page.waitForFunction((i) => {
      const el = document.querySelector('.rail')
      return (
        Math.abs(
          el.scrollLeft -
            (el.children[i + 1].offsetLeft - el.children[0].offsetLeft),
        ) < 3
      )
    }, i)
    await wait(350)
  }
  const pos = await page.locator('.rail').evaluate((e) => e.scrollLeft)
  assert(pos > 0)
  await shot('gallery', '#feed')
  await click('Previous work')
  await wait(900)
  assert((await page.locator('.rail').evaluate((e) => e.scrollLeft)) < pos)
  for (const [selector, name] of [
    ['.impact', 'impact'],
    ['.brands', 'brands'],
    ['#founders', 'founders'],
    ['#process', 'process'],
    ['.ending', 'ending'],
  ]) {
    await go(selector)
    if (name === 'founders') {
      await go('.person:nth-child(2)', 1700)
      await page
        .locator('.person img')
        .evaluateAll((imgs) => Promise.all(imgs.map((im) => im.decode())))
    }
    await shot(name, selector)
  }
  await shot('close')
  await go('#process')
  await go('#feed')
  await go('#root', 1950)
  await shot('reverse')
  await page.locator('.lead .primary').click()
  await page.locator('.demo-note').waitFor()
  await wait(750)
  if (stills)
    await page.screenshot({
      path: folder + 'brief-' + width + '.jpg',
      quality: 90,
      fullPage: true,
    })
  await ctx.close()
  if (video) {
    await video.saveAs(folder + 'tour-' + width + '.webm')
    await video.delete()
  }
  console.log(width, errors)
  assert(!errors.length)
}
try {
  for (const [w, h] of [
    [1440, 900],
    [390, 844],
  ])
    if (stills || !process.argv[2] || Number(process.argv[2]) === w)
      await capture(w, h)
} finally {
  await browser.close()
}
