import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

let activeLenis = null
const scrollListeners = new Set()

function getNativeMetrics() {
  const scrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0
  const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
  const progress = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0
  return { scroll: scrollY, progress, limit: max }
}

function notifyListeners(metrics) {
  scrollListeners.forEach((cb) => cb(metrics))
}

export function subscribeScroll(cb) {
  scrollListeners.add(cb)
  cb(getNativeMetrics())
  return () => scrollListeners.delete(cb)
}

export function refreshScrollMetrics() {
  if (activeLenis) {
    activeLenis.resize()
    notifyListeners({
      scroll: activeLenis.scroll,
      progress: activeLenis.limit > 0 ? Math.min(1, Math.max(0, activeLenis.progress)) : 0,
      limit: activeLenis.limit,
    })
    return
  }
  notifyListeners(getNativeMetrics())
}

export function scrollToElement(target, offset = 0) {
  const el = typeof target === 'string' ? document.getElementById(target) : target
  if (activeLenis) {
    activeLenis.start()
    if (target === 0 || target === 'top') {
      activeLenis.scrollTo(0, { duration: 1.1 })
    } else if (el) {
      activeLenis.scrollTo(el, { offset, duration: 1.1 })
    }
    return
  }
  if (target === 0 || target === 'top') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } else if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

export function setLenisPaused(paused) {
  if (!activeLenis) return
  if (paused) activeLenis.stop()
  else activeLenis.start()
}

export default function useLenis() {
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isTouchOnly = window.matchMedia('(hover: none) and (pointer: coarse)').matches

    // Mobile/touch uses compositor-thread native momentum scroll (avoids main-thread touchmove lag);
    // anchor jumps & Back-to-Top still glide smoothly via window.scrollTo({ behavior: 'smooth' }).
    if (prefersReduced || isTouchOnly) {
      let ticking = false
      const onNative = () => {
        if (ticking) return
        ticking = true
        requestAnimationFrame(() => {
          ticking = false
          notifyListeners(getNativeMetrics())
        })
      }
      window.addEventListener('scroll', onNative, { passive: true })
      window.addEventListener('resize', onNative, { passive: true })
      window.addEventListener('load', onNative)
      window.addEventListener('pageshow', onNative)
      onNative()
      return () => {
        window.removeEventListener('scroll', onNative)
        window.removeEventListener('resize', onNative)
        window.removeEventListener('load', onNative)
        window.removeEventListener('pageshow', onNative)
      }
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
      prevent: (node) =>
        Boolean(
          node?.closest?.('.modal-panel, .cmdk-list, .mobile-drawer, .v2-reel-scroll-wrap'),
        ),
    })

    activeLenis = lenis
    lenis.on('scroll', (e) => {
      ScrollTrigger.update()
      const limit = e.limit || 0
      notifyListeners({
        scroll: e.scroll ?? window.scrollY ?? 0,
        progress: limit > 0 ? Math.min(1, Math.max(0, e.scroll / limit)) : 0,
        limit,
      })
    })

    const raf = (time) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    let syncRaf = 0
    const onSync = () => {
      if (syncRaf) return
      syncRaf = requestAnimationFrame(() => {
        syncRaf = 0
        refreshScrollMetrics()
      })
    }
    window.addEventListener('load', onSync)
    window.addEventListener('pageshow', onSync)
    window.addEventListener('resize', onSync, { passive: true })
    const ro = new ResizeObserver(onSync)
    ro.observe(document.body)

    onSync()
    const syncTimer = setTimeout(onSync, 350)

    return () => {
      clearTimeout(syncTimer)
      if (syncRaf) cancelAnimationFrame(syncRaf)
      ro.disconnect()
      window.removeEventListener('load', onSync)
      window.removeEventListener('pageshow', onSync)
      window.removeEventListener('resize', onSync)
      gsap.ticker.remove(raf)
      lenis.destroy()
      if (activeLenis === lenis) activeLenis = null
    }
  }, [])
}
