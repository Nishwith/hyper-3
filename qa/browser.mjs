import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out = 'output/playwright/final/'
fs.mkdirSync(out, { recursive: true })
const base = 'http://127.0.0.1:4176/'
const b = await chromium.launch()
const report = { browser: b.version(), errors: [], axe: {}, viewports: [] }
const data = (n) =>
  JSON.parse(fs.readFileSync('shared/content/' + n + '.json')).entries
const shot = (p, name, fullPage = false) =>
  p.screenshot({ fullPage, path: out + name + '.jpg', quality: 91 })
async function scan(p, name) {
  const { violations } = await new AxeBuilder({ page: p })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag21a'])
    .analyze()
  report.axe[name] = violations.map((x) => [
    x.id,
    x.nodes.slice(0, 3).map((n) => n.target),
  ])
}
async function page(width, height, motion = false) {
  const ctx = await b.newContext({
    viewport: { width, height },
    reducedMotion: motion ? 'no-preference' : 'reduce',
  })
  const p = await ctx.newPage()
  p.setDefaultTimeout(30000)
  p.on('pageerror', (e) => report.errors.push(e.message))
  p.on('requestfailed', (r) => {
    if (!r.failure().errorText.includes('ABORTED')) report.errors.push(r.url())
  })
  return p
}
async function home(width, height) {
  const p = await page(width, height)
  await p.goto(base)
  await p.evaluate(() => document.fonts.ready)
  await p.waitForTimeout(250)
  const size = await p.evaluate(() => [
    document.documentElement.scrollWidth,
    document.querySelector('.base').getBoundingClientRect().bottom,
  ])
  report.viewports.push({ width, height, size })
  assert(size[0] <= width)
  if (height <= 600) await shot(p, 'short-' + width + '-' + height)
  if (height > 600 && [320, 360, 768, 1440, 390, 1280].includes(width)) {
    await shot(p, 'hero-' + width)
    if (width !== 390 && width !== 1280) {
      const style = await p.addStyleTag({
        content: 'body{filter:grayscale(1)}',
      })
      await shot(p, 'gray-' + width)
      await style.evaluate((s) => s.remove())
    }
  }
  assert.equal(await p.locator('#study .plate').count(), 6)
  for (const item of data('services'))
    assert(await p.getByText(item.description).isVisible())
  if ([390, 1440].includes(width)) {
    if (width === 390) {
      await p.getByLabel('Open menu').click()
      await p.keyboard.press('Escape')
      assert(
        await p
          .getByLabel('Open menu')
          .evaluate((el) => el === document.activeElement),
      )
      await p.getByLabel('Open menu').click()
    }
    await p.locator('nav a').nth(1).click()
    for (const [i, item] of data('portfolio').entries()) {
      const link = p.locator('.project').nth(i)
      assert.equal(await link.getAttribute('href'), item.url)
      await link.scrollIntoViewIfNeeded()
    }
    await p.waitForFunction(
      () =>
        [...document.querySelectorAll('.frame img')].every(
          (img) => img.complete,
        ),
      null,
      { timeout: 30000 },
    )
    report['stills' + width] = await p.locator('.frame img').count()
    await p.locator('.rail').evaluate((el) => (el.scrollLeft = 0))
    await p.getByLabel('Next work').click()
    await p.waitForFunction(
      () => document.querySelector('.rail').scrollLeft > 0,
    )
    await p.getByLabel('Previous work').click()
    await p.locator('#feed').evaluate((el) => el.scrollIntoView())
    await shot(p, 'work-' + width)
    await p.evaluate(async () => {
      scrollTo(0, document.body.scrollHeight)
      await Promise.all(
        [...document.images].map((img) => {
          img.loading = 'eager'
          return img.decode()
        }),
      )
      scrollTo(0, 0)
    })
    await shot(p, 'home-' + width, true)
    await scan(p, 'home' + width)
    const copy = await p.locator('body').innerText()
    for (const key of ['statistics', 'process', 'founders', 'brands'])
      for (const x of data(key)) {
        for (const field of [
          'bio',
          'description',
          'value',
          'displayedSourceName',
          'role',
        ])
          if (x[field]) assert(copy.includes(x[field]), x[field])
      }
  }
  await p.context().close()
}
async function form(width) {
  const p = await page(width, 900)
  await p.goto(base + 'enquire/')
  await p.locator('.demo-note').waitFor()
  await shot(p, 'enquiry-' + width, true)
  const submit = p.locator('[type=submit]')
  await submit.click()
  await p.waitForSelector('.field-error')
  await scan(p, 'form' + width)
  for (const [k, v] of Object.entries({
    name: 'Test Person',
    brand: 'Example',
    phone: '+919000000000',
    email: 'test@example.com',
  }))
    await p.locator('#' + k).fill(v)
  await p.locator('#industry').selectOption({ index: 1 })
  await submit.click()
  await p.locator('[name=services]').first().check()
  await p.locator('#challenge').fill('Demo check')
  await submit.click()
  await p.locator('[name=consent]').check()
  await p.route(
    '**/api/enquiry',
    (r) => r.fulfill({ status: 503, json: { message: 'Test failure' } }),
    { times: 1 },
  )
  await submit.click()
  await p.getByText('Test failure').waitFor()
  await submit.click()
  await p.locator('.form-success').waitFor()
  if (width < 800) await p.getByLabel('Open menu').click()
  await p.locator('nav a').nth(2).click()
  await p.waitForFunction(
    () =>
      Math.abs(document.querySelector('#feed')?.getBoundingClientRect().top) <
      2,
  )
  await p.context().close()
}
async function motion() {
  const p = await page(390, 844, true)
  const cdp = await p.context().newCDPSession(p)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await p.addInitScript(() => {
    window.stats = { cls: 0, lcp: 0, intervals: [], events: [] }
    for (const type of ['largest-contentful-paint', 'layout-shift', 'event'])
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) {
          if (type === 'layout-shift' && !e.hadRecentInput) stats.cls += e.value
          if (type === 'largest-contentful-paint') stats.lcp = e.startTime
          if (e.interactionId) stats.events.push(e.duration)
        }
      }).observe({ type, buffered: true, durationThreshold: 16 })
  })
  await p.goto(base, { waitUntil: 'domcontentloaded' })
  await p.locator('.art').waitFor()
  await shot(p, 'entry')
  await p.waitForTimeout(2000)
  await shot(p, 'settled')
  await p.mouse.wheel(0, 400)
  await p.waitForTimeout(650)
  await shot(p, 'midpoint')
  await p.evaluate(
    () =>
      new Promise((resolve) => {
        let t0 = performance.now(),
          last = t0
        function frame(t) {
          if (t > last) stats.intervals.push(t - last)
          last = t
          scrollTo({
            top: 400 + 1800 * Math.sin((Math.PI * (t - t0)) / 2400),
            behavior: 'instant',
          })
          if (t - t0 < 2400) requestAnimationFrame(frame)
          else resolve()
        }
        requestAnimationFrame(frame)
      }),
  )
  await p.locator('.lead .primary').focus()
  await p.waitForTimeout(400)
  report.lab = await p.evaluate(() => ({
    ...stats,
    bytes: performance
      .getEntriesByType('resource')
      .reduce((sum, e) => sum + e.transferSize, 0),
  }))
  await p.context().close()
}
try {
  if (!process.argv.includes('--motion')) {
    for (const [w, h] of [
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
    ])
      await home(w, h)
    await form(390)
    await form(1440)
  }
  if (process.argv.includes('--motion')) await motion()
  assert.deepEqual(report.errors, [])
  assert(Object.values(report.axe).every((a) => !a.length))
} finally {
  fs.writeFileSync(
    out + (process.argv.includes('--motion') ? 'motion.json' : 'report.json'),
    JSON.stringify(report, null, 2),
  )
  console.log({
    ...report,
    lab: report.lab && {
      ...report.lab,
      intervals: report.lab.intervals.length,
    },
  })
  await b.close()
}
