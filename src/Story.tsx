import { useRef, useState, useEffect } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { Arrow, Logo, Actions, num } from './Graphics'
import { Services } from './Studies'
import { Junction, Route, Signature } from './Pathways'
import work from '../shared/content/portfolio.json'
import statistics from '../shared/content/statistics.json'
import brands from '../shared/content/brands.json'
import founders from '../shared/content/founders.json'
import process from '../shared/content/process.json'
import contact from '../shared/content/contact.json'

const info = contact.entries[0]
function Label({ n, children }: { n: string; children: string }) {
  return (
    <p className="label">
      <span>{n}</span>
      {children}
    </p>
  )
}

function Project({
  item,
  index,
  nearby,
}: {
  index: number
  item: (typeof work.entries)[number]
  nearby: boolean
}) {
  const [error, set] = useState(false)
  return (
    <a className="project" href={item.url} target="_blank" rel="noreferrer">
      <div className="frame">
        {error ? (
          <>
            <span>View on Instagram</span>
          </>
        ) : (
          <img
            referrerPolicy="no-referrer"
            loading={nearby ? 'eager' : 'lazy'}
            fetchPriority="low"
            src={item.thumbnail}
            width={item.width}
            height={item.height}
            alt=""
            onError={() => set(true)}
          />
        )}
      </div>
      <h3>
        <small>{num(index)}</small>
        {item.title}
        <Arrow />
      </h3>
      <small>
        {item.type} &nbsp; / &nbsp;{' '}
        <time dateTime={item.date}>
          {new Date(item.date).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            timeZone: 'UTC',
          })}
        </time>
      </small>
    </a>
  )
}
function Portfolio() {
  const rail = useRef<HTMLDivElement>(null)
  const [edges, set] = useState([true, false])
  const [nearby, setNearby] = useState(false)
  useEffect(() => {
    const el = rail.current!
    // Native lazy loading also measures distance along the horizontal rail.
    // Queue the whole rail on vertical approach so quick browsing finds it ready.
    const preload = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setNearby(true)
        preload.disconnect()
      },
      { rootMargin: '1400px 0px' },
    )
    preload.observe(el)
    const update = () =>
      set([
        el.scrollLeft < 2,
        el.scrollLeft + el.clientWidth >= el.scrollWidth - 2,
      ])
    const resize = new ResizeObserver(update)
    resize.observe(el)
    el.addEventListener('scroll', update)
    return () => {
      preload.disconnect()
      resize.disconnect()
      el.removeEventListener('scroll', update)
    }
  }, [])
  function shift(direction: number) {
    const el = rail.current!
    const positions = Array.from(
      el.children,
      (child) =>
        (child as HTMLElement).offsetLeft -
        (el.firstElementChild as HTMLElement).offsetLeft,
    )
    const target =
      direction > 0
        ? positions.find((x) => x > el.scrollLeft + 3)
        : positions.reverse().find((x) => x < el.scrollLeft - 3)
    el.scrollTo({ left: target ?? (direction > 0 ? el.scrollWidth : 0) })
  }
  return (
    <section className="block dark" id="feed">
      <Label n="03">Fresh from the feed</Label>
      <div className="rail-title">
        <h2>
          Latest <em>drops.</em>
        </h2>
        {[-1, 1].map((d, i) => (
          <button
            key={d}
            className="circle"
            disabled={edges[i]}
            aria-label={i ? 'Next work' : 'Previous work'}
            onClick={() => shift(d)}
          >
            <Arrow angle={i ? 0 : 180} />
          </button>
        ))}
      </div>
      <div
        className="rail"
        ref={rail}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault()
            const el = e.target as HTMLElement
            const next = (
              e.key === 'ArrowRight'
                ? el.nextElementSibling
                : el.previousElementSibling
            ) as HTMLElement | null
            next?.focus()
          }
        }}
      >
        {work.entries.map((item, index) => (
          <Project index={index} key={item.code} item={item} nearby={nearby} />
        ))}
      </div>
      <a
        className="social"
        href={info.instagram}
        target="_blank"
        rel="noreferrer"
      >
        Follow @hyperdrivexmedia <Arrow />
      </a>
    </section>
  )
}

