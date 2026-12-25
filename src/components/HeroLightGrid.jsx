import { useEffect, useRef } from 'react'

const GRID_SIZE = 72
const PALETTE = [
  { r: 255, g: 77, b: 41 },   // vermilion #ff4d29
  { r: 255, g: 146, b: 84 },  // warm amber
  { r: 214, g: 226, b: 238 }, // ice silver
]

export default function HeroLightGrid({ className = '' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isTouchOnly = window.matchMedia('(hover: none) and (pointer: coarse)').matches

    let width = 0
    let height = 0
    let cols = 0
    let rows = 0
    let dpr = 1
    let rafId = 0
    let isVisible = true
    let pulses = []
    let flashes = []
    const pointer = { x: -9999, y: -9999, active: false }

    const createPulse = (existing = [], excludeIdx = -1) => {
      const occupied = new Set()
      for (let i = 0; i < existing.length; i++) {
        if (i === excludeIdx || !existing[i]) continue
        occupied.add(`${existing[i].horizontal ? 'h' : 'v'}-${existing[i].lane}`)
      }

      // Build list of free lanes and pick one at random (strictly 1 pulse per grid line)
      const candidates = []
      const maxRow = Math.max(1, rows)
      const maxCol = Math.max(1, cols)
      for (let r = 0; r < maxRow; r++) {
        if (!occupied.has(`h-${r}`)) candidates.push({ horizontal: true, lane: r })
      }
      for (let c = 0; c < maxCol; c++) {
        if (!occupied.has(`v-${c}`)) candidates.push({ horizontal: false, lane: c })
      }
      if (!candidates.length) return null

      const choice = candidates[Math.floor(Math.random() * candidates.length)]
      const dir = Math.random() > 0.5 ? 1 : -1
      const color = PALETTE[Math.random() < 0.55 ? 0 : Math.random() < 0.7 ? 1 : 2]
      const speed = 110 + Math.random() * 140
      const length = 110 + Math.random() * 170

      if (choice.horizontal) {
        const y = choice.lane * GRID_SIZE
        const x = dir === 1 ? -length : width + length
        return { horizontal: true, lane: choice.lane, dir, x, y, speed, length, color, alpha: 0.45 + Math.random() * 0.4 }
      }
      const x = choice.lane * GRID_SIZE
      const y = dir === 1 ? -length : height + length
      return { horizontal: false, lane: choice.lane, dir, x, y, speed, length, color, alpha: 0.4 + Math.random() * 0.4 }
    }

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect()
      width = Math.max(1, Math.floor(rect?.width || window.innerWidth))
      height = Math.max(1, Math.floor(rect?.height || window.innerHeight))
      dpr = width < 768 ? 1 : Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cols = Math.ceil(width / GRID_SIZE) + 1
      rows = Math.ceil(height / GRID_SIZE) + 1

      if (!pulses.length) {
        const count = width < 768 ? 5 : 9
        for (let i = 0; i < count; i++) {
          const p = createPulse(pulses)
          if (!p) break
          if (p.horizontal) p.x = Math.random() * width
          else p.y = Math.random() * height
          pulses.push(p)
        }
      }
    }

    const drawBaseGrid = () => {
      ctx.strokeStyle = 'rgba(244, 240, 232, 0.04)'
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let c = 0; c <= cols; c++) {
        const x = c * GRID_SIZE + 0.5
        ctx.moveTo(x, 0)
        ctx.lineTo(x, height)
      }
      for (let r = 0; r <= rows; r++) {
        const y = r * GRID_SIZE + 0.5
        ctx.moveTo(0, y)
        ctx.lineTo(width, y)
      }
      ctx.stroke()

      // Subtle glowing intersections near pointer
      if (pointer.active) {
        const radius = 210
        const minC = Math.max(0, Math.floor((pointer.x - radius) / GRID_SIZE))
        const maxC = Math.min(cols, Math.ceil((pointer.x + radius) / GRID_SIZE))
        const minR = Math.max(0, Math.floor((pointer.y - radius) / GRID_SIZE))
        const maxR = Math.min(rows, Math.ceil((pointer.y + radius) / GRID_SIZE))

        for (let c = minC; c <= maxC; c++) {
          for (let r = minR; r <= maxR; r++) {
            const ix = c * GRID_SIZE
            const iy = r * GRID_SIZE
            const dist = Math.hypot(ix - pointer.x, iy - pointer.y)
            if (dist < radius) {
              const strength = 1 - dist / radius
              ctx.fillStyle = `rgba(255, 92, 48, ${strength * 0.65})`
              ctx.beginPath()
              ctx.arc(ix, iy, 1.5 + strength * 2, 0, Math.PI * 2)
              ctx.fill()
            }
          }
        }
      }
    }

    const drawPulse = (p) => {
      const { r, g, b } = p.color
      if (p.horizontal) {
        const tailX = p.x - p.dir * p.length
        const grad = ctx.createLinearGradient(tailX, p.y, p.x, p.y)
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`)
        grad.addColorStop(0.75, `rgba(${r}, ${g}, ${b}, ${p.alpha * 0.55})`)
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, ${p.alpha})`)

        ctx.strokeStyle = grad
        ctx.lineWidth = 1.6
        ctx.beginPath()
        ctx.moveTo(tailX, p.y + 0.5)
        ctx.lineTo(p.x, p.y + 0.5)
        ctx.stroke()

        // Bright traveling head dot
        const headGlow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 14)
        headGlow.addColorStop(0, `rgba(255, 240, 232, ${p.alpha})`)
        headGlow.addColorStop(0.35, `rgba(${r}, ${g}, ${b}, ${p.alpha * 0.65})`)
        headGlow.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
        ctx.fillStyle = headGlow
        ctx.beginPath()
        ctx.arc(p.x, p.y, 14, 0, Math.PI * 2)
        ctx.fill()
      } else {
        const tailY = p.y - p.dir * p.length
        const grad = ctx.createLinearGradient(p.x, tailY, p.x, p.y)
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`)
        grad.addColorStop(0.75, `rgba(${r}, ${g}, ${b}, ${p.alpha * 0.55})`)
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, ${p.alpha})`)

        ctx.strokeStyle = grad
        ctx.lineWidth = 1.6
        ctx.beginPath()
        ctx.moveTo(p.x + 0.5, tailY)
        ctx.lineTo(p.x + 0.5, p.y)
        ctx.stroke()

        const headGlow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 14)
        headGlow.addColorStop(0, `rgba(255, 240, 232, ${p.alpha})`)
        headGlow.addColorStop(0.35, `rgba(${r}, ${g}, ${b}, ${p.alpha * 0.65})`)
        headGlow.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
        ctx.fillStyle = headGlow
        ctx.beginPath()
        ctx.arc(p.x, p.y, 14, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = e.clientX - rect.left
      pointer.y = e.clientY - rect.top
      pointer.active = pointer.y >= 0 && pointer.y <= rect.height
    }
    const onLeave = () => {
      pointer.active = false
    }

    resize()
    if (prefersReduced) {
      drawBaseGrid()
      window.addEventListener('resize', () => {
        resize()
        ctx.clearRect(0, 0, width, height)
        drawBaseGrid()
      })
      return
    }

    let last = performance.now()
    const frame = (now) => {
      if (!isVisible) {
        rafId = 0
        return
      }
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000))
      last = now

      ctx.clearRect(0, 0, width, height)
      drawBaseGrid()

      // Update & draw grid pulses + spawn occasional intersection spark
      for (let i = 0; i < pulses.length; i++) {
        const p = pulses[i]
        const prev = p.horizontal ? p.x : p.y
        if (p.horizontal) p.x += p.dir * p.speed * dt
        else p.y += p.dir * p.speed * dt
        const curr = p.horizontal ? p.x : p.y

        // Detect crossing a grid intersection
        const prevCell = Math.floor(prev / GRID_SIZE)
        const currCell = Math.floor(curr / GRID_SIZE)
        if (prevCell !== currCell && Math.random() < 0.22) {
          const cross = Math.max(prevCell, currCell) * GRID_SIZE
          flashes.push({
            x: p.horizontal ? cross : p.x,
            y: p.horizontal ? p.y : cross,
            color: p.color,
            life: 1,
          })
        }

        drawPulse(p)

        const out = p.horizontal
          ? p.dir === 1
            ? p.x - p.length > width + 40
            : p.x + p.length < -40
          : p.dir === 1
            ? p.y - p.length > height + 40
            : p.y + p.length < -40
        if (out) {
          const next = createPulse(pulses, i)
          if (next) pulses[i] = next
        }
      }

      // Draw fading node flashes at intersections
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i]
        f.life -= dt * 1.9
        if (f.life <= 0) {
          flashes.splice(i, 1)
          continue
        }
        const { r, g, b } = f.color
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${f.life * 0.75})`
        ctx.beginPath()
        ctx.arc(f.x, f.y, 2 + (1 - f.life) * 3.5, 0, Math.PI * 2)
        ctx.fill()
      }

      rafId = requestAnimationFrame(frame)
    }

    // Pause animation automatically whenever Hero scrolls off-screen
    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting)
        if (isVisible && !rafId) {
          last = performance.now()
          rafId = requestAnimationFrame(frame)
        }
      },
      { threshold: 0 },
    )
    io.observe(canvas.parentElement || canvas)

    rafId = requestAnimationFrame(frame)
    window.addEventListener('resize', resize, { passive: true })
    if (!isTouchOnly) {
      window.addEventListener('pointermove', onMove, { passive: true })
      document.addEventListener('mouseleave', onLeave)
    }

    return () => {
      io.disconnect()
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      if (!isTouchOnly) {
        window.removeEventListener('pointermove', onMove)
        document.removeEventListener('mouseleave', onLeave)
      }
    }
  }, [])

  return <canvas ref={canvasRef} className={`hero-light-grid ${className}`} aria-hidden="true" />
}
