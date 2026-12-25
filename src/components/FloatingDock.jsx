import { useEffect, useRef, useState } from 'react'
import { PROFILE } from '../data/portfolioData'
import { refreshScrollMetrics, scrollToElement, subscribeScroll } from '../hooks/useLenis'
import { ArrowUpIcon, PhoneIcon, WhatsAppIcon } from './Icons'

const WA_MESSAGE = encodeURIComponent(
  "Hi Vignesh, I checked out your portfolio and I'd love to discuss a project or opportunity.",
)

const RADIUS = 20
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export default function FloatingDock() {
  const circleRef = useRef(null)
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    const apply = ({ scroll, progress }) => {
      const clamped = Math.min(1, Math.max(0, progress || 0))
      if (circleRef.current) {
        circleRef.current.style.strokeDashoffset = `${CIRCUMFERENCE * (1 - clamped)}`
      }
      const nextShow = scroll > 260
      setShowTop((prev) => (prev === nextShow ? prev : nextShow))
    }

    const unsubscribe = subscribeScroll(apply)
    const onReady = () => refreshScrollMetrics()

    window.addEventListener('load', onReady)
    window.addEventListener('pageshow', onReady)
    window.addEventListener('resize', onReady, { passive: true })
    document.addEventListener('visibilitychange', onReady)

    const t1 = setTimeout(onReady, 180)
    const t2 = setTimeout(onReady, 900)

    return () => {
      unsubscribe()
      clearTimeout(t1)
      clearTimeout(t2)
      window.removeEventListener('load', onReady)
      window.removeEventListener('pageshow', onReady)
      window.removeEventListener('resize', onReady)
      document.removeEventListener('visibilitychange', onReady)
    }
  }, [])

  const waHref = `https://wa.me/91${PROFILE.phoneRaw}?text=${WA_MESSAGE}`
  const telHref = `tel:+91${PROFILE.phoneRaw}`

  return (
    <div className="floating-dock" aria-label="Quick contact and navigation">
      <a
        href={waHref}
        target="_blank"
        rel="noreferrer"
        className="dock-btn dock-btn--whatsapp"
        aria-label={`Chat on WhatsApp (${PROFILE.phone})`}
        title={`WhatsApp ${PROFILE.phone}`}
        data-cursor="CHAT"
      >
        <span className="dock-btn__tip">WhatsApp</span>
        <WhatsAppIcon size={18} />
      </a>

      <a
        href={telHref}
        className="dock-btn dock-btn--call"
        aria-label={`Call ${PROFILE.phone}`}
        title={`Call ${PROFILE.phone}`}
        data-cursor="CALL"
      >
        <span className="dock-btn__tip">Call {PROFILE.phone}</span>
        <PhoneIcon size={17} />
      </a>

      <button
        type="button"
        onClick={() => scrollToElement(0)}
        className={`dock-btn dock-btn--top ${showTop ? 'is-visible' : ''}`}
        aria-label="Scroll to top"
        title="Back to top"
        data-cursor="TOP"
      >
        <span className="dock-btn__tip">Top</span>
        <svg className="dock-progress" viewBox="0 0 46 46" aria-hidden="true">
          <circle cx="23" cy="23" r={RADIUS} className="dock-progress__track" />
          <circle
            ref={circleRef}
            cx="23"
            cy="23"
            r={RADIUS}
            className="dock-progress__fill"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE}
          />
        </svg>
        <ArrowUpIcon size={16} />
      </button>
    </div>
  )
}
