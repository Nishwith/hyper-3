import { chromium } from 'playwright'
import fs from 'node:fs'
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 390, height: 844 } })
const cdp = await p.context().newCDPSession(p)
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
const log = []
for (const variant of ['blank', 'animated', 'reduced', 'animated']) {
  if (variant === 'blank')
    await p.setContent('<div style="height:9000px"></div>')
  else {
    await p.emulateMedia({
      reducedMotion: variant === 'reduced' ? 'reduce' : 'no-preference',
    })
    await p.goto('http://127.0.0.1:4176/', { waitUntil: 'domcontentloaded' })
    await p.waitForTimeout(2000)
  }
  const result = await p.evaluate(async () => {
    const tasks = [],
      frames = []
    const obs = new PerformanceObserver((list) =>
      list.getEntries().forEach((e) => tasks.push(Math.round(e.duration))),
    )
    obs.observe({ type: 'longtask' })
    await new Promise((resolve) => {
      let last, start
      function frame(now) {
        start ??= now
        if (last) frames.push(Math.round(now - last))
        last = now
        scrollTo({
          top:
            400 + 1800 * Math.sin(Math.PI * Math.min((now - start) / 2400, 1)),
          behavior: 'instant',
        })
        if (now - start < 2400) requestAnimationFrame(frame)
        else resolve()
      }
      requestAnimationFrame(frame)
    })
    await new Promise((r) => setTimeout(r, 200))
    obs.disconnect()
    return {
      frames: frames.length,
      over25: frames.filter((x) => x > 25),
      tasks,
    }
  })
  console.log(variant, result)
  log.push({ variant, ...result })
}
fs.writeFileSync(
  'output/playwright/after/profile.json',
  JSON.stringify(log, null, 2),
)
await b.close()
