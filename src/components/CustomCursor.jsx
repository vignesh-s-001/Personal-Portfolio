import { useEffect, useRef, useState } from 'react'

export default function CustomCursor() {
  const dotRef = useRef(null)
  const ringRef = useRef(null)
  const visibleRef = useRef(false)
  const [label, setLabel] = useState('')
  const [visible, setVisible] = useState(false)
  const [hovering, setHovering] = useState(false)
  const [pressed, setPressed] = useState(false)

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!finePointer || reduced) return

    document.documentElement.classList.add('has-custom-cursor')

    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    const ring = { x: pos.x, y: pos.y }
    let rafId

    const onMove = (e) => {
      pos.x = e.clientX
      pos.y = e.clientY
      if (!visibleRef.current) {
        visibleRef.current = true
        setVisible(true)
      }

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`
      }

      const target = e.target?.closest?.('[data-cursor], a, button')
      if (target) {
        const customLabel = target.getAttribute('data-cursor') || ''
        setLabel((prev) => (prev === customLabel ? prev : customLabel))
        setHovering((prev) => (prev ? prev : true))
      } else {
        setLabel((prev) => (prev ? '' : prev))
        setHovering((prev) => (prev ? false : prev))
      }
    }

    const onLeave = () => {
      visibleRef.current = false
      setVisible(false)
    }
    const onDown = () => setPressed(true)
    const onUp = () => setPressed(false)

    const loop = () => {
      ring.x += (pos.x - ring.x) * 0.16
      ring.y += (pos.y - ring.y) * 0.16
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) translate(-50%, -50%)`
      }
      rafId = requestAnimationFrame(loop)
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    document.addEventListener('mouseleave', onLeave)
    window.addEventListener('mousedown', onDown)
    window.addEventListener('mouseup', onUp)
    rafId = requestAnimationFrame(loop)

    return () => {
      document.documentElement.classList.remove('has-custom-cursor')
      window.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseleave', onLeave)
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('mouseup', onUp)
      cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div
      className={`custom-cursor ${visible ? 'is-visible' : ''} ${hovering ? 'is-hover' : ''} ${label ? 'is-labeled' : ''
        } ${pressed ? 'is-pressed' : ''}`}
      aria-hidden="true"
    >
      <div ref={ringRef} className="custom-cursor__ring">
        {label && <span className="custom-cursor__label">{label}</span>}
      </div>
      <div ref={dotRef} className="custom-cursor__dot" />
    </div>
  )
}

