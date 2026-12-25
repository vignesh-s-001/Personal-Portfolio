import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Tilt from 'react-parallax-tilt'
import {
  ENGAGEMENT_MODES,
  EXPERIENCE,
  MARQUEE_ITEMS,
  MEDIA,
  METRICS,
  PROFILE,
  PROJECTS,
  SERVICES,
  TOOLKIT_PILLARS,
} from './data/portfolioData'
import Preloader from './components/Preloader'
import CustomCursor from './components/CustomCursor'
import HeroLightGrid from './components/HeroLightGrid'
import BrandMark from './components/BrandMark'
import FloatingDock from './components/FloatingDock'
import CaseStudyModal from './components/CaseStudyModal'
import useLenis, { scrollToElement, setLenisPaused, subscribeScroll } from './hooks/useLenis'
import {
  ArrowUpRightIcon,
  CheckIcon,
  CloseIcon,
  CoffeeIcon,
  CopyIcon,
  DownloadIcon,
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  MailIcon,
  MenuIcon,
  PhoneIcon,
} from './components/Icons'
import './App.css'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'work', label: 'Work' },
  { id: 'stack', label: 'Stack' },
  { id: 'experience', label: 'Experience' },
]

const INQUIRY_SCOPES = [
  'Freelance Web / UI',
  'SaaS Backend / API',
  'AI / Automation',
  'Full-Time Role',
]

const BUDGET_TIERS = ['Under $1k', '$1k – $3k', '$3k – $8k', 'Flexible / Role']

function ChennaiClock({ prefix = '', suffix = '' }) {
  const [time, setTime] = useState('')
  useEffect(() => {
    const update = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
          timeZone: PROFILE.timezone,
        }).format(new Date())
        setTime(`${formatted} IST`)
      } catch {
        setTime('IST LIVE')
      }
    }
    update()
    const id = setInterval(update, 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <>
      {prefix}
      {time || 'IST'}
      {suffix}
    </>
  )
}

