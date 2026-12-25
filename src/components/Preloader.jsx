import { useEffect, useRef, useState } from 'react'

const REEL_SLIDES = [
  { word: 'Remote.', img: '/media/loader/01-remote-nyc.webp' },
  { word: 'Connected.', img: '/media/loader/02-connected-tokyo.webp' },
  { word: 'Borderless.', img: '/media/loader/04-borderless-grid.webp' },
  { word: 'Worldwide.', img: '/media/loader/05-worldwide-earth.webp' },
  { word: 'Global.', img: '/media/loader/03-global-towers.webp' },
]

// Exact P-Q-R-S-T heartbeat waveform across a 1440×160 viewBox (baseline y = 80)
const ECG_WIDTH = 1440
const ECG_BASE_Y = 80
const ECG_POINTS = (() => {
  const pts = [[0, ECG_BASE_Y]]
  const beats = [
    { cx: 190, amp: 0.72 },
    { cx: 470, amp: 0.88 },
    { cx: 720, amp: 1.1 },
    { cx: 980, amp: 0.88 },
    { cx: 1250, amp: 0.72 },
  ]
  for (const { cx, amp } of beats) {
    pts.push(
      [cx - 56, ECG_BASE_Y],
      [cx - 42, ECG_BASE_Y - 10 * amp], // P wave up
      [cx - 28, ECG_BASE_Y],
      [cx - 16, ECG_BASE_Y],
      [cx - 8, ECG_BASE_Y + 14 * amp],  // Q dip
      [cx, ECG_BASE_Y - 56 * amp],      // R peak
      [cx + 10, ECG_BASE_Y + 28 * amp], // S trough
      [cx + 20, ECG_BASE_Y],
      [cx + 34, ECG_BASE_Y],
      [cx + 50, ECG_BASE_Y - 16 * amp], // T wave up
      [cx + 68, ECG_BASE_Y],
    )
  }
  pts.push([ECG_WIDTH, ECG_BASE_Y])
  return pts
})()

