import { useEffect } from 'react'
import { ArrowUpRightIcon, CloseIcon, GitHubIcon } from './Icons'
import { setLenisPaused } from '../hooks/useLenis'

export default function CaseStudyModal({ project, onClose, onInquire }) {
  useEffect(() => {
    if (!project) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.body.style.overflow = 'hidden'
    setLenisPaused(true)
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = ''
      setLenisPaused(false)
      window.removeEventListener('keydown', handleKey)
    }
  }, [project, onClose])

  if (!project) return null

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-panel__head">
          <div className="modal-panel__meta">
            <span className="mono-tag">PROJECT // {project.index}</span>
            <span className="mono-pill">{project.category}</span>
            <span className="mono-tag">{project.year}</span>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close project details"
            data-cursor="CLOSE"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <h3 id="case-study-title" className="modal-panel__title">
          {project.title}
        </h3>
        <p className="modal-panel__tagline">{project.tagline}</p>

        {project.image && (
          <div className="modal-panel__media">
            <img
              src={project.image}
              alt={`${project.title} preview`}
              style={project.objectPosition ? { objectPosition: project.objectPosition } : undefined}
            />
            <span className={`media-badge ${project.isLiveShot || project.mediaLabel ? 'media-badge--live' : ''}`}>
              {project.mediaLabel || (project.isLiveShot ? 'Live Site Screenshot' : 'Visual Preview')}
            </span>
          </div>
        )}

        <div className="modal-panel__grid">
          <div className="modal-block">
            <span className="mono-tag">01 // Overview</span>
            <p>{project.desc}</p>
          </div>
          {project.architecture && (
            <div className="modal-block">
              <span className="mono-tag">02 // Architecture</span>
              <p>{project.architecture}</p>
            </div>
          )}
          {project.impact && (
            <div className="modal-block">
              <span className="mono-tag">03 // Outcome</span>
              <p>{project.impact}</p>
            </div>
          )}
        </div>

        <div className="modal-panel__stack">
          <span className="mono-tag">STACK</span>
          <div className="chip-row">
            {project.tech.map((t) => (
              <span key={t} className="tech-chip">
                {t}
              </span>
            ))}
          </div>
        </div>

        <div className="modal-panel__actions">
          {project.live && (
            <a
              href={project.live}
              target="_blank"
              rel="noreferrer"
              className="btn-solid"
              data-cursor="LIVE ↗"
            >
              <span>Visit Live Build</span>
              <ArrowUpRightIcon size={16} />
            </a>
          )}
          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noreferrer"
              className="btn-outline"
              data-cursor="CODE ↗"
            >
              <GitHubIcon size={16} />
              <span>Source on GitHub</span>
            </a>
          )}
          <button
            type="button"
            className="btn-ghost-link"
            onClick={() => {
              onClose()
              onInquire?.(project.title)
            }}
          >
            Build something similar <ArrowUpRightIcon size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}
