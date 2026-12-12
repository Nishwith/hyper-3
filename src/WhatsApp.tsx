import { useLayoutEffect, useRef } from 'react'
import contact from '../shared/content/contact.json'

// Keep the fixed corner anchor out of the document flow. Lift the link only
// when a control or line of copy would pass under it.
const controls = 'button,a:not(.project),.progress'
const copy = 'h1,h2,h3,p,dt,dd,legend,label,li,strong,.project>small'
export default function WhatsApp() {
  const dock = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (document.querySelector('.brief-layout')) return
    const anchor = dock.current!
    const link = anchor.firstElementChild as HTMLElement
    const range = document.createRange()
    let frame = 0
    const place = () => {
      frame = 0
      const box = anchor.getBoundingClientRect()
      const blocks: DOMRect[] = []
      const collect = (rect: DOMRect) => {
        if (
          rect.right > box.left - 5 &&
          rect.left < box.right + 5 &&
          rect.top < box.bottom + 5 &&
          rect.bottom > 0
        )
          blocks.push(rect)
      }
      for (const area of document.querySelectorAll(
        '.top,.hero,.story>section,footer',
      )) {
        const bounds = area.getBoundingClientRect()
        if (bounds.bottom < 0 || bounds.top > box.bottom + 5) continue
        for (const el of area.querySelectorAll(controls + ',' + copy)) {
          if (el.closest('.sr-only,[aria-hidden=true]')) continue
          const r = el.getBoundingClientRect()
          if (
            !r.width ||
            r.right < box.left - 5 ||
            r.bottom < 0 ||
            r.top > box.bottom + 5
          )
            continue
          if (el.matches(controls)) collect(r)
          else {
            range.selectNodeContents(el)
            for (const line of range.getClientRects()) collect(line)
          }
        }
      }
      let bottom = box.bottom
      for (const r of blocks.sort((a, b) => b.bottom - a.bottom)) {
        if (r.bottom > bottom - box.height - 5 && r.top < bottom + 5)
          bottom = r.top - 5
      }
      link.style.translate =
        '0 ' +
        Math.min(0, Math.round(Math.max(box.height + 8, bottom) - box.bottom)) +
        'px'
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(place)
    }
    const resize = new ResizeObserver(schedule)
    resize.observe(document.body)
    const changes = new MutationObserver(schedule)
    changes.observe(document.querySelector('main')!, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['aria-hidden', 'open'],
    })
    place()
    window.addEventListener('scroll', schedule, true)
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule, true)
      window.removeEventListener('resize', schedule)
      resize.disconnect()
      changes.disconnect()
    }
  }, [])
  return (
    <div className="contact-dock" ref={dock}>
      <a
        className="whatsapp pill"
        href={contact.entries[0].whatsapp}
        target="_blank"
        rel="noreferrer"
      >
        <img width="20" height="20" src="/whatsapp.svg" alt="" />
        WhatsApp
      </a>
    </div>
  )
}