export default function Story() {
  const scope = useRef<HTMLDivElement>(null)
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const reveal = (selector: string, targets: string) => {
          for (const group of gsap.utils.toArray<HTMLElement>(selector)) {
            const elements = group.querySelectorAll(targets)
            if (!elements.length) continue
            gsap.from(elements, {
              y: 16,
              opacity: 0.6,
              duration: 0.72,
              stagger: 0.08,
              ease: 'power3.out',
              immediateRender: false,
              clearProps: 'opacity,transform',
              scrollTrigger: { trigger: elements[0], start: 'top 94%', once: true },
            })
          }
        }

        reveal('.manifesto,.brands', ':scope > .label,:scope > h2,:scope > p:not(.label)')
        reveal('#services .stage,#feed .rail-title', 'h2')
        reveal('#founders,.journey', ':scope > .label,:scope > h2')
        reveal('.project', 'h3,:scope > small')
        reveal('.person', 'h3,strong,p')
        reveal('.stat', 'dt,dd')
        reveal('.brands ul', 'li')
        reveal('.journey ol', 'li')
        reveal('.ending', ':scope > div')
        reveal('.story footer', ':scope > a')

        gsap.timeline({
          defaults: { immediateRender: false, ease: 'power3.out' },
          scrollTrigger: { trigger: '.ending h2', start: 'top 94%', once: true },
        })
          .from('.ending h2', { y: 18, opacity: 0.72, duration: 0.78, clearProps: 'opacity,transform' })
          .from('.ending h2 em', { opacity: 0.6, duration: 0.64, clearProps: 'opacity' }, 0.1)

        // Keep photos fully opaque and move them upward by only a few pixels.
        for (const photo of gsap.utils.toArray<HTMLElement>('.frame,.print')) {
          gsap.from(photo, {
            y: -5,
            duration: 0.68,
            ease: 'power3.out',
            immediateRender: false,
            clearProps: 'transform',
            scrollTrigger: { trigger: photo, start: 'top bottom', once: true },
          })
        }

        for (const accent of gsap.utils.toArray<SVGElement>('.junction,.signature')) {
          gsap.fromTo(accent, { y: 0 }, {
            y: -14,
            ease: 'none',
            scrollTrigger: {
              trigger: accent.parentElement,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.4,
            },
          })
        }

        for (const graphic of gsap.utils.toArray<SVGElement>(
          '.junction,.route,.signature',
        )) {
          gsap.fromTo(
            graphic.querySelectorAll('path'),
            { strokeDasharray: 1, strokeDashoffset: 1 },
            {
              strokeDashoffset: 0,
              ease: 'none',
              stagger: 0.006,
              scrollTrigger: {
                trigger: graphic,
                start: 'top bottom',
                end: 'center 65%',
                scrub: 0.32,
              },
            },
          )
        }
      })
      return () => mm.revert()
    },
    { scope },
  )
  return (
    <div ref={scope} className="story">
      <section className="block manifesto" id="about">
        <Label n="01">The HXM way</Label>
        <h2>
          Most brands don’t have a visibility problem. They have a{' '}
          <em>sameness</em> problem.
        </h2>
        <p>
          We build brands through strategy and storytelling, then put them on
          hyperdrive.
        </p>
        <Junction />
      </section>
      <Services />
      <Portfolio />
      <section className="block impact">
        <h2 className="sr-only">Impact</h2>
        <Label n="04">Impact</Label>
        <dl>
          {statistics.entries.map(({ value, description }) => (
            <div key={value} className="stat">
              <dt>{value}</dt>
              <dd>{description}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="block brands">
        <Label n="05">Behind the lens</Label>
        <h2>
          Brands we’ve <em>shot for.</em>
        </h2>
        <p>
          Automotive and corporate campaigns photographed by co-founder Akhil
          Shaik.
        </p>
        <ul>
          {brands.entries.map((b) => (
            <li key={b.name}>{b.displayedSourceName}</li>
          ))}
        </ul>
      </section>
      <section className="block" id="founders">
        <Label n="06">The founders</Label>
        <h2>
          Two minds. <em>One engine.</em>
        </h2>
        <div className="people">
          {founders.entries.map((f) => (
            <article key={f.name} className="person">
              <div className="print">
                <img
                  src={f.asset}
                  width={f.width}
                  height={f.height}
                  alt={f.name}
                  loading="lazy"
                />
              </div>
              <h3>{f.name}</h3>
              <strong>{f.role}</strong>
              <p>{f.bio}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="block journey" id="process">
        <Label n="07">How we work</Label>
        <h2>
          From brief to <em>breakthrough.</em>
        </h2>
        <Route />
        <ol>
          {process.entries.map(({ name, description }, i) => (
            <li key={name}>
              <small>{num(i)}</small>
              <h3>{name}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="block ending">
        <Signature />
        <h2>
          Let’s build
          <br />
          your <em>brand.</em>
        </h2>
        <div>
          <Actions closing />
          <a
            href={info.whatsapp}
            className="work-link"
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp <Arrow />
          </a>
        </div>
      </section>
      <footer>
        <Logo />
        <a href={'mailto:' + info.email}>{info.email}</a>
        <a href={info.tel}>{info.phone}</a>
        <a href={info.instagram}>
          Instagram <Arrow />
        </a>
        <a href="#root">
          Back to top <Arrow angle={-90} />
        </a>
      </footer>
    </div>
  )
}
