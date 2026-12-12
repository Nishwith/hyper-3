import { Prism } from './Prism'
import { Logo, Arrow, Actions } from './Graphics'
import WhatsApp from './WhatsApp'
import Story from './Story'
import { useState, useRef, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import agency from '../shared/content/agency.json'
import EnquiryPage from './EnquiryPage'
import './style.css'
import './story.css'
import './studies.css'

gsap.registerPlugin(ScrollTrigger, useGSAP)
const enquiry = /^\/enquire\/?$/.test(location.pathname)
function Header() {
  const [open, set] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const close = () => set(false)
    window.addEventListener('resize', close)
    return () => window.removeEventListener('resize', close)
  }, [])
  return (
    <header
      className="top"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          set(false)
          button.current?.focus()
        }
      }}
    >
      <Logo />
      <button
        ref={button}
        className="menu"
        aria-controls="nav"
        aria-expanded={open}
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => set(!open)}
      >
        <i />
        <i />
      </button>
      <nav id="nav" className={open ? 'open' : ''}>
        {['About', 'Services', 'Work', 'Founders', 'Process'].map(
          (label, i) => (
            <a
              key={label}
              onClick={() => set(false)}
              href={'/#' + (i === 2 ? 'feed' : label.toLowerCase())}
            >
              {label}
            </a>
          ),
        )}
      </nav>
      <a className="pill" href={enquiry ? '/' : '/enquire/'}>
        {enquiry ? 'Home' : 'Let’s talk'} <Arrow />
      </a>
    </header>
  )
}

function Hero() {
  return (
    <section className="hero">
      <div className="poster">
        <div className="lead">
          <p className="tag">{agency.entries[0].positioning}</p>
          <h1>
            <span>We make brands</span>{' '}
            <span>
              <em>impossible</em> to ignore.
            </span>
          </h1>
          <p className="summary">
            Strategy meets creativity. We help businesses and founders build
            brands people notice, remember and trust.
          </p>
          <Actions />
        </div>
        <Prism />
      </div>
      <div className="base">
        <a href="#about">
          <Arrow angle={90} />
          Scroll to explore
        </a>
      </div>
    </section>
  )
}
function Home() {
  const scope = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      const media = gsap.matchMedia()
      media.add('(prefers-reduced-motion: no-preference)', () => {
        gsap
          .timeline({ defaults: { ease: 'power3.out' } })
          .from('.axis', {
            strokeDashoffset: 1,
            duration: 1.25,
            stagger: 0.025,
          })
          .from(
            '.lead h1 span',
            { y: 18, opacity: 0.68, stagger: 0.09, duration: 0.94 },
            0.05,
          )
          .from(
            '.summary,.lead .actions',
            { y: 10, opacity: 0.6, duration: 0.8, stagger: 0.08 },
            0.2,
          )
          .from('.art svg', { scale: 0.96, duration: 3.6, ease: 'sine.out' }, 0)
        gsap.to('.panel', {
          x: (i) => (i < 2 ? 55 : -55),
          y: (i) => (i === 0 || i === 3 ? -40 : 40),
          opacity: 0.12,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom 10%',
            scrub: 0.32,
          },
        })
      })
      return () => media.revert()
    },
    { scope },
  )
  useEffect(() => {
    if (location.hash)
      document
        .getElementById(location.hash.slice(1))
        ?.scrollIntoView({ behavior: 'instant' })
  }, [])
  return (
    <main tabIndex={-1} ref={scope} id="main-content">
      <Hero />
      <Story />
    </main>
  )
}
createRoot(document.getElementById('root')!).render(
  <>
    <a className="skip" href="#main-content">
      Skip to content
    </a>
    <Header />
    {enquiry ? <EnquiryPage /> : <Home />}
    <WhatsApp />
  </>,
)