export default function App() {
  const rootRef = useRef(null)
  const heroStageRef = useRef(null)
  const scrollBarRef = useRef(null)
  useLenis()

  const [bootDone, setBootDone] = useState(false)
  const [isTouchDevice] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(hover: none) and (pointer: coarse)').matches
      : false,
  )
  const [activeSection, setActiveSection] = useState('hero')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [portraitIndex, setPortraitIndex] = useState(0)
  const [openServiceId, setOpenServiceId] = useState(SERVICES[0].id)
  const [archiveFilter, setArchiveFilter] = useState('All')
  const [selectedProject, setSelectedProject] = useState(null)
  const [openExpId, setOpenExpId] = useState(EXPERIENCE[0].id)
  const [copiedEmail, setCopiedEmail] = useState(false)

  // Contact inquiry state
  const [inquiryScope, setInquiryScope] = useState(INQUIRY_SCOPES[0])
  const [budget, setBudget] = useState(BUDGET_TIERS[1])
  const [formState, setFormState] = useState({ name: '', email: '', message: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formSent, setFormSent] = useState(false)
  const [formError, setFormError] = useState('')

  const handlePreloaderComplete = useCallback(() => {
    setBootDone(true)
  }, [])

  const scrollTo = useCallback((id) => {
    setMobileMenuOpen(false)
    scrollToElement(id)
  }, [])

  const jumpToInquiry = useCallback(
    (scope, note = '') => {
      if (scope && INQUIRY_SCOPES.includes(scope)) {
        setInquiryScope(scope)
      }
      if (note) {
        setFormState((prev) => ({
          ...prev,
          message: prev.message || `Interested in discussing something similar to ${note}.`,
        }))
      }
      setFormSent(false)
      scrollTo('contact')
    },
    [scrollTo],
  )

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setCopiedEmail(true)
      setTimeout(() => setCopiedEmail(false), 2200)
    } catch {
      window.prompt('Copy email address:', PROFILE.email)
    }
  }, [])

  // Scroll progress hairline — ref-driven (zero React re-renders while scrolling)
  useEffect(() => {
    return subscribeScroll(({ progress }) => {
      if (scrollBarRef.current) {
        scrollBarRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, progress || 0))})`
      }
    })
  }, [])

  // Active nav spy
  useEffect(() => {
    const ids = ['hero', ...NAV_LINKS.map((n) => n.id), 'contact']
    const observers = ids
      .map((id) => {
        const el = document.getElementById(id)
        if (!el) return null
        const obs = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) setActiveSection(id)
          },
          { rootMargin: '-35% 0px -55% 0px' },
        )
        obs.observe(el)
        return obs
      })
      .filter(Boolean)
    return () => observers.forEach((o) => o.disconnect())
  }, [])

  // Subtle mouse-driven optical depth on Hero portrait (desktop fine-pointer only)
  useEffect(() => {
    if (isTouchDevice) return
    const el = heroStageRef.current
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const onMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2
      const ny = (e.clientY / window.innerHeight - 0.5) * 2
      el.style.setProperty('--px', `${nx * -18}px`)
      el.style.setProperty('--py', `${ny * -14}px`)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [isTouchDevice])

  // Close mobile menu on Escape & pause Lenis scroll while drawer is open
  useEffect(() => {
    setLenisPaused(mobileMenuOpen)
    if (!mobileMenuOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      setLenisPaused(false)
    }
  }, [mobileMenuOpen])

  // GSAP entrance & scroll choreography
  useEffect(() => {
    if (!bootDone) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const ctx = gsap.context(() => {
      gsap.from('.hero-anim', {
        y: 36,
        opacity: 0,
        duration: 0.95,
        stagger: 0.08,
        ease: 'power4.out',
        clearProps: 'transform,opacity',
      })

      gsap.utils.toArray('.reveal-block').forEach((block) => {
        gsap.from(block, {
          y: 40,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: block,
            start: 'top 86%',
            once: true,
          },
        })
      })
    }, rootRef)

    const onLoad = () => ScrollTrigger.refresh()
    window.addEventListener('load', onLoad)
    const refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 300)

    return () => {
      window.removeEventListener('load', onLoad)
      clearTimeout(refreshTimer)
      ctx.revert()
    }
  }, [bootDone])

  const featuredProjects = useMemo(() => PROJECTS.filter((p) => p.featured), [])
  const filteredArchive = useMemo(() => {
    if (archiveFilter === 'All') return PROJECTS
    return PROJECTS.filter((p) => p.category === archiveFilter)
  }, [archiveFilter])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    setIsSubmitting(true)

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 12000)

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${PROFILE.email}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: formState.name,
          email: formState.email,
          scope: inquiryScope,
          budget: inquiryScope === 'Full-Time Role' ? 'Full-Time' : budget,
          message: formState.message,
          _subject: `[${inquiryScope}] Portfolio Inquiry from ${formState.name}`,
        }),
        signal: controller.signal,
      })

      clearTimeout(timeoutId)
      const result = await response.json().catch(() => ({}))

      if (response.ok) {
        setFormSent(true)
        setFormState({ name: '', email: '', message: '' })
      } else {
        setFormError(result.message || 'Could not send message right now. Please email me directly.')
      }
    } catch (err) {
      clearTimeout(timeoutId)
      setFormError(
        err.name === 'AbortError'
          ? 'Request timed out. Please try again or reach out via email directly.'
          : 'Network error occurred. Please email me directly at vigneshsankar532@gmail.com.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div ref={rootRef} className="site-shell">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <div className="grain-overlay" aria-hidden="true" />
      <Preloader onReveal={handlePreloaderComplete} onComplete={handlePreloaderComplete} />
      <CustomCursor />

      {/* ══════════════ HEADER HUD ══════════════ */}
      <header className="site-header">
        <div className="site-header__inner">
          <button
            type="button"
            className="brand-mark"
            onClick={() => scrollTo('hero')}
            aria-label="Scroll to top"
          >
            <BrandMark size={38} />
            <span className="brand-mark__meta">
              <span className="brand-mark__name">{PROFILE.name}</span>
              <span className="brand-mark__clock">
                <ChennaiClock prefix="CHN · " />
              </span>
            </span>
          </button>

          <nav className="header-nav" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                className={`header-nav__link ${activeSection === link.id ? 'is-active' : ''}`}
                onClick={() => scrollTo(link.id)}
              >
                {link.label}
              </button>
            ))}
          </nav>

          <div className="header-actions">
            <span className="status-beacon" title={PROFILE.availability}>
              <i aria-hidden="true" />
              Mekark · Present
            </span>
            <button
              type="button"
              className="header-cta"
              onClick={() => jumpToInquiry('Freelance Web / UI')}
              data-cursor="BOOK"
            >
              <span>Start a Project</span>
              <ArrowUpRightIcon size={14} />
            </button>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              <MenuIcon size={20} />
            </button>
          </div>
        </div>
        <div className="scroll-progress" aria-hidden="true">
          <div ref={scrollBarRef} className="scroll-progress__fill" style={{ transform: 'scaleX(0)' }} />
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-drawer" role="dialog" aria-modal="true" aria-label="Mobile menu">
          <div className="mobile-drawer__top">
            <span className="mono-tag">VS // MENU</span>
            <button
              type="button"
              className="mobile-menu-btn"
              style={{ display: 'inline-flex' }}
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
            >
              <CloseIcon size={18} />
            </button>
          </div>
          <nav className="mobile-drawer__links" aria-label="Mobile navigation">
            {NAV_LINKS.map((link, idx) => (
              <button
                key={link.id}
                type="button"
                className="mobile-drawer__link"
                onClick={() => scrollTo(link.id)}
              >
                {link.label}
                <span>0{idx + 1}</span>
              </button>
            ))}
            <button
              type="button"
              className="mobile-drawer__link"
              onClick={() => scrollTo('contact')}
            >
              Contact
              <span>06</span>
            </button>
          </nav>
          <div className="mobile-drawer__foot">
            <a href={PROFILE.resumeUrl} download="Vignesh_Sankar_Resume.pdf" className="btn-outline">
              <DownloadIcon size={16} />
              <span>Download Resume</span>
            </a>
            <button
              type="button"
              className="btn-solid"
              onClick={() => jumpToInquiry('Freelance Web / UI')}
            >
              <span>Start a Project</span>
              <ArrowUpRightIcon size={16} />
            </button>
          </div>
        </div>
      )}

      <main id="main-content">
        {/* ══════════════ 01 · HERO — OBSIDIAN CINEMA STAGE ══════════════ */}
        <section id="hero" className="hero">
          <div className="hero__ambient" aria-hidden="true">
            <div className="hero__glow" />
            <HeroLightGrid />
          </div>

          <div className="hero__top-strip hero-anim">
            <span className="hero-live-chip">
              <i aria-hidden="true" />
              Available for Freelance
            </span>
            <span className="mono-tag">SAAS · WEB · AI SYSTEMS</span>
            <span className="mono-tag">CHENNAI → WORLDWIDE</span>
          </div>

          <div className="hero__portrait-stage" aria-hidden="true">
            <div ref={heroStageRef} className="hero__portrait-frame">
              {/* Soft silhouette aura bloom behind hair & shoulders on hover */}
              <div className="hero__portrait-aura" />

              {/* Base crisp studio portrait */}
              {PROFILE.portraits.map((portrait, idx) => (
                <img
                  key={portrait.id}
                  src={portrait.src}
                  alt={portrait.alt}
                  className={`hero__portrait-img ${idx === portraitIndex ? 'is-active' : ''}`}
                />
              ))}

              {/* Creative cursor-following rim/cinema-grade reveal layer (only visible when hovering the person) */}
              <img
                src={PROFILE.portraits[portraitIndex].src}
                alt=""
                className="hero__portrait-reveal"
              />

              <div className="hero__portrait-vignette" />

              {/* Tight anatomical hit-zone covering only head, hair, face, and shoulders */}
              <div
                className="hero__portrait-hitbox"
                onMouseMove={(e) => {
                  const stage = e.currentTarget.parentElement
                  if (!stage) return
                  const rect = stage.getBoundingClientRect()
                  const x = ((e.clientX - rect.left) / rect.width) * 100
                  const y = ((e.clientY - rect.top) / rect.height) * 100
                  stage.style.setProperty('--hmx', `${x}%`)
                  stage.style.setProperty('--hmy', `${y}%`)
                  stage.classList.add('is-person-hover')
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.parentElement?.classList.remove('is-person-hover')
                }}
                onClick={() => setPortraitIndex((i) => (i + 1) % PROFILE.portraits.length)}
                data-cursor="SWITCH"
              />
            </div>
          </div>

          <div className="hero__title-wrap">
            <div className="hero__copy-col">
              <div className="hero-role-badge hero-anim">
                <span className="hero-role-badge__tag">
                  <i aria-hidden="true" />
                  NOW
                </span>
                <span className="hero-role-badge__company">Mekark</span>
                <span className="hero-role-badge__sep" aria-hidden="true" />
                <span className="hero-role-badge__meta">Fullstack Developer</span>
                <span className="hero-role-badge__sep" aria-hidden="true" />
                <span className="hero-role-badge__exp">2+ Yrs Exp</span>
              </div>
              <h1 className="hero__headline">
                <span className="hero__headline-line">
                  <span className="hero-anim">VIGNESH</span>
                </span>
                <span className="hero__headline-line">
                  <span className="hero-anim serif-italic">Sankar</span>
                </span>
              </h1>
            </div>
          </div>

          <div className="hero__bottom hero-anim">
            <p className="hero__pitch">
              Software Engineer with <strong>2+ years of experience</strong>—currently building
              conversion-oriented web experiences at <strong>Mekark</strong>, previously shipping{' '}
              <strong>KLogic</strong>, APIs, cloud marketplaces &amp; AI/MCP features at{' '}
              <strong>Namlabs</strong>.
            </p>

            <div className="hero__ctas">
              <button
                type="button"
                className="btn-solid"
                onClick={() => jumpToInquiry('Freelance Web / UI')}
                data-cursor="HIRE"
              >
                <span>Start a Project</span>
                <ArrowUpRightIcon size={16} />
              </button>
              <button
                type="button"
                className="btn-outline"
                onClick={() => scrollTo('work')}
                data-cursor="EXPLORE"
              >
                <span>Selected Work</span>
              </button>
            </div>

            <div className="portrait-switcher" aria-label="Switch studio portrait">
              <div className="portrait-switcher__btns">
                {PROFILE.portraits.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`portrait-pill ${idx === portraitIndex ? 'is-active' : ''}`}
                    onClick={() => setPortraitIndex(idx)}
                    aria-pressed={idx === portraitIndex}
                    data-cursor="FRAME"
                  >
                    0{idx + 1}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════ VELOCITY MARQUEE ══════════════ */}
        <div className="marquee-band" aria-hidden="true">
          <div className="marquee-track">
            {[0, 1].map((dup) => (
              <div key={dup} className="marquee-group">
                {MARQUEE_ITEMS.map((item) => (
                  <span key={`${dup}-${item}`} className="marquee-item">
                    {item}
                    <span className="marquee-sep" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ══════════════ 02 · ABOUT & MANIFESTO ══════════════ */}
        <section id="about" className="chapter chapter--carbon">
          <div className="container">
            <div className="manifesto-grid reveal-block">
              <div>
                <span className="eyebrow">01 / Profile &amp; Philosophy</span>
                <h2 className="manifesto-statement">
                  I engineer <span className="serif-italic">reliable backends</span> under the hood
                  and <span className="serif-italic">unforgettable interfaces</span> on the surface.
                </h2>
                <div className="about-copy">
                  <p>
                    I&apos;m <strong>Vignesh Sankar</strong>, a Software Engineer from{' '}
                    <strong>Chennai, India</strong> with <strong>2+ years of experience</strong>{' '}
                    building and enhancing SaaS products. Currently a <strong>Fullstack Developer at
                    Mekark</strong> (July 2026 – Present), translating business requirements into
                    responsive, conversion-oriented landing pages for Mekark and its clients.
                  </p>
                  <p>
                    Previously at <strong>Namlabs</strong>, I built end-to-end features for{' '}
                    <strong>KLogic</strong> across frontend, backend APIs, and data layers—optimizing
                    queries, charts, and tables while shipping forecasting, anomaly detection,
                    <strong> MCP-based AI features</strong>, <strong>Azure &amp; AWS Marketplace</strong>{' '}
                    integrations, <strong>Google/GitHub auth</strong>, and{' '}
                    <strong>Microsoft Teams</strong> notifications.
                  </p>
                </div>
                <div className="about-pills">
                  <span className="mono-pill">Chennai, IN</span>
                  <span className="mono-pill">B.E. CSE · 8.19 CGPA</span>
                  <span className="mono-pill">Mekark · July 2026 – Present</span>
                  <span className="mono-pill">Ex-Namlabs · KLogic</span>
                </div>
              </div>

              <div className="about-portrait-card" data-cursor="PORTRAIT">
                <img src="/profile2.webp" alt="Vignesh Sankar editorial studio portrait" loading="lazy" />
                <div className="about-portrait-caption">
                  <div>
                    <strong>Vignesh Sankar</strong>
                    <span>Backend Systems × Frontend Craft</span>
                  </div>
                  <span className="mono-pill">EST. 2023</span>
                </div>
              </div>
            </div>

            <div className="metrics-strip reveal-block">
              {METRICS.map((m) => (
                <div key={m.label} className="metric-cell">
                  <div className="metric-value">{m.value}</div>
                  <div className="metric-label">{m.label}</div>
                  <div className="metric-detail">{m.detail}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════════ 03 · SERVICES (WARM ALABASTER PAPER CHAPTER) ══════════════ */}
        <section id="services" className="chapter chapter--paper">
          <div className="container">
            <div className="section-head reveal-block">
              <div>
                <span className="eyebrow">02 / Capabilities &amp; Freelance</span>
                <h2 className="section-title">
                  Built to <span className="serif-italic">convert</span> &amp; scale.
                </h2>
              </div>
              <p className="section-sub">
                From flagship client websites that elevate brand authority to scalable SaaS APIs and
                AI automation pipelines. Pick a scope or partner long-term.
              </p>
            </div>

            <div className="services-layout reveal-block">
              <div className="services-list">
                {SERVICES.map((svc) => {
                  const isOpen = openServiceId === svc.id
                  return (
                    <div key={svc.id} className={`service-row ${isOpen ? 'is-open' : ''}`}>
                      <button
                        type="button"
                        className="service-trigger"
                        onClick={() => setOpenServiceId(isOpen ? '' : svc.id)}
                        aria-expanded={isOpen}
                        data-cursor={isOpen ? 'LESS' : 'EXPAND'}
                      >
                        <span className="service-index">{svc.index}</span>
                        <span className="service-title">{svc.title}</span>
                        <span className="service-arrow" aria-hidden="true">
                          <ArrowUpRightIcon size={18} />
                        </span>
                      </button>

                      {isOpen && (
                        <div className="service-panel">
                          <p className="service-panel__lead">{svc.subtitle}</p>
                          <p className="service-panel__desc">{svc.description}</p>
                          <ul className="service-deliverables">
                            {svc.deliverables.map((d) => (
                              <li key={d}>{d}</li>
                            ))}
                          </ul>
                          <div className="service-panel__foot">
                            <span className="mono-tag">
                              {svc.idealFor} · TYPICAL {svc.timeline}
                            </span>
                            <button
                              type="button"
                              className="btn-solid"
                              onClick={() => jumpToInquiry(svc.inquiryLabel)}
                              data-cursor="BOOK"
                            >
                              <span>Book This Scope</span>
                              <ArrowUpRightIcon size={15} />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              <aside className="engagement-box" aria-label="Engagement models">
                <span className="mono-tag">HOW WE WORK TOGETHER</span>
                <h3 className="engagement-box__heading">
                  Select an engagement built around your stage.
                </h3>
                <div>
                  {ENGAGEMENT_MODES.map((mode) => (
                    <div key={mode.id} className="engagement-item">
                      <div className="engagement-item__top">
                        <strong>{mode.label}</strong>
                        <span className="engagement-badge">{mode.badge}</span>
                      </div>
                      <p>{mode.note}</p>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  className="btn-solid"
                  onClick={() => jumpToInquiry('Freelance Web / UI')}
                  data-cursor="EMAIL"
                >
                  <span>Schedule a Quick Intro</span>
                  <ArrowUpRightIcon size={16} />
                </button>
              </aside>
            </div>
          </div>
        </section>

        {/* ══════════════ 04 · SELECTED WORK & ARCHIVE ══════════════ */}
        <section id="work" className="chapter chapter--obsidian">
          <div className="container">
            <div className="section-head reveal-block">
              <div>
                <span className="eyebrow">03 / Selected Work</span>
                <h2 className="section-title">
                  Flagship <span className="serif-italic">systems</span> &amp; builds.
                </h2>
              </div>
              <p className="section-sub">
                {featuredProjects.length} spotlight case studies spanning AI companions, motion UI,
                DNS intelligence, live client sites, and observability—followed by the complete{' '}
                {PROJECTS.length}-project archive.
              </p>
            </div>

            <div className="featured-grid reveal-block">
              {featuredProjects.map((project) => (
                <Tilt
                  key={project.id}
                  tiltEnable={!isTouchDevice}
                  tiltMaxAngleX={4}
                  tiltMaxAngleY={4}
                  scale={isTouchDevice ? 1 : 1.01}
                  transitionSpeed={1600}
                  className="project-tilt"
                >
                  <article className="featured-card" data-cursor="VIEW ↗">
                    <button
                      type="button"
                      className="featured-card__visual"
                      onClick={() => setSelectedProject(project)}
                      aria-label={`Inspect ${project.title} case study`}
                    >
                      <div className="project-shot">
                        <img
                          src={project.image}
                          alt={`${project.title} preview`}
                          loading="lazy"
                          style={project.objectPosition ? { objectPosition: project.objectPosition } : undefined}
                        />
                        <div className="project-shot__overlay" />
                        <span
                          className={`media-badge ${project.isLiveShot || project.mediaLabel ? 'media-badge--live' : ''}`}
                        >
                          {project.mediaLabel || (project.isLiveShot ? 'Live Site' : 'Preview')}
                        </span>
                      </div>
                    </button>
                    <div className="featured-card__body">
                      <div className="featured-card__meta">
                        <span className="mono-tag">CASE // {project.index}</span>
                        <span className="mono-pill">
                          {project.category} · {project.year}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="featured-card__title"
                        onClick={() => setSelectedProject(project)}
                      >
                        <span>{project.title}</span>
                        <ArrowUpRightIcon size={20} />
                      </button>
                      <p className="featured-card__desc">{project.desc}</p>
                      <div className="chip-row">
                        {project.tech.slice(0, 4).map((t) => (
                          <span key={t} className="tech-chip">
                            {t}
                          </span>
                        ))}
                      </div>
                      <div className="featured-card__foot">
                        <button
                          type="button"
                          className="btn-ghost-link"
                          onClick={() => setSelectedProject(project)}
                        >
                          Read Architecture
                        </button>
                        <div className="card-quick-links">
                          {project.github && (
                            <a
                              href={project.github}
                              target="_blank"
                              rel="noreferrer"
                              className="card-quick-link"
                            >
                              <GitHubIcon size={14} />
                              Code
                            </a>
                          )}
                          {project.live && (
                            <a
                              href={project.live}
                              target="_blank"
                              rel="noreferrer"
                              className="card-quick-link"
                            >
                              Live <ArrowUpRightIcon size={13} />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                </Tilt>
              ))}
            </div>

            {/* Complete 16-project Ledger */}
            <div className="archive-wrap reveal-block">
              <div className="archive-head">
                <h3>
                  Complete Archive <span className="mono-tag">({filteredArchive.length} / {PROJECTS.length})</span>
                </h3>
                <div className="filter-pills" role="group" aria-label="Filter projects by category">
                  {['All', 'Full Stack', 'Frontend', 'Backend & AI'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`filter-pill ${archiveFilter === cat ? 'is-active' : ''}`}
                      onClick={() => setArchiveFilter(cat)}
                      aria-pressed={archiveFilter === cat}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="archive-list">
                {filteredArchive.map((project) => (
                  <div key={project.id} className="archive-row">
                    <span className="archive-idx">{project.index}</span>
                    <button
                      type="button"
                      className="archive-title"
                      style={{ textAlign: 'left' }}
                      onClick={() => setSelectedProject(project)}
                      data-cursor="OPEN"
                    >
                      {project.title}
                    </button>
                    <span className="archive-tag">{project.tagline}</span>
                    <span className="archive-cat">{project.category}</span>
                    <span className="archive-year">{project.year}</span>
                    <div className="archive-links">
                      {project.github && (
                        <a
                          href={project.github}
                          target="_blank"
                          rel="noreferrer"
                          className="archive-icon-link"
                          aria-label={`${project.title} GitHub repository`}
                        >
                          <GitHubIcon size={15} />
                        </a>
                      )}
                      {project.live && (
                        <a
                          href={project.live}
                          target="_blank"
                          rel="noreferrer"
                          className="archive-icon-link"
                          aria-label={`${project.title} live site`}
                        >
                          <ArrowUpRightIcon size={15} />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════ 05 · EDITORIAL TOOLKIT & CAPABILITIES ══════════════ */}
        <section id="stack" className="chapter chapter--carbon">
          <div className="container">
            <div className="section-head reveal-block">
              <div>
                <span className="eyebrow">04 / Toolkit &amp; Craft</span>
                <h2 className="section-title">
                  Technologies I <span className="serif-italic">build</span> with daily.
                </h2>
              </div>
              <p className="section-sub">
                A focused stack chosen for clean architecture, high-throughput backend systems, and
                expressive modern interfaces.
              </p>
            </div>

            <div className="toolkit-grid reveal-block">
              {TOOLKIT_PILLARS.map((pillar) => (
                <article key={pillar.index} className="toolkit-card">
                  <div className="toolkit-card__top">
                    <span className="toolkit-card__idx">{pillar.index}</span>
                    <span className="mono-tag">{pillar.items.length} TOOLS</span>
                  </div>
                  <h3 className="toolkit-card__title">{pillar.title}</h3>
                  <p className="toolkit-card__desc">{pillar.descriptor}</p>
                  <div className="toolkit-card__chips">
                    {pillar.items.map((tech) => (
                      <span key={tech} className="toolkit-pill">
                        {tech}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════════ 06 · EXPERIENCE & RESUME MONOGRAPH (WARM PAPER) ══════════════ */}
        <section id="experience" className="chapter chapter--paper">
          <div className="container">
            <div className="monograph-grid reveal-block">
              <div className="monograph-sticky">
                <span className="eyebrow">05 / Career &amp; Credentials</span>
                <h2 className="section-title">
                  Track <span className="serif-italic">record.</span>
                </h2>
                <p className="section-sub">
                  Verified directly against my resume—spanning conversion-focused web development at
                  Mekark, KLogic SaaS &amp; AI/MCP engineering at Namlabs, and cloud marketplace
                  integrations.
                </p>

                <div className="resume-card">
                  <div className="resume-card__meta">
                    <strong>Vignesh Sankar — Resume.pdf</strong>
                    <span>Software Engineer · B.E. CSE (8.19 CGPA)</span>
                  </div>
                  <div className="resume-card__actions">
                    <a
                      href={PROFILE.resumeUrl}
                      download="Vignesh_Sankar_Resume.pdf"
                      className="btn-solid"
                      data-cursor="PDF"
                    >
                      <DownloadIcon size={15} />
                      <span>Download PDF</span>
                    </a>
                    <a
                      href={PROFILE.resumeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-outline"
                    >
                      <span>Open</span>
                      <ArrowUpRightIcon size={14} />
                    </a>
                  </div>
                </div>
              </div>

              <div className="exp-list">
                {EXPERIENCE.map((item) => {
                  const isOpen = openExpId === item.id
                  return (
                    <div key={item.id} className="exp-row">
                      <button
                        type="button"
                        className="exp-trigger"
                        onClick={() => setOpenExpId(isOpen ? '' : item.id)}
                        aria-expanded={isOpen}
                      >
                        <div>
                          <div className="exp-role-row">
                            <h3 className="exp-role">{item.role}</h3>
                            <span
                              className={`mono-pill ${item.isCurrent ? 'mono-pill--current' : ''}`}
                            >
                              {item.type}
                            </span>
                          </div>
                          <p className="exp-org">{item.company}</p>
                        </div>
                        <div className="exp-meta">
                          <span className="exp-period">{item.period}</span>
                          <span className="exp-loc">{item.location}</span>
                        </div>
                      </button>

                      {isOpen && (
                        <div className="exp-body">
                          <p className="exp-summary">{item.summary}</p>
                          <ul className="exp-bullets">
                            {item.bullets.map((b) => (
                              <li key={b}>{b}</li>
                            ))}
                          </ul>
                          <div className="chip-row">
                            {item.stack.map((s) => (
                              <span key={s} className="tech-chip">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════ 07 · UNIFIED CONTACT + FOOTER STAGE ══════════════ */}
        <div className="closing-stage">
          <div className="closing-bg-wrap" aria-hidden="true">
            <img
              src={MEDIA.contactBg}
              alt=""
              className="closing-backdrop-img"
              loading="lazy"
            />
            <div className="closing-backdrop-scrim" />
          </div>

          <section id="contact" className="chapter contact-chapter">
            <div className="container">
            <div className="contact-grid reveal-block">
              <div>
                <span className="eyebrow">06 / Contact Studio</span>
                <h2 className="section-title" style={{ marginTop: 14 }}>
                  Let&apos;s build something <span className="serif-italic">remarkable.</span>
                </h2>
                <p className="section-sub" style={{ marginTop: 16 }}>
                  Need a flagship website, SaaS backend, AI workflow, or full-time software engineer?
                  Send a brief—I respond within 24 hours.
                </p>

                <div className="contact-direct">
                  <div className="contact-channel">
                    <a href={`mailto:${PROFILE.email}`} className="contact-channel__left">
                      <span className="contact-channel__icon">
                        <MailIcon size={17} />
                      </span>
                      <span>
                        <span className="contact-channel__label">Email</span>
                        <span className="contact-channel__value">{PROFILE.email}</span>
                      </span>
                    </a>
                    <button
                      type="button"
                      className={`copy-btn ${copiedEmail ? 'is-copied' : ''}`}
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                    >
                      {copiedEmail ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
                      <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>

                  <a href={`tel:${PROFILE.phoneRaw}`} className="contact-channel">
                    <span className="contact-channel__left">
                      <span className="contact-channel__icon">
                        <PhoneIcon size={17} />
                      </span>
                      <span>
                        <span className="contact-channel__label">Phone / WhatsApp</span>
                        <span className="contact-channel__value">{PROFILE.phone}</span>
                      </span>
                    </span>
                    <ArrowUpRightIcon size={16} />
                  </a>

                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="contact-channel"
                  >
                    <span className="contact-channel__left">
                      <span className="contact-channel__icon">
                        <LinkedInIcon size={17} />
                      </span>
                      <span>
                        <span className="contact-channel__label">LinkedIn</span>
                        <span className="contact-channel__value">linkedin.com/in/vignesh-s001</span>
                      </span>
                    </span>
                    <ArrowUpRightIcon size={16} />
                  </a>

                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noreferrer"
                    className="contact-channel"
                  >
                    <span className="contact-channel__left">
                      <span className="contact-channel__icon">
                        <GitHubIcon size={17} />
                      </span>
                      <span>
                        <span className="contact-channel__label">GitHub</span>
                        <span className="contact-channel__value">github.com/vignesh-s-001</span>
                      </span>
                    </span>
                    <ArrowUpRightIcon size={16} />
                  </a>

                  <a
                    href={PROFILE.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="contact-channel"
                  >
                    <span className="contact-channel__left">
                      <span className="contact-channel__icon">
                        <InstagramIcon size={17} />
                      </span>
                      <span>
                        <span className="contact-channel__label">Instagram</span>
                        <span className="contact-channel__value">@vignesh_____sankar</span>
                      </span>
                    </span>
                    <ArrowUpRightIcon size={16} />
                  </a>

                  <a
                    href={PROFILE.buymeacoffee}
                    target="_blank"
                    rel="noreferrer"
                    className="contact-channel"
                  >
                    <span className="contact-channel__left">
                      <span className="contact-channel__icon">
                        <CoffeeIcon size={17} />
                      </span>
                      <span>
                        <span className="contact-channel__label">Support</span>
                        <span className="contact-channel__value">buymeacoffee.com/sun_god_vicky</span>
                      </span>
                    </span>
                    <ArrowUpRightIcon size={16} />
                  </a>
                </div>
              </div>

              <div className="inquiry-card">
                {formSent ? (
                  <div className="inquiry-success">
                    <span className="inquiry-success__badge">
                      <CheckIcon size={22} />
                    </span>
                    <h3>Brief Received</h3>
                    <p>
                      Thanks for reaching out about <strong>{inquiryScope}</strong>. I&apos;ll get
                      back to you shortly.
                    </p>
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => setFormSent(false)}
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form className="inquiry-form" onSubmit={handleSubmit}>
                    <div>
                      <span className="field-label">01 // What are we building?</span>
                      <div className="scope-pills">
                        {INQUIRY_SCOPES.map((scope) => (
                          <button
                            key={scope}
                            type="button"
                            className={`scope-pill ${inquiryScope === scope ? 'is-active' : ''}`}
                            onClick={() => setInquiryScope(scope)}
                            aria-pressed={inquiryScope === scope}
                          >
                            {scope}
                          </button>
                        ))}
                      </div>
                    </div>

                    {inquiryScope !== 'Full-Time Role' && (
                      <div>
                        <span className="field-label">02 // Estimated Budget</span>
                        <div className="scope-pills">
                          {BUDGET_TIERS.map((tier) => (
                            <button
                              key={tier}
                              type="button"
                              className={`scope-pill ${budget === tier ? 'is-active' : ''}`}
                              onClick={() => setBudget(tier)}
                              aria-pressed={budget === tier}
                            >
                              {tier}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="form-row-2">
                      <div>
                        <label htmlFor="cf-name" className="field-label">
                          Your Name
                        </label>
                        <input
                          id="cf-name"
                          type="text"
                          name="name"
                          className="field-input"
                          placeholder="Arlene Vignesh"
                          value={formState.name}
                          onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                          required
                          disabled={isSubmitting}
                        />
                      </div>
                      <div>
                        <label htmlFor="cf-email" className="field-label">
                          Email Address
                        </label>
                        <input
                          id="cf-email"
                          type="email"
                          name="email"
                          className="field-input"
                          placeholder="arlene@company.com"
                          value={formState.email}
                          onChange={(e) => setFormState((s) => ({ ...s, email: e.target.value }))}
                          required
                          disabled={isSubmitting}
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="cf-message" className="field-label">
                        Project Brief / Role Details
                      </label>
                      <textarea
                        id="cf-message"
                        name="message"
                        className="field-textarea"
                        placeholder="Share your goals, timeline, or engineering role details..."
                        value={formState.message}
                        onChange={(e) => setFormState((s) => ({ ...s, message: e.target.value }))}
                        required
                        disabled={isSubmitting}
                      />
                    </div>

                    {formError && (
                      <p className="form-error" role="alert">
                        {formError}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="btn-solid"
                      disabled={isSubmitting}
                      data-cursor="SEND"
                    >
                      <span>{isSubmitting ? 'Transmitting...' : 'Send Inquiry'}</span>
                      <ArrowUpRightIcon size={16} />
                    </button>
                  </form>
                )}
              </div>
            </div>
            </div>
          </section>

          {/* ══════════════ MONUMENTAL FOOTER ══════════════ */}
          <footer className="site-footer">
            <div className="footer-inner">
              <div className="footer-cta-row">
                <div className="footer-wordmark">
                  LET&apos;S <span className="serif-italic">build.</span>
                </div>
                <button
                  type="button"
                  className="footer-orb-btn"
                  onClick={() => jumpToInquiry('Freelance Web / UI')}
                  data-cursor="START"
                >
                  <ArrowUpRightIcon size={24} />
                  <span>Hire Me</span>
                </button>
              </div>

              <div className="footer-bottom">
                <span className="mono-tag">
                  © 2026 {PROFILE.name} · Chennai, IN (<ChennaiClock />)
                </span>
                <div className="footer-links">
                  <a href={PROFILE.github} target="_blank" rel="noreferrer">
                    GitHub
                  </a>
                  <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
                    LinkedIn
                  </a>
                  <a href={PROFILE.resumeUrl} download="Vignesh_Sankar_Resume.pdf">
                    Resume PDF
                  </a>
                  <button type="button" onClick={() => scrollTo('hero')}>
                    Back to Top ↑
                  </button>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </main>

      <FloatingDock />
      <CaseStudyModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onInquire={(title) => jumpToInquiry('Freelance Web / UI', title)}
      />
    </div>
  )
}