const ECG_PATH_D = ECG_POINTS.map(
  ([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y.toFixed(1)}`,
).join(' ')

function sampleEcgY(targetX) {
  if (targetX <= 0) return ECG_BASE_Y
  if (targetX >= ECG_WIDTH) return ECG_BASE_Y
  for (let i = 1; i < ECG_POINTS.length; i++) {
    const [x1, y1] = ECG_POINTS[i - 1]
    const [x2, y2] = ECG_POINTS[i]
    if (targetX <= x2) {
      const span = x2 - x1 || 1
      const t = (targetX - x1) / span
      return y1 + (y2 - y1) * t
    }
  }
  return ECG_BASE_Y
}

export default function Preloader({ onReveal, onComplete }) {
  const [activeIdx, setActiveIdx] = useState(0)
  const [phase, setPhase] = useState('loading') // 'loading' | 'split' | 'done'
  const onRevealRef = useRef(onReveal)
  const onCompleteRef = useRef(onComplete)
  const ecgRef = useRef(null)
  const clipRectRef = useRef(null)
  const headRef = useRef(null)
  const numRef = useRef(null)

  useEffect(() => {
    onRevealRef.current = onReveal
    onCompleteRef.current = onComplete
  }, [onReveal, onComplete])

  useEffect(() => {
    // Eagerly fetch & decode WebP bitmaps off the animation critical path
    REEL_SLIDES.forEach((slide) => {
      const pre = new Image()
      pre.decoding = 'async'
      pre.src = slide.img
      pre.decode?.().catch(() => {})
    })

    let cancelled = false
    let revealed = false
    let completed = false
    let ecgW = window.innerWidth
    let ecgH = ecgRef.current?.offsetHeight || 160

    const measure = () => {
      const el = ecgRef.current
      if (!el) return
      ecgW = el.offsetWidth || window.innerWidth
      ecgH = el.offsetHeight || 160
    }
    measure()
    window.addEventListener('resize', measure, { passive: true })

    // Direct DOM updates keep rAF locked at 60fps with zero React re-renders per frame
    const applyProgress = (pctFloat) => {
      const clamped = Math.min(100, Math.max(0, pctFloat))
      const displayNum = Math.round(clamped)
      const headX = (clamped / 100) * ECG_WIDTH
      const headY = sampleEcgY(headX)

      if (numRef.current) {
        const text = String(displayNum).padStart(2, '0')
        if (numRef.current.textContent !== text) numRef.current.textContent = text
      }
      if (clipRectRef.current) {
        clipRectRef.current.setAttribute('width', headX.toFixed(1))
      }
      if (headRef.current) {
        const px = (clamped / 100) * ecgW
        const py = (headY / 160) * ecgH
        headRef.current.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%)`
      }
    }

    const triggerReveal = () => {
      if (cancelled || revealed) return
      revealed = true
      setPhase('split')
      onRevealRef.current?.()
    }

    const triggerDone = () => {
      if (cancelled || completed) return
      completed = true
      applyProgress(100)
      setActiveIdx(REEL_SLIDES.length - 1)
      setPhase('done')
      onCompleteRef.current?.()
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      triggerReveal()
      triggerDone()
      return () => {
        cancelled = true
        window.removeEventListener('resize', measure)
      }
    }

    let rafId
    let splitTimer
    let doneTimer
    let start = null
    let lastSlide = -1
    const duration = 2050

    applyProgress(0)

    const finishLoading = () => {
      if (cancelled || revealed) return
      applyProgress(100)
      setActiveIdx(REEL_SLIDES.length - 1)
      splitTimer = setTimeout(() => {
        if (cancelled) return
        triggerReveal()
        doneTimer = setTimeout(() => {
          triggerDone()
        }, 620)
      }, 120)
    }

    const tick = (now) => {
      if (cancelled) return
      if (start === null) start = now
      const elapsed = Math.max(0, now - start)
      const t = Math.min(1, Math.max(0, elapsed / duration))

      // Smooth eased counter + linear equal-beat slide index
      const eased = 1 - Math.pow(1 - t, 1.85)
      applyProgress(eased * 100)

      const nextSlide = Math.min(
        REEL_SLIDES.length - 1,
        Math.max(0, Math.floor(t * REEL_SLIDES.length)),
      )
      if (nextSlide !== lastSlide) {
        lastSlide = nextSlide
        setActiveIdx(nextSlide)
      }

      if (t < 1) {
        rafId = requestAnimationFrame(tick)
      } else {
        finishLoading()
      }
    }

    // Safety fallback if requestAnimationFrame is throttled (e.g. background tab)
    const fallbackTimer = setTimeout(() => {
      triggerReveal()
      doneTimer = setTimeout(triggerDone, 620)
    }, duration + 1200)

    rafId = requestAnimationFrame(tick)
    return () => {
      cancelled = true
      window.removeEventListener('resize', measure)
      if (rafId) cancelAnimationFrame(rafId)
      if (splitTimer) clearTimeout(splitTimer)
      if (doneTimer) clearTimeout(doneTimer)
      clearTimeout(fallbackTimer)
    }
  }, [])

  if (phase === 'done') return null

  const safeSlideIdx = Math.min(REEL_SLIDES.length - 1, Math.max(0, activeIdx))
  const activeSlide = REEL_SLIDES[safeSlideIdx] || REEL_SLIDES[0]

  return (
    <div
      className={`cinema-loader ${phase === 'split' ? 'is-splitting' : ''}`}
      aria-hidden="true"
    >
      {/* Top Split Door */}
      <div className="cinema-loader__door cinema-loader__door--top">
        <div className="cinema-loader__backdrop">
          {REEL_SLIDES.map((slide, idx) => (
            <img
              key={slide.img}
              src={slide.img}
              alt=""
              decoding="async"
              className={`cinema-loader__slide ${idx === activeIdx ? 'is-active' : ''}`}
            />
          ))}
          <div className="cinema-loader__scrim" />
        </div>

        <div className="cinema-loader__brand">
          <span>VIGNESH SANKAR</span>
          <span className="cinema-loader__word" key={activeIdx}>
            {activeSlide.word}
          </span>
        </div>
      </div>

      {/* Bottom Split Door (shares cached bitmaps, zero duplicate video decode) */}
      <div className="cinema-loader__door cinema-loader__door--bottom">
        <div className="cinema-loader__backdrop cinema-loader__backdrop--bottom">
          {REEL_SLIDES.map((slide, idx) => (
            <img
              key={slide.img}
              src={slide.img}
              alt=""
              decoding="async"
              className={`cinema-loader__slide ${idx === activeIdx ? 'is-active' : ''}`}
            />
          ))}
          <div className="cinema-loader__scrim" />
        </div>

        <div className="cinema-loader__bottom-meta">
          <span>CHENNAI → WORLDWIDE</span>
          <span>PROJECTS · ANYWHERE ON EARTH</span>
        </div>
      </div>

      {/* Live ECG heartbeat signal line sweeping left → right (ref-driven for 60fps) */}
      <div ref={ecgRef} className="cinema-loader__ecg">
        <svg
          className="cinema-loader__ecg-svg"
          viewBox={`0 0 ${ECG_WIDTH} 160`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="ecgSignalGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(255, 90, 47, 0.12)" />
              <stop offset="35%" stopColor="#ff4d29" />
              <stop offset="78%" stopColor="#ffb85c" />
              <stop offset="100%" stopColor="#fff8eb" />
            </linearGradient>
            <clipPath id="ecgRevealClip">
              <rect ref={clipRectRef} x="0" y="0" width="0" height="160" />
            </clipPath>
          </defs>

          {/* Subtle waiting ECG track */}
          <path
            d={ECG_PATH_D}
            fill="none"
            className="cinema-loader__ecg-track"
            vectorEffect="non-scaling-stroke"
          />

          {/* Layered neon glow strokes (zero blur filter repaints per frame) */}
          <g clipPath="url(#ecgRevealClip)">
            <path
              d={ECG_PATH_D}
              fill="none"
              className="cinema-loader__ecg-glow-wide"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={ECG_PATH_D}
              fill="none"
              className="cinema-loader__ecg-glow"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={ECG_PATH_D}
              fill="none"
              stroke="url(#ecgSignalGrad)"
              className="cinema-loader__ecg-line"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        </svg>

        {/* Crisp circular pulse head riding exact ECG peak coordinates via GPU transform */}
        <span ref={headRef} className="cinema-loader__ecg-head" />
      </div>

      {/* Monumental centered serif counter with tight baseline % */}
      <div className="cinema-loader__counter">
        <div className="cinema-loader__readout">
          <span ref={numRef} className="cinema-loader__num">00</span>
          <span className="cinema-loader__pct">%</span>
        </div>
      </div>
    </div>
  )
}
