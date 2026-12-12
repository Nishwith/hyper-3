import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import services from '../shared/content/services.json'
import founders from '../shared/content/founders.json'
import { num, Arrow } from './Graphics'

const series = (n: number) => Array.from({ length: n }, (_, i) => i)
export function Fan({ className = '' }: { className?: string }) {
  return (
    <svg
      className={'fan ' + className}
      viewBox="0 0 560 560"
      fill="none"
      aria-hidden="true"
    >
      {series(41).map((i) => {
        const t = i / 40
        return (
          <path
            key={i}
            d={`M${40 - 20 * t} ${540 - 20 * t} L${380 + 160 * t} ${60 - 40 * Math.sin(t * Math.PI) + 100 * t}`}
            stroke="currentColor"
            strokeWidth={i === 20 ? 7 : 2.5}
          />
        )
      })}
    </svg>
  )
}
function Identity() {
  return (
    <div className="identity">
      <div className="sheet part">
        <span>01 &nbsp; / &nbsp; Type</span>
        <b>
          A<i>a</i>
        </b>
        <span>Hyperdrive X Media</span>
      </div>
      <div className="spectrum part">
        <span>02 &nbsp; / &nbsp; Colour</span>
        {['#3620e8', '#8257ff', '#dad3ff'].map((c) => (
          <div key={c} style={{ background: c }}>
            {c}
          </div>
        ))}
      </div>
      <div className="sample part">
        <Fan />
        <span>03 &nbsp; / &nbsp; Form</span>
      </div>
    </div>
  )
}
function Shoot() {
  return (
    <div className="shoot">
      {[0, 1, 2].map((i) => (
        <div key={i} className="strip part">
          <img
            src={founders.entries[0].asset}
            alt=""
            width="1000"
            height="1500"
            loading="lazy"
          />
        </div>
      ))}
      <div className="guide">
        <span>HXM &nbsp; / &nbsp; Portrait</span>
        <span>01</span>
      </div>
    </div>
  )
}
function Narrative() {
  return (
    <div className="storyboard">
      {['Opening', 'Turn', 'Resolution'].map((caption, i) => (
        <div className="scene part" key={caption}>
          <svg viewBox="0 0 240 280">
            <rect
              width="240"
              height="280"
              fill={['#150e55', '#6541ee', '#c6b9ff'][i]}
            />
            <circle
              cx={80 + i * 38}
              cy={162 - i * 43}
              r={30 + i * 10}
              fill="#fffbe8"
            />
            {series(17).map((n) => (
              <path
                key={n}
                d={`M0 ${213 + n * 5}L${104 + i * 31} ${109 + n * 6 + i * 12}L240 ${205 + n * 4}`}
                fill="none"
                stroke="#9c85ff"
                strokeWidth="2"
              />
            ))}
            <path d={`M0 280L240 ${110 + i * 35}V280Z`} fill="#3221db" />
            <path d={`M0 ${190 + i * 22}L240 280H0Z`} fill="#100a49" />
          </svg>
          <span>
            {num(i)} &nbsp; / &nbsp; {caption}
          </span>
        </div>
      ))}
    </div>
  )
}
function Portrait() {
  return (
    <div className="portrait">
      <div className="patch part" />
      <img
        className="part"
        src={founders.entries[1].asset}
        alt=""
        width="1000"
        height="1497"
        loading="lazy"
      />
      <div className="byline part">
        Eshwar
        <br />
        <i>Bolegar</i>
      </div>
      <span className="part">Co-founder &nbsp; / &nbsp; HXM</span>
    </div>
  )
}
function Formats() {
  return (
    <div className="formats">
      {['1:1', '4:5', '9:16'].map((format, i) => (
        <div className="format part" key={format}>
          <Fan />
          <b>
            H<i>yper</i>
            <br />
            drive
          </b>
          <span>{format}</span>
        </div>
      ))}
    </div>
  )
}
function Reach() {
  return (
    <svg className="reach" viewBox="0 0 800 420">
      {[0, 1, 2].map((k) => (
        <g key={k} className="part">
          {series(21).map((i) => {
            const length = 225 + k * 207 + 31 * Math.cos(i * 0.8 + k)
            const angle = (((i - 10) * Math.atan(7 / 41)) / 10) * (1 + k * 0.36)
            const x = 40 + length * Math.cos(angle),
              y = 210 + length * Math.sin(angle)
            return (
              <g key={i} stroke={['#f5f2ec', '#c9bdff', '#9283ff'][k]}>
                <path d={`M40 210L${x} ${y}`} opacity=".7" />
                <circle
                  cx={x}
                  cy={y}
                  r={i % 4 === 0 ? 7 : 3}
                  fill={i % 4 === 0 ? '#fff' : '#3620e8'}
                />
              </g>
            )
          })}
        </g>
      ))}
      <circle cx="40" cy="210" r="14" fill="#fff" />
    </svg>
  )
}
const studies = [Identity, Shoot, Narrative, Portrait, Formats, Reach]
function Plate({
  index,
  active,
  stacked,
}: {
  index: number
  active: boolean
  stacked: boolean
}) {
  const ref = useRef<HTMLElement>(null)
  const Drawing = studies[index]
  const item = services.entries[index]
  useGSAP(
    () => {
      if (!active) return
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const movement: gsap.TweenVars[] = [
          {
            xPercent: (i: number) => [20, -18, 45][i],
            yPercent: (i: number) => [10, -26, 5][i],
            rotation: (i: number) => [-11, 8, 22][i],
          },
          {
            yPercent: (i: number) => [22, -28, 38][i],
            clipPath: 'inset(15% 0 20% 0)',
          },
          { xPercent: (i: number) => -45 * i, scale: 0.85 },
          {
            xPercent: (i: number) => [-30, 15, 50, -20][i],
            yPercent: (i: number) => [0, 15, -20, 30][i],
          },
          { xPercent: (i: number) => [104, 0, -122][i], scale: 0.85 },
          { scaleX: 0.05, scaleY: 0.1, transformOrigin: '40px 210px' },
        ]
        const enteringFromBelow =
          index === 0 && ref.current!.getBoundingClientRect().top >= innerHeight * 0.94
        const tl = gsap.timeline({
          scrollTrigger:
            stacked || enteringFromBelow
              ? { trigger: ref.current, start: 'top 94%', once: true }
              : undefined,
        })
        tl.from('.part', {
          ...movement[index],
          opacity: 0.2,
          duration: 0.72,
          stagger: 0.105,
          ease: 'power3.out',
        })
        if (index === 1)
          tl.from('.guide', { scale: 1.2, opacity: 0, duration: 0.42 }, 0.48)
        if (stacked) {
          tl.from('.caption > *', {
            y: 12,
            opacity: 0.65,
            duration: 0.64,
            stagger: 0.075,
            ease: 'power3.out',
          }, 0)
        }
      })
      return () => mm.revert()
    },
    { scope: ref, dependencies: [active, stacked], revertOnUpdate: true },
  )
  return (
    <article className={'plate plate' + index} aria-hidden={!active} ref={ref}>
      <div className="study-art" aria-hidden="true">
        <Drawing />
      </div>
      <div className="caption">
        <small>{num(index)} &nbsp; / &nbsp; 06</small>
        <h3>{item.name}</h3>
        <p>{item.description}</p>
      </div>
    </article>
  )
}

