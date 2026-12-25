import { useId } from 'react'

export default function ProjectMockup({ variant = 'observability' }) {
  const uid = useId()
  const obsGradId = `obsFill-${uid}`

  if (variant === 'observability') {
    return (
      <div className="mockup mockup--obs" aria-hidden="true">
        <div className="mockup__scanline" />
        <div className="mockup__bar">
          <span className="mockup__dots">
            <i />
            <i />
            <i />
          </span>
          <span className="mockup__tag">TRACE // P99: 18ms</span>
        </div>
        <svg viewBox="0 0 320 130" className="mockup__svg">
          <defs>
            <linearGradient id={obsGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff4d29" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#ff4d29" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <g stroke="rgba(244,240,232,0.08)" strokeWidth="1">
            <line x1="0" y1="30" x2="320" y2="30" />
            <line x1="0" y1="65" x2="320" y2="65" />
            <line x1="0" y1="100" x2="320" y2="100" />
            <line x1="80" y1="0" x2="80" y2="130" />
            <line x1="160" y1="0" x2="160" y2="130" />
            <line x1="240" y1="0" x2="240" y2="130" />
          </g>
          <path
            d="M0,96 C32,92 48,74 78,78 C108,82 126,38 156,42 C186,46 204,64 234,32 C264,12 290,28 320,20 L320,130 L0,130 Z"
            fill={`url(#${obsGradId})`}
          />
          <path
            className="mockup__trace-line"
            d="M0,96 C32,92 48,74 78,78 C108,82 126,38 156,42 C186,46 204,64 234,32 C264,12 290,28 320,20"
            fill="none"
            stroke="#ff4d29"
            strokeWidth="2.4"
          />
          <path
            d="M0,108 C42,102 88,96 128,88 C172,80 220,76 268,66 C292,62 308,58 320,56"
            fill="none"
            stroke="rgba(214,226,238,0.45)"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <circle cx="156" cy="42" r="4" fill="#f4f0e8" />
          <circle cx="234" cy="32" r="4.5" fill="#ff4d29" />
          <circle className="mockup__pulse-ring" cx="234" cy="32" r="10" fill="none" stroke="#ff4d29" />
        </svg>
        <div className="mockup__footer">
          <span>ERR 0.02%</span>
          <span>TURBOREPO MONOREPO</span>
          <span className="mockup__live-pill">LIVE</span>
        </div>
      </div>
    )
  }

  if (variant === 'blueprint') {
    return (
      <div className="mockup mockup--blueprint" aria-hidden="true">
        <div className="mockup__bar">
          <span className="mockup__tag">PHASE 04 // SUPERSTRUCTURE</span>
          <span className="mockup__tag">SCROLL 82%</span>
        </div>
        <svg viewBox="0 0 320 130" className="mockup__svg">
          <g stroke="rgba(214,226,238,0.16)" strokeWidth="1" fill="none">
            <rect x="48" y="24" width="224" height="86" />
            <line x1="48" y1="52" x2="272" y2="52" />
            <line x1="48" y1="80" x2="272" y2="80" />
            <line x1="104" y1="24" x2="104" y2="110" />
            <line x1="160" y1="24" x2="160" y2="110" />
            <line x1="216" y1="24" x2="216" y2="110" />
            <line x1="48" y1="110" x2="104" y2="80" strokeDasharray="3 3" />
            <line x1="272" y1="110" x2="216" y2="80" strokeDasharray="3 3" />
          </g>
          <path
            className="mockup__draw-path"
            d="M48,110 L48,44 L160,18 L272,44 L272,110"
            fill="none"
            stroke="#ff4d29"
            strokeWidth="2.2"
          />
          <line x1="24" y1="110" x2="296" y2="110" stroke="#f4f0e8" strokeWidth="1.5" />
          <line x1="160" y1="18" x2="160" y2="110" stroke="#ff4d29" strokeOpacity="0.45" strokeDasharray="3 4" />
          <circle cx="160" cy="18" r="4" fill="#ff4d29" />
          <circle cx="48" cy="44" r="3" fill="#f4f0e8" />
          <circle cx="272" cy="44" r="3" fill="#f4f0e8" />
        </svg>
        <div className="mockup__footer">
          <span>STAGE: STEEL FRAME</span>
          <span>ELEV. +24.5M</span>
          <span>60 FPS SCRUB</span>
        </div>
      </div>
    )
  }

  if (variant === 'scraper') {
    return (
      <div className="mockup mockup--scraper" aria-hidden="true">
        <div className="mockup__bar">
          <span className="mockup__tag">QUEUE // 10 MODES</span>
          <span className="mockup__tag mockup__tag--live">ASYNC ACTIVE</span>
        </div>
        <div className="mockup__pipeline">
          <div className="pipe-node">
            <small>01</small>
            PLAYWRIGHT
          </div>
          <div className="pipe-line"><span /></div>
          <div className="pipe-node pipe-node--accent">
            <small>02</small>
            FASTAPI
          </div>
          <div className="pipe-line"><span /></div>
          <div className="pipe-node">
            <small>03</small>
            LLM JSON
          </div>
        </div>
        <div className="mockup__code">
          <code>{`{ "status": 200, "nodes": 48, "schema": "verified" }`}</code>
        </div>
        <div className="mockup__footer">
          <span>RBAC AUTH</span>
          <span>NEXT.JS 15 DASH</span>
        </div>
      </div>
    )
  }

  if (variant === 'motion') {
    return (
      <div className="mockup mockup--motion" aria-hidden="true">
        <div className="mockup__bar">
          <span className="mockup__tag">SPRING // DAMPING 24</span>
          <span className="mockup__tag">FRAMER + NEXT</span>
        </div>
        <div className="motion-stage">
          <div className="motion-grid-bg" />
          <div className="motion-orb motion-orb--back" />
          <div className="motion-card">
            <span className="motion-card__kicker">STIFFNESS 320 · MASS 0.9</span>
            <strong>INTERACTIVE PRIMITIVE</strong>
            <div className="motion-card__track"><i /></div>
          </div>
        </div>
        <div className="mockup__footer">
          <span>SPRING PHYSICS</span>
          <span>GPU COMPOSITED</span>
        </div>
      </div>
    )
  }

  if (variant === 'domain') {
    return (
      <div className="mockup mockup--domain" aria-hidden="true">
        <div className="mockup__bar">
          <span className="mockup__tag">ASN // AS13335</span>
          <span className="mockup__tag mockup__tag--live">DNSSEC VALID</span>
        </div>
        <svg viewBox="0 0 320 124" className="mockup__svg">
          <circle cx="160" cy="62" r="48" fill="none" stroke="rgba(244,240,232,0.12)" strokeDasharray="4 4" />
          <circle className="mockup__radar-ring" cx="160" cy="62" r="30" fill="none" stroke="rgba(255,77,41,0.45)" />
          <circle cx="160" cy="62" r="6" fill="#ff4d29" />
          <line x1="160" y1="62" x2="236" y2="30" stroke="#d6e2ee" strokeWidth="1.2" strokeOpacity="0.6" />
          <line x1="160" y1="62" x2="88" y2="86" stroke="#d6e2ee" strokeWidth="1.2" strokeOpacity="0.6" />
          <line x1="160" y1="62" x2="238" y2="92" stroke="#d6e2ee" strokeWidth="1.2" strokeOpacity="0.6" />
          <line x1="160" y1="62" x2="96" y2="34" stroke="#d6e2ee" strokeWidth="1.2" strokeOpacity="0.4" />
          <circle cx="236" cy="30" r="4" fill="#f4f0e8" />
          <circle cx="88" cy="86" r="4" fill="#f4f0e8" />
          <circle cx="238" cy="92" r="4" fill="#f4f0e8" />
          <circle cx="96" cy="34" r="3.5" fill="#d6e2ee" />
          <text x="244" y="33" fill="#b4afa6" fontSize="8" fontFamily="monospace">MX</text>
          <text x="66" y="89" fill="#b4afa6" fontSize="8" fontFamily="monospace">AAAA</text>
          <text x="246" y="95" fill="#b4afa6" fontSize="8" fontFamily="monospace">TXT</text>
          <text x="79" y="37" fill="#b4afa6" fontSize="8" fontFamily="monospace">NS</text>
        </svg>
        <div className="mockup__footer">
          <span>A · AAAA · MX · TXT</span>
          <span>WHOIS + GEO</span>
        </div>
      </div>
    )
  }

  return (
    <div className="mockup mockup--docgen" aria-hidden="true">
      <div className="mockup__bar">
        <span className="mockup__tag">LOCAL LLM // 0% CLOUD</span>
        <span className="mockup__tag mockup__tag--live">OFFLINE</span>
      </div>
      <div className="docgen-rows">
        <div className="docgen-row">
          <span>PDF CHUNK #04</span>
          <i className="docgen-bar docgen-bar--a" />
        </div>
        <div className="docgen-row">
          <span>VECTOR EMBED</span>
          <i className="docgen-bar docgen-bar--b" />
        </div>
        <div className="docgen-row docgen-row--active">
          <span>LOCAL ANSWER</span>
          <span>0.42s</span>
        </div>
      </div>
      <div className="mockup__footer">
        <span>NO API KEYS</span>
        <span>100% PRIVATE</span>
      </div>
    </div>
  )
}

