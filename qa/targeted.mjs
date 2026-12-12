import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out = 'output/playwright/final/'
const url = 'http://127.0.0.1:4176/'
const contact = JSON.parse(fs.readFileSync('shared/content/contact.json'))
  .entries[0]
const work = JSON.parse(
  fs.readFileSync('shared/content/portfolio.json'),
).entries
const browser = await chromium.launch()
const report = {
  browser: browser.version(),
  errors: [],
  viewports: [],
  axe: {},
}
const frames = () =>
  p.evaluate(
    () =>
      new Promise((r) =>
        requestAnimationFrame(() =>
          requestAnimationFrame(() => requestAnimationFrame(() => r())),
        ),
      ),
  )
const ctx = await browser.newContext()
const p = await ctx.newPage()
p.setDefaultTimeout(30000)
p.on('pageerror', (e) => report.errors.push(e.message))
await p.addInitScript(() => {
  window.cls = 0
  new PerformanceObserver((list) => {
    for (const e of list.getEntries())
      if (!e.hadRecentInput) window.cls += e.value
  }).observe({ type: 'layout-shift', buffered: true })
})
const shot = (name) => p.screenshot({ path: out + name + '.jpg', quality: 93 })
const go = async (selector, dy = 0) => {
  await p
    .locator(selector)
    .first()
    .evaluate(
      (el, y) =>
        scrollTo({
          top: el.getBoundingClientRect().top + scrollY + y,
          behavior: 'instant',
        }),
      dy,
    )
  await frames()
}
const jump = async (i) => {
  await p.evaluate((i) => {
    const el = document.querySelector('#services')
    scrollTo({
      top:
        el.getBoundingClientRect().top +
        scrollY +
        ((i + 0.5) / 6) * (el.offsetHeight - el.firstChild.offsetHeight),
      behavior: 'instant',
    })
  }, i)
  await frames()
  await p.waitForFunction(
    (n) =>
      document
        .querySelectorAll('.discipline button')
        [n]?.getAttribute('aria-pressed') === 'true',
    i,
  )
}
const wa = async () => {
  const a = p.locator('.whatsapp')
  assert.equal(await a.getAttribute('href'), contact.whatsapp)
  const bad = await p.evaluate(() => {
    const f = document.querySelector('.whatsapp').getBoundingClientRect()
    // Controls below a scrollport still have full layout boxes. Check the
    // visible portion and separately confirm that the scrollport clears the pill.
    const root = document.querySelector('#root')
    const boundary =
      getComputedStyle(root).overflowY === 'auto'
        ? root.getBoundingClientRect().bottom
        : innerHeight
    if (boundary < innerHeight && boundary > f.top)
      return ['enquiry scrollport overlaps contact']
    const overlaps = (r) =>
      r.width &&
      r.right > f.left &&
      r.left < f.right &&
      Math.min(r.bottom, boundary) > f.top &&
      r.top < f.bottom
    return [
      ...document.querySelectorAll(
        'input,textarea,select,button,.progress,.actions a,.work-link,footer a,nav a',
      ),
    ]
      .filter((el) => overlaps(el.getBoundingClientRect()))
      .map((el) => el.outerHTML.slice(0, 54))
  })
  if (bad.length) report.errors.push([p.viewportSize(), p.url(), bad])
}
try {
  const sizes = [
    [1440, 900],
    [390, 844],
    [320, 680],
    [360, 800],
    [768, 1024],
    [820, 900],
    [1024, 768],
    [1280, 720],
    [1366, 600],
    [1280, 540],
    [1024, 600],
    [1920, 1080],
  ]
  for (const [width, height] of sizes) {
    const key = width + 'x' + height
    const sample = [1440, 390].includes(width)
    await p.setViewportSize({ width, height })
    await p.goto(url, { waitUntil: 'domcontentloaded' })
    await p.locator('.stage').waitFor()
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(sample ? 1650 : 450)
    await wa()
    const size = await p.evaluate(() => {
      const box = (s) => document.querySelector(s).getBoundingClientRect()
      const list = (s) =>
        [...document.querySelectorAll(s)].map((e) => [
          e.getBoundingClientRect().width,
          e.getBoundingClientRect().height,
        ])
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        hero: box('.hero').bottom,
        center: box('h1').x + box('h1').width / 2 - innerWidth / 2,
        axes: document.querySelectorAll('.axis').length,
        sticky: !!document.querySelector('.showcase'),
        images: list('.frame'),
        portraits: list('.print'),
        cls: window.cls,
      }
    })
    const row = { key, ...size, states: [] }
    report.viewports.push(row)
    if (
      size.overflow > 0 ||
      size.hero > height + 1 ||
      Math.abs(size.center) > 1 ||
      size.axes !== 12 ||
      size.cls > 0.02
    )
      report.errors.push([key, 'hero', size.hero, size.overflow, size.cls])
    assert.equal(size.images.length, 9)
    assert(
      size.images.every(
        ([w, h]) => Math.abs(w / h - 9 / 16) < 0.001 && w === size.images[0][0],
      ),
    )
    assert.deepEqual(size.portraits[0], size.portraits[1])
    await shot('opening-' + key)
    if (size.sticky) {
      for (const i of [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 0]) {
        await jump(i)
        const shape = await p.evaluate(() => {
          const r = document
            .querySelector('.plate[aria-hidden=false]')
            .getBoundingClientRect()
          return [
            document.querySelector('.stage').getBoundingClientRect().top,
            r.top,
            r.bottom,
            document.querySelector('.stage .label').getBoundingClientRect().top,
          ]
        })
        if (
          Math.abs(shape[0]) > 1 ||
          shape[1] < 0 ||
          shape[2] > height + 1 ||
          shape[3] < 0
        )
          report.errors.push([key, 'fit', i, shape])
        row.states.push(i + 1)
      }
      await jump(5)
      await jump(1)
      await p.locator('.discipline button').nth(3).focus()
      await p.keyboard.press('Enter')
      await frames()
      assert.equal(
        await p.locator('.plate3').getAttribute('aria-hidden'),
        'false',
      )
      await p.getByLabel('Previous service').focus()
      await p.keyboard.press('Space')
      await frames()
      assert.equal(
        await p.locator('.plate2').getAttribute('aria-hidden'),
        'false',
      )
      await wa()
      if (sample || height <= 600 || width === 768) {
        await p.waitForTimeout(1250)
        await shot('pinned-' + key)
      }
      if (sample) {
        report.axe[key] = (
          await new AxeBuilder({ page: p })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
            .analyze()
        ).violations.map((v) => [v.id, v.nodes[0].target])
      }
      await jump(5)
    } else {
      const boxes = await p
        .locator('.plate')
        .evaluateAll((es) => es.map((e) => e.getBoundingClientRect().top))
      assert(boxes.every((v, i) => !i || v > boxes[i - 1]))
      await go('#services')
      await p.waitForTimeout(1100)
      await shot('sequential-' + key)
    }
    await go('#feed')
    assert((await p.locator('.stage').boundingBox()).y < 0)
    if (sample) {
      await p.evaluate(() =>
        Promise.all(
          [...document.querySelectorAll('.frame img')].map((i) => {
            i.loading = 'eager'
            return i.decode()
          }),
        ),
      )
      await p.waitForTimeout(1050)
      await shot('drops-' + width)
      for (const [i, project] of work.entries()) {
        assert.equal(
          await p.locator('.project').nth(i).getAttribute('href'),
          project.url,
        )
        assert.equal(
          await p.locator('.project img').nth(i).getAttribute('src'),
          project.thumbnail,
        )
      }
      await p.locator('.project').first().focus()
      for (let i = 1; i < 9; i++) {
        await p.keyboard.press('ArrowRight')
        assert(
          await p
            .locator('.project')
            .nth(i)
            .evaluate((el) => el === document.activeElement),
        )
      }
      await p.waitForTimeout(800)
      await shot('last-' + width)
      await go('.people', -30)
      await p.waitForTimeout(1350)
      await shot('portraits-' + width)
      await go('.person:nth-child(2)', -28)
      await p.waitForTimeout(1100)
      await p
        .locator('#founders')
        .screenshot({ path: out + 'founders-' + width + '.jpg', quality: 92 })
    }
    await wa()
    await go('.ending')
    await wa()
    await p.goto(url + 'enquire/')
    await p.locator('.demo-note').waitFor()
    await frames()
    await wa()
    if (sample) await shot('whatsapp-enquiry-' + width)
    await p
      .locator('.form-actions')
      .evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
    await frames()
    await wa()
    assert(
      await p
        .locator('.form-actions')
        .evaluate(
          (el) =>
            el.getBoundingClientRect().bottom <=
              document.querySelector('#root').getBoundingClientRect().bottom +
                1 && el.getBoundingClientRect().top >= 0,
        ),
    )
    if (sample) await shot('whatsapp-submit-' + width)
    console.log(
      key,
      size.sticky ? 'sticky' : 'stacked',
      size.hero,
      report.errors.length,
    )
  }
  assert.deepEqual(report.errors, [])
  assert(Object.values(report.axe).every((v) => v.length === 0))
} finally {
  fs.writeFileSync(out + 'checks.json', JSON.stringify(report, null, 2))
  console.log(report.errors, report.axe)
  await browser.close()
}