const stickyMedia = matchMedia(
  '(prefers-reduced-motion: no-preference) and (min-width:701px) and (min-height:520px), (prefers-reduced-motion: no-preference) and (max-width:440px) and (min-height:790px)',
)
const count = studies.length
export function Services() {
  const root = useRef<HTMLElement>(null)
  const [index, setIndex] = useState(0)
  const [sticky, setSticky] = useState(stickyMedia.matches)
  const trigger = useRef<ScrollTrigger | null>(null)

  useGSAP(
    () => {
      const change = () => setSticky(stickyMedia.matches)
      stickyMedia.addEventListener('change', change)
      return () => stickyMedia.removeEventListener('change', change)
    },
    { scope: root },
  )
  useGSAP(
    () => {
      if (sticky) {
        // CSS holds the stage in place. The native distance is split into six
        // equal reading intervals, including a dwell at each end.
        const el = root.current!
        const update = (st: ScrollTrigger) =>
          setIndex(Math.min(count - 1, Math.floor(st.progress * count)))
        const st = ScrollTrigger.create({
          trigger: el,
          start: 'top top',
          end: () =>
            '+=' + (el.offsetHeight - el.firstElementChild!.clientHeight),
          onUpdate: update,
          onRefresh: update,
        })
        trigger.current = st
        update(st)
      }
      const refresh = requestAnimationFrame(() => ScrollTrigger.refresh())
      return () => {
        cancelAnimationFrame(refresh)
        trigger.current = null
      }
    },
    { scope: root, dependencies: [sticky], revertOnUpdate: true },
  )
  function go(i: number) {
    const st = trigger.current
    if (!st || i < 0 || i >= count) return
    window.scrollTo({
      top: st.start + ((i + 0.5) * (st.end - st.start)) / count,
      behavior: 'instant',
    })
    ScrollTrigger.update()
  }
  return (
    <section
      ref={root}
      id="services"
      className={sticky ? 'showcase' : 'sequence'}
    >
      <div className="block stage">
        <p className="label">
          <span>02</span>What we do
        </p>
        <div className="rail-title">
          <h2>
            Our creative <em>engine.</em>
          </h2>
          {sticky && (
            <>
              <small className="progress" aria-live="polite" aria-atomic="true">
                {num(index)} / 06
                <span className="sr-only"> {services.entries[index].name}</span>
              </small>
              {[-1, 1].map((d) => (
                <button
                  key={d}
                  className="circle"
                  aria-disabled={index + d < 0 || index + d >= count}
                  aria-label={(d === 1 ? 'Next' : 'Previous') + ' service'}
                  onClick={() => go(index + d)}
                >
                  <Arrow angle={d === 1 ? 0 : 180} />
                </button>
              ))}
            </>
          )}
        </div>
        {sticky && (
          <div className="discipline">
            {services.entries.map((item, i) => (
              <button
                key={item.name}
                aria-controls="study"
                aria-pressed={index === i}
                onClick={() => go(i)}
              >
                <small>{num(i)}</small>
                {item.name}
              </button>
            ))}
          </div>
        )}
        <div id="study">
          {studies.map((_, i) => (
            <Plate
              key={i}
              index={i}
              stacked={!sticky}
              active={!sticky || i === index}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
