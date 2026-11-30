import { useEffect, useRef } from 'react'

type Particle = { x: number; y: number; r: number; vx: number; vy: number; a: number; phase: number; gold: boolean }
type Spark = { x: number; y: number; vx: number; vy: number; life: number; gold: boolean }

export function burst() {
  window.dispatchEvent(new Event('deep:burst'))
}

/** Particle field, cursor light bloom and parallax variables (--mx / --my). */
export function Atmosphere({ enabled }: { enabled: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const root = document.documentElement
    if (!enabled) {
      root.style.setProperty('--mx', '0')
      root.style.setProperty('--my', '0')
      return
    }
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const mouse = { x: -9999, y: -9999 }
    let w = 0
    let h = 0
    let raf = 0
    let particles: Particle[] = []
    let sparks: Spark[] = []

    const makeParticle = (): Particle => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.6 + Math.random() * 1.8,
      vx: (Math.random() - 0.5) * 0.18,
      vy: -0.05 - Math.random() * 0.22,
      a: 0.25 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
      gold: Math.random() < 0.22,
    })

    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round(Math.min(95, Math.max(32, (w * h) / 20000)))
      particles = Array.from({ length: count }, makeParticle)
    }

    const onMove = (event: PointerEvent) => {
      mouse.x = event.clientX
      mouse.y = event.clientY
      root.style.setProperty('--mx', String((event.clientX / w - 0.5) * 2))
      root.style.setProperty('--my', String((event.clientY / h - 0.5) * 2))
      root.style.setProperty('--cx', `${event.clientX}px`)
      root.style.setProperty('--cy', `${event.clientY}px`)
    }
    const onLeave = () => { mouse.x = -9999; mouse.y = -9999 }
    const onBurst = () => {
      for (let i = 0; i < 90; i++) {
        const angle = Math.random() * Math.PI * 2
        const speed = 1.5 + Math.random() * 5.5
        sparks.push({ x: w / 2, y: h * 0.42, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 1, life: 1, gold: Math.random() < 0.45 })
      }
    }

    const frame = (time: number) => {
      ctx.clearRect(0, 0, w, h)
      for (const p of particles) {
        p.x += p.vx
        p.y += p.vy
        const dx = p.x - mouse.x
        const dy = p.y - mouse.y
        const dist = Math.hypot(dx, dy)
        if (dist < 150 && dist > 0.1) {
          const force = (1 - dist / 150) * 1.6
          p.x += (dx / dist) * force
          p.y += (dy / dist) * force
        }
        if (p.x < -10) p.x = w + 10
        if (p.x > w + 10) p.x = -10
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w }
        const alpha = p.a * (0.55 + 0.45 * Math.sin(time * 0.0017 + p.phase))
        const color = p.gold ? '237,203,152' : '214,166,255'
        ctx.beginPath()
        ctx.fillStyle = `rgba(${color},${alpha * 0.18})`
        ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2)
        ctx.fill()
        ctx.beginPath()
        ctx.fillStyle = `rgba(${color},${alpha})`
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
      // Constellation lines between neighbours and toward the cursor.
      ctx.lineWidth = 0.6
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i]
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j]
          const d = Math.hypot(a.x - b.x, a.y - b.y)
          if (d < 105) {
            ctx.strokeStyle = `rgba(190,140,235,${(1 - d / 105) * 0.16})`
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
        const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y)
        if (dm < 170) {
          ctx.strokeStyle = `rgba(237,203,152,${(1 - dm / 170) * 0.35})`
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(mouse.x, mouse.y)
          ctx.stroke()
        }
      }
      sparks = sparks.filter(s => s.life > 0.02)
      for (const s of sparks) {
        s.x += s.vx
        s.y += s.vy
        s.vx *= 0.975
        s.vy = s.vy * 0.975 + 0.035
        s.life *= 0.972
        ctx.beginPath()
        ctx.fillStyle = `rgba(${s.gold ? '237,203,152' : '226,170,255'},${s.life})`
        ctx.arc(s.x, s.y, 1 + s.life * 2.4, 0, Math.PI * 2)
        ctx.fill()
      }
      raf = requestAnimationFrame(frame)
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerleave', onLeave)
    window.addEventListener('deep:burst', onBurst)
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('deep:burst', onBurst)
    }
  }, [enabled])

  if (!enabled) return null
  return <><div className="cursor-bloom" /><canvas ref={canvasRef} className="particle-canvas" aria-hidden="true" /></>
}
