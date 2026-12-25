import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Tilt from 'react-parallax-tilt'
import {
  EXPERIENCE,
  MEDIA,
  PROFILE,
  PROJECTS,
  SERVICES,
  TOOLKIT_PILLARS,
} from '../data/portfolioData'
import CustomCursor from '../components/CustomCursor'
import BrandMark from '../components/BrandMark'
import FloatingDock from '../components/FloatingDock'
import CaseStudyModal from '../components/CaseStudyModal'
import useLenis, { scrollToElement, setLenisPaused, subscribeScroll } from '../hooks/useLenis'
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
  PauseIcon,
  PhoneIcon,
  PlayIcon,
  SearchIcon,
} from '../components/Icons'
import '../App.css'
import './V2Portfolio.css'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

const INQUIRY_SCOPES = [
  'Freelance Web / UI',
  'SaaS Backend / API',
  'AI / Automation',
  'Full-Time Role',
]

const BUDGET_TIERS = ['Under $1k', '$1k – $3k', '$3k – $8k', 'Flexible / Role']

export default function V2Portfolio() {
  const rootRef = useRef(null)
  const reelSectionRef = useRef(null)
  const reelTrackRef = useRef(null)
  const previewRef = useRef(null)
  const scrollBarRef = useRef(null)
  const reelBarRef = useRef(null)
  useLenis()

  const [videoPlaying, setVideoPlaying] = useState(true)
  const [portraitIdx, setPortraitIdx] = useState(0)
  const [activeServiceIdx, setActiveServiceIdx] = useState(0)
  const [activeExpId, setActiveExpId] = useState(EXPERIENCE[0].id)
  const [selectedProject, setSelectedProject] = useState(null)
  const [archiveFilter, setArchiveFilter] = useState('All')
  const [hoveredProject, setHoveredProject] = useState(null)
  const [cmdOpen, setCmdOpen] = useState(false)
  const [cmdQuery, setCmdQuery] = useState('')
  const [copiedEmail, setCopiedEmail] = useState(false)

  // Contact form
  const [inquiryScope, setInquiryScope] = useState(INQUIRY_SCOPES[0])
  const [budget, setBudget] = useState(BUDGET_TIERS[1])
  const [formState, setFormState] = useState({ name: '', email: '', message: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formSent, setFormSent] = useState(false)
  const [formError, setFormError] = useState('')

  const reelProjects = useMemo(() => PROJECTS.filter((p) => p.reel), [])
  const filteredArchive = useMemo(
    () => (archiveFilter === 'All' ? PROJECTS : PROJECTS.filter((p) => p.category === archiveFilter)),
    [archiveFilter],
  )

  const scrollTo = useCallback((id) => {
    setCmdOpen(false)
    scrollToElement(id)
  }, [])

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setCopiedEmail(true)
      setTimeout(() => setCopiedEmail(false), 2200)
    } catch {
      window.prompt('Copy email address:', PROFILE.email)
    }
  }, [])

  // Keyboard shortcut Ctrl/Cmd + K for Command Palette & pause Lenis while open
  useEffect(() => {
    setLenisPaused(cmdOpen)
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdOpen((v) => !v)
      } else if (e.key === 'Escape') {
        setCmdOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      setLenisPaused(false)
    }
  }, [cmdOpen])

  // Global scroll progress bar — ref-driven (zero React re-renders during scroll)
  useEffect(() => {
    return subscribeScroll(({ progress }) => {
      if (scrollBarRef.current) {
        scrollBarRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, progress || 0))})`
      }
    })
  }, [])

  // Play / pause looping background videos — automatically pause off-screen videos to save mobile GPU/decoder
  useEffect(() => {
    const vids = Array.from(rootRef.current?.querySelectorAll('video') || [])
    if (!vids.length) return

    if (!videoPlaying) {
      vids.forEach((v) => v.pause())
      return
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const vid = entry.target
          if (entry.isIntersecting) vid.play().catch(() => {})
          else vid.pause()
        })
      },
      { threshold: 0.05 },
    )
    vids.forEach((v) => io.observe(v))

    return () => io.disconnect()
  }, [videoPlaying, activeServiceIdx])

  // Respect prefers-reduced-motion
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVideoPlaying(false)
    }
  }, [])

  // GSAP Pinned Horizontal Cinema Reel on Desktop + Section Reveals
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const ctx = gsap.context(() => {
      gsap.from('.v2-hero-anim', {
        y: 34,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        ease: 'power4.out',
        clearProps: 'transform,opacity',
      })

      const mm = gsap.matchMedia()
      mm.add('(min-width: 981px)', () => {
        const track = reelTrackRef.current
        const section = reelSectionRef.current
        if (!track || !section) return

        const getScrollDistance = () =>
          Math.max(0, track.scrollWidth - window.innerWidth + 80)

        gsap.to(track, {
          x: () => -getScrollDistance(),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${Math.max(800, getScrollDistance() * 1.1)}`,
            pin: true,
            scrub: 0.75,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (reelBarRef.current) {
                reelBarRef.current.style.transform = `scaleX(${Math.max(0.08, self.progress)})`
              }
            },
          },
        })
      })

      gsap.utils.toArray('.v2-reveal').forEach((el) => {
        gsap.from(el, {
          y: 36,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        })
      })
    }, rootRef)

    const onLoad = () => ScrollTrigger.refresh()
    window.addEventListener('load', onLoad)
    return () => {
      window.removeEventListener('load', onLoad)
      ctx.revert()
    }
  }, [])

  // Floating preview cursor follow on archive rows
  const handleArchiveMove = useCallback((e) => {
    if (!previewRef.current) return
    const x = Math.min(window.innerWidth - 320, e.clientX + 26)
    const y = Math.max(80, Math.min(window.innerHeight - 220, e.clientY - 96))
    previewRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(1)`
  }, [])

  // Spotlight radial sheen tracking on capability cards
  const handleSpotMove = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`)
  }, [])

  const commandItems = useMemo(() => {
    const nav = [
      { id: 'v2-reel', label: 'Project Cinema Reel', type: 'Section', action: () => scrollTo('v2-reel') },
      { id: 'v2-services', label: 'Interactive Services', type: 'Section', action: () => scrollTo('v2-services') },
      { id: 'v2-archive', label: 'Full Project Archive', type: 'Section', action: () => scrollTo('v2-archive') },
      { id: 'v2-career', label: 'Experience & Toolkit', type: 'Section', action: () => scrollTo('v2-career') },
      { id: 'v2-contact', label: 'Contact Studio', type: 'Section', action: () => scrollTo('v2-contact') },
      { id: 'copy-email', label: `Copy Email (${PROFILE.email})`, type: 'Action', action: () => { handleCopyEmail(); setCmdOpen(false) } },
      { id: 'resume', label: 'Download Resume PDF', type: 'Action', action: () => { window.open(PROFILE.resumeUrl, '_blank'); setCmdOpen(false) } },
    ]
    const proj = PROJECTS.map((p) => ({
      id: `proj-${p.id}`,
      label: p.title,
      type: `Project · ${p.category}`,
      action: () => { setSelectedProject(p); setCmdOpen(false) },
    }))
    const all = [...nav, ...proj]
    if (!cmdQuery.trim()) return all
    const q = cmdQuery.toLowerCase()
    return all.filter((i) => i.label.toLowerCase().includes(q) || i.type.toLowerCase().includes(q))
  }, [cmdQuery, handleCopyEmail, scrollTo])

  const activeExp = EXPERIENCE.find((e) => e.id === activeExpId) || EXPERIENCE[0]
  const activeService = SERVICES[activeServiceIdx] || SERVICES[0]

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    setIsSubmitting(true)
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 12000)
    try {
      const response = await fetch(`https://formsubmit.co/ajax/${PROFILE.email}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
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
        setFormError(result.message || 'Could not send message. Please email me directly.')
      }
    } catch (err) {
      clearTimeout(timeoutId)
      setFormError(
        err.name === 'AbortError'
          ? 'Request timed out. Please email me directly.'
          : 'Network error. Please email me directly at vigneshsankar532@gmail.com.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div ref={rootRef} className="v2-root">
      <div className="grain-overlay" aria-hidden="true" />
      <CustomCursor />

      <div className="v2-progress-rail" aria-hidden="true">
        <div
          className="v2-progress-rail__fill"
          ref={scrollBarRef}
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* ══════════════ FLOATING GLASS HEADER ══════════════ */}
      <header className="v2-header">
        <button type="button" className="v2-brand" onClick={() => scrollTo('v2-hero')}>
          <BrandMark size={34} />
          <span className="v2-brand__text">
            <span className="v2-brand__name">VIGNESH SANKAR</span>
            <span className="v2-brand__meta">MEKARK · PRESENT</span>
          </span>
        </button>

        <nav className="v2-nav" aria-label="Primary navigation">
          <button type="button" onClick={() => scrollTo('v2-reel')}>Reel</button>
          <button type="button" onClick={() => scrollTo('v2-services')}>Services</button>
          <button type="button" onClick={() => scrollTo('v2-archive')}>Archive</button>
          <button type="button" onClick={() => scrollTo('v2-career')}>Career</button>
          <button type="button" onClick={() => scrollTo('v2-contact')}>Contact</button>
        </nav>

        <div className="v2-header-actions">
          <button
            type="button"
            className="v2-pill-btn v2-pill-btn--hide-xs"
            onClick={() => setCmdOpen(true)}
            data-cursor="⌘K"
          >
            <SearchIcon size={12} />
            <span>Ctrl+K</span>
          </button>
          <button
            type="button"
            className="v2-pill-btn v2-pill-btn--accent"
            onClick={() => scrollTo('v2-contact')}
            data-cursor="HIRE"
          >
            Hire
            <ArrowUpRightIcon size={12} />
          </button>
        </div>
      </header>

      <main>
        {/* ══════════════ 01 · FULL-BLEED VIDEO HERO ══════════════ */}
        <section id="v2-hero" className="v2-hero">
          <div className="v2-video-bg" aria-hidden="true">
            <video
              src={MEDIA.heroVideo}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              poster={MEDIA.archDark}
            />
            <div className="v2-video-scrim" />
          </div>

          <div className="v2-hero-grid">
            <div>
              <span className="v2-live-badge v2-hero-anim">
                <i aria-hidden="true" />
                Currently Working · Fullstack Developer @ Mekark
              </span>

              <h1 className="v2-hero-title v2-hero-anim">
                <span>Vignesh</span>
                <span className="serif-italic">Sankar</span>
              </h1>

              <p className="v2-hero-sub v2-hero-anim">
                Software Engineer with <strong>2+ years of experience</strong>—building
                conversion-oriented web experiences at <strong>Mekark</strong>, and previously
                shipping <strong>KLogic</strong>, API/query optimization, marketplace integrations &amp;
                <strong> MCP-based AI features</strong> at <strong>Namlabs</strong>.
              </p>

              <div className="v2-hero-ctas v2-hero-anim">
                <button
                  type="button"
                  className="btn-solid"
                  onClick={() => scrollTo('v2-reel')}
                  data-cursor="WATCH"
                >
                  <span>Explore Cinema Reel</span>
                  <ArrowUpRightIcon size={16} />
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setCmdOpen(true)}
                  data-cursor="CMD"
                >
                  <SearchIcon size={15} />
                  <span>Command Menu</span>
                </button>
              </div>
            </div>

            <Tilt
              tiltMaxAngleX={6}
              tiltMaxAngleY={6}
              scale={1.02}
              transitionSpeed={1600}
              className="v2-hero-card-tilt v2-hero-anim"
            >
              <div className="v2-portrait-card" data-cursor="TILT">
                {PROFILE.portraits.map((p, idx) => (
                  <img
                    key={p.id}
                    src={p.src}
                    alt={p.alt}
                    className={idx === portraitIdx ? 'is-active' : ''}
                  />
                ))}
                <div className="v2-portrait-card__hud">
                  <div>
                    <strong>{PROFILE.name}</strong>
                  </div>
                  <div className="v2-frame-dots" role="group" aria-label="Switch portrait">
                    {PROFILE.portraits.map((p, idx) => (
                      <button
                        key={p.id}
                        type="button"
                        className={idx === portraitIdx ? 'is-active' : ''}
                        onClick={() => setPortraitIdx(idx)}
                        aria-pressed={idx === portraitIdx}
                      >
                        {idx + 1}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </Tilt>
          </div>

          <div className="v2-hero-foot v2-hero-anim">
            <span className="hero-live-chip">
              <i aria-hidden="true" />
              Available for Freelance
            </span>
            <button
              type="button"
              className="v2-pill-btn"
              onClick={() => setVideoPlaying((p) => !p)}
              data-cursor={videoPlaying ? 'PAUSE' : 'PLAY'}
            >
              {videoPlaying ? <PauseIcon size={12} /> : <PlayIcon size={12} />}
              <span>{videoPlaying ? 'Pause Reel' : 'Play Reel'}</span>
            </button>
            <span className="mono-tag">SCROLL TO ENTER ↓</span>
          </div>
        </section>

        {/* ══════════════ 02 · PINNED HORIZONTAL CINEMA REEL ══════════════ */}
        <section id="v2-reel" ref={reelSectionRef} className="v2-reel-section">
          <div className="v2-reel-pin">
            <div className="v2-reel-header">
              <div>
                <span className="eyebrow">01 / Horizontal Cinema Reel</span>
                <h2 className="v2-reel-title">
                  Selected <span className="serif-italic">productions.</span>
                </h2>
              </div>
              <span className="mono-tag">
                {reelProjects.length} REAL SCREENSHOTS &amp; CASE STUDIES · CLICK ANY FRAME
              </span>
            </div>

            <div className="v2-reel-scroll-wrap">
              <div ref={reelTrackRef} className="v2-reel-track">
                {reelProjects.map((project) => (
                  <article key={project.id} className="v2-reel-card" data-cursor="OPEN ↗">
                    <button
                      type="button"
                      className="v2-reel-card__media"
                      onClick={() => setSelectedProject(project)}
                      aria-label={`Open ${project.title}`}
                    >
                      <img
                        src={project.image}
                        alt={`${project.title} preview`}
                        loading="lazy"
                        style={project.objectPosition ? { objectPosition: project.objectPosition } : undefined}
                      />
                      <span
                        className={`media-badge ${project.isLiveShot || project.mediaLabel ? 'media-badge--live' : ''}`}
                      >
                        {project.mediaLabel || (project.isLiveShot ? 'Live Site' : 'Preview')}
                      </span>
                    </button>
                    <div className="v2-reel-card__body">
                      <div className="v2-reel-card__meta">
                        <span className="mono-tag">FRAME // {project.index}</span>
                        <span className="mono-pill">
                          {project.category} · {project.year}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="v2-reel-card__title"
                        onClick={() => setSelectedProject(project)}
                      >
                        <span>{project.title}</span>
                        <ArrowUpRightIcon size={18} />
                      </button>
                      <p className="v2-reel-card__desc">{project.tagline}</p>
                      <div className="v2-reel-card__foot">
                        <div className="chip-row">
                          {project.tech.slice(0, 3).map((t) => (
                            <span key={t} className="tech-chip">
                              {t}
                            </span>
                          ))}
                        </div>
                        {project.live && (
                          <a
                            href={project.live}
                            target="_blank"
                            rel="noreferrer"
                            className="card-quick-link"
                          >
                            Live <ArrowUpRightIcon size={12} />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className="v2-reel-meter" aria-hidden="true">
              <span className="mono-tag">01</span>
              <div className="v2-reel-meter__bar">
                <div
                  className="v2-reel-meter__fill"
                  ref={reelBarRef}
                  style={{ transform: 'scaleX(0.08)' }}
                />
              </div>
              <span className="mono-tag">{String(reelProjects.length).padStart(2, '0')}</span>
            </div>
          </div>
        </section>

        {/* ══════════════ 03 · VIDEO-SWAPPING SERVICES STUDIO ══════════════ */}
        <section id="v2-services" className="v2-video-section">
          <div className="v2-video-bg" aria-hidden="true">
            <video
              key={activeService.video}
              src={activeService.video}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster={MEDIA.archDark}
            />
            <div className="v2-video-scrim" />
          </div>

          <div className="container v2-reveal">
            <div className="section-head" style={{ position: 'relative', zIndex: 2 }}>
              <div>
                <span className="eyebrow">02 / Dynamic Capabilities</span>
                <h2 className="section-title">
                  Hover to switch the <span className="serif-italic">reel.</span>
                </h2>
              </div>
              <p className="section-sub">
                From flagship client websites to Go &amp; Node.js SaaS backends and AI automation
                pipelines.
              </p>
            </div>

            <div className="v2-services-grid">
              {SERVICES.map((svc, idx) => (
                <div
                  key={svc.id}
                  role="button"
                  tabIndex={0}
                  className={`v2-spot-card ${idx === activeServiceIdx ? 'is-active' : ''}`}
                  onMouseEnter={() => setActiveServiceIdx(idx)}
                  onMouseMove={handleSpotMove}
                  onFocus={() => setActiveServiceIdx(idx)}
                  onClick={() => {
                    setActiveServiceIdx(idx)
                    setInquiryScope(svc.inquiryLabel)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setActiveServiceIdx(idx)
                    }
                  }}
                  data-cursor="SWITCH"
                >
                  <span className="v2-spot-card__idx">{svc.index}</span>
                  <h3>{svc.title}</h3>
                  <p>{svc.description}</p>
                  <ul>
                    {svc.deliverables.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                  <div className="v2-spot-card__foot">
                    <span className="mono-tag">{svc.timeline}</span>
                    <button
                      type="button"
                      className="btn-ghost-link"
                      onClick={(e) => {
                        e.stopPropagation()
                        setInquiryScope(svc.inquiryLabel)
                        scrollTo('v2-contact')
                      }}
                    >
                      Book Scope <ArrowUpRightIcon size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════════ 04 · FLOATING PREVIEW ARCHIVE INDEX ══════════════ */}
        <section id="v2-archive" className="v2-index-section">
          <div className="container v2-reveal">
            <div className="archive-head">
              <div>
                <span className="eyebrow">03 / Complete Index</span>
                <h2 className="v2-reel-title">
                  All <span className="serif-italic">{PROJECTS.length} builds.</span>
                </h2>
              </div>
              <div className="filter-pills" role="group" aria-label="Filter projects">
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

            <div
              className="v2-index-list"
              onMouseMove={handleArchiveMove}
              onMouseLeave={() => setHoveredProject(null)}
            >
              {filteredArchive.map((project) => (
                <div
                  key={project.id}
                  className="v2-index-row"
                  onMouseEnter={() => setHoveredProject(project)}
                  data-cursor="INSPECT"
                >
                  <span className="mono-tag">{project.index}</span>
                  <button
                    type="button"
                    className="v2-index-title"
                    onClick={() => setSelectedProject(project)}
                  >
                    {project.title}
                  </button>
                  <span className="archive-tag v2-index-hide-sm">{project.tagline}</span>
                  <span className="archive-cat v2-index-hide-sm">{project.category}</span>
                  <div className="archive-links">
                    {project.github && (
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noreferrer"
                        className="archive-icon-link"
                        aria-label={`${project.title} GitHub`}
                      >
                        <GitHubIcon size={14} />
                      </a>
                    )}
                    {project.live && (
                      <a
                        href={project.live}
                        target="_blank"
                        rel="noreferrer"
                        className="archive-icon-link"
                        aria-label={`${project.title} Live Site`}
                      >
                        <ArrowUpRightIcon size={14} />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            ref={previewRef}
            className={`v2-float-preview ${hoveredProject ? 'is-open' : ''}`}
            aria-hidden="true"
          >
            {hoveredProject && (
              <img
                src={hoveredProject.image}
                alt=""
                style={
                  hoveredProject.objectPosition
                    ? { objectPosition: hoveredProject.objectPosition }
                    : undefined
                }
              />
            )}
          </div>
        </section>

        {/* ══════════════ 05 · CAREER & TOOLKIT OVER INK FLOW VIDEO ══════════════ */}
        <section id="v2-career" className="v2-career-section">
          <div className="v2-video-bg" aria-hidden="true">
            <video
              src={MEDIA.inkVideo}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster={MEDIA.archDark}
            />
            <div className="v2-video-scrim" />
          </div>

          <div className="container v2-reveal">
            <div className="section-head" style={{ position: 'relative', zIndex: 2 }}>
              <div>
                <span className="eyebrow">04 / Experience &amp; Toolkit</span>
                <h2 className="section-title">
                  Currently shipping at <span className="serif-italic">Mekark.</span>
                </h2>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <a
                  href={PROFILE.resumeUrl}
                  download="Vignesh_Sankar_Resume.pdf"
                  className="btn-solid"
                >
                  <DownloadIcon size={15} />
                  <span>Resume PDF</span>
                </a>
                <a href={PROFILE.resumeUrl} target="_blank" rel="noreferrer" className="btn-outline">
                  <span>Open</span>
                  <ArrowUpRightIcon size={14} />
                </a>
              </div>
            </div>

            <div className="v2-career-grid">
              <div className="v2-role-tabs" role="tablist" aria-label="Career chapters">
                {EXPERIENCE.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={item.id === activeExpId}
                    className={`v2-role-tab ${item.id === activeExpId ? 'is-active' : ''}`}
                    onClick={() => setActiveExpId(item.id)}
                  >
                    <strong>
                      {item.company} — {item.role}
                    </strong>
                    <span>
                      {item.period} {item.isCurrent ? '· CURRENT' : ''}
                    </span>
                  </button>
                ))}
              </div>

              <div className="v2-role-panel" role="tabpanel">
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                  <span className="mono-pill">
                    {activeExp.isCurrent ? 'CURRENT · FULL-TIME' : activeExp.type}
                  </span>
                  <span className="mono-tag">{activeExp.period}</span>
                </div>
                <h3>
                  {activeExp.role} · {activeExp.company}
                </h3>
                <p style={{ color: '#c8c2b7' }}>{activeExp.summary}</p>
                <ul>
                  {activeExp.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                <div className="chip-row">
                  {activeExp.stack.map((t) => (
                    <span key={t} className="tech-chip">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="v2-toolkit-wrap">
              <div className="toolkit-grid">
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
          </div>
        </section>

        {/* ══════════════ 06 · UNIFIED CONTACT + FOOTER STAGE ══════════════ */}
        <div className="closing-stage">
          <div className="closing-bg-wrap" aria-hidden="true">
            <img src={MEDIA.contactBg} alt="" className="closing-backdrop-img" loading="lazy" />
            <div className="closing-backdrop-scrim" />
          </div>

          <section id="v2-contact" className="chapter contact-chapter">
            <div className="container">
            <div className="contact-grid v2-reveal">
              <div>
                <span className="eyebrow">05 / Start a Conversation</span>
                <h2 className="section-title" style={{ marginTop: 14 }}>
                  Let&apos;s build something <span className="serif-italic">iconic.</span>
                </h2>
                <p className="section-sub" style={{ marginTop: 16 }}>
                  Available for select freelance builds, product collaborations, and high-growth
                  engineering roles.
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
                        <span className="contact-channel__label">Phone</span>
                        <span className="contact-channel__value">{PROFILE.phone}</span>
                      </span>
                    </span>
                    <ArrowUpRightIcon size={16} />
                  </a>
                  <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="contact-channel">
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
                  <a href={PROFILE.github} target="_blank" rel="noreferrer" className="contact-channel">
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
                  <a href={PROFILE.instagram} target="_blank" rel="noreferrer" className="contact-channel">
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
                  <a href={PROFILE.buymeacoffee} target="_blank" rel="noreferrer" className="contact-channel">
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
                      Thanks for reaching out about <strong>{inquiryScope}</strong>. I&apos;ll reply
                      within 24 hours.
                    </p>
                    <button type="button" className="btn-outline" onClick={() => setFormSent(false)}>
                      Send Another
                    </button>
                  </div>
                ) : (
                  <form className="inquiry-form" onSubmit={handleSubmit}>
                    <div>
                      <span className="field-label">01 // Scope</span>
                      <div className="scope-pills">
                        {INQUIRY_SCOPES.map((s) => (
                          <button
                            key={s}
                            type="button"
                            className={`scope-pill ${inquiryScope === s ? 'is-active' : ''}`}
                            onClick={() => setInquiryScope(s)}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                    {inquiryScope !== 'Full-Time Role' && (
                      <div>
                        <span className="field-label">02 // Budget</span>
                        <div className="scope-pills">
                          {BUDGET_TIERS.map((b) => (
                            <button
                              key={b}
                              type="button"
                              className={`scope-pill ${budget === b ? 'is-active' : ''}`}
                              onClick={() => setBudget(b)}
                            >
                              {b}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="form-row-2">
                      <div>
                        <label htmlFor="v2-name" className="field-label">Name</label>
                        <input
                          id="v2-name"
                          className="field-input"
                          type="text"
                          required
                          placeholder="Alex Rivera"
                          value={formState.name}
                          onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                          disabled={isSubmitting}
                        />
                      </div>
                      <div>
                        <label htmlFor="v2-email" className="field-label">Email</label>
                        <input
                          id="v2-email"
                          className="field-input"
                          type="email"
                          required
                          placeholder="alex@company.com"
                          value={formState.email}
                          onChange={(e) => setFormState((s) => ({ ...s, email: e.target.value }))}
                          disabled={isSubmitting}
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="v2-msg" className="field-label">Message</label>
                      <textarea
                        id="v2-msg"
                        className="field-textarea"
                        required
                        placeholder="Share project details, timeline, or role info..."
                        value={formState.message}
                        onChange={(e) => setFormState((s) => ({ ...s, message: e.target.value }))}
                        disabled={isSubmitting}
                      />
                    </div>
                    {formError && <p className="form-error">{formError}</p>}
                    <button type="submit" className="btn-solid" disabled={isSubmitting}>
                      <span>{isSubmitting ? 'Sending...' : 'Send Brief'}</span>
                      <ArrowUpRightIcon size={16} />
                    </button>
                  </form>
                )}
              </div>
            </div>
            </div>
          </section>

          <footer className="site-footer">
            <div className="footer-inner">
              <div className="footer-cta-row">
                <div className="footer-wordmark">
                  LET&apos;S <span className="serif-italic">build.</span>
                </div>
                <button
                  type="button"
                  className="footer-orb-btn"
                  onClick={() => scrollTo('v2-contact')}
                  data-cursor="START"
                >
                  <ArrowUpRightIcon size={22} />
                  <span>Hire Me</span>
                </button>
              </div>
              <div className="footer-bottom">
                <span className="mono-tag">© 2026 {PROFILE.name} · Currently at Mekark, Chennai</span>
                <div className="footer-links">
                  <a href={PROFILE.github} target="_blank" rel="noreferrer">GitHub</a>
                  <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
                  <a href={PROFILE.resumeUrl} download="Vignesh_Sankar_Resume.pdf">Resume PDF</a>
                  <button type="button" onClick={() => scrollTo('v2-hero')}>Top ↑</button>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </main>

      {/* ══════════════ COMMAND PALETTE MODAL ══════════════ */}
      {cmdOpen && (
        <div className="cmdk-backdrop" onClick={() => setCmdOpen(false)} role="dialog" aria-modal="true" aria-label="Command palette">
          <div className="cmdk-box" onClick={(e) => e.stopPropagation()}>
            <div className="cmdk-input-row">
              <SearchIcon size={16} />
              <input
                type="text"
                autoFocus
                placeholder="Jump to a project, section, or resume..."
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
              />
              <button type="button" onClick={() => setCmdOpen(false)} aria-label="Close command menu">
                <CloseIcon size={16} />
              </button>
            </div>
            <div className="cmdk-list">
              {commandItems.map((item) => (
                <button key={item.id} type="button" className="cmdk-item" onClick={item.action}>
                  <span>
                    <strong>{item.label}</strong>
                    <small>{item.type}</small>
                  </span>
                  <ArrowUpRightIcon size={14} />
                </button>
              ))}
              {commandItems.length === 0 && (
                <p className="mono-tag" style={{ padding: 16 }}>No matches found.</p>
              )}
            </div>
          </div>
        </div>
      )}

      <FloatingDock />
      <CaseStudyModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onInquire={(title) => {
          setInquiryScope('Freelance Web / UI')
          setFormState((s) => ({
            ...s,
            message: s.message || `Interested in building something similar to ${title}.`,
          }))
          scrollTo('v2-contact')
        }}
      />
    </div>
  )
}
