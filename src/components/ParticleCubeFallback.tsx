import { useEffect, useMemo, useRef } from 'react'
import type { ViewportTier } from '../hooks/useViewportAndMotion'
import { generateCubeParticles } from '../three/generateCubeParticles'

interface ParticleCubeFallbackProps {
  mode?: 'hero' | 'auth'
  tier: ViewportTier
  prefersReducedMotion: boolean
}

/**
 * Lightweight 2D-canvas 3D projection fallback used when WebGL is unavailable
 * or intentionally simplified. Preserves 3D depth, perspective, and cursor interaction.
 */
export function ParticleCubeFallback({
  mode = 'hero',
  tier,
  prefersReducedMotion,
}: ParticleCubeFallbackProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particleSet = useMemo(() => {
    const dots = tier === 'mobile' ? 420 : tier === 'tablet' ? 640 : 880
    const dashes = tier === 'mobile' ? 60 : 120
    return generateCubeParticles(dots, dashes, 1.48, mode)
  }, [tier, mode])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const total = particleSet.dots.length + particleSet.dashes.length
    const dispX = new Float32Array(total)
    const dispY = new Float32Array(total)
    const velX = new Float32Array(total)
    const velY = new Float32Array(total)

    let pointerX = -9999
    let pointerY = -9999
    let pointerActive = false
    let rafId = 0
    let lastTime = performance.now()
    let angleY = 0.62
    const angleX = 0.42

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      canvas.width = Math.max(1, Math.floor(rect.width * dpr))
      canvas.height = Math.max(1, Math.floor(rect.height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })

    const onPointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion) return
      const rect = canvas.getBoundingClientRect()
      pointerX = e.clientX - rect.left
      pointerY = e.clientY - rect.top
      pointerActive = true
    }

    const onPointerLeave = () => {
      pointerActive = false
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('pointerleave', onPointerLeave)

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      const rect = canvas.getBoundingClientRect()
      const w = rect.width
      const h = rect.height
      ctx.clearRect(0, 0, w, h)

      if (!prefersReducedMotion) {
        angleY += dt * 0.14
      }

      const cosY = Math.cos(angleY)
      const sinY = Math.sin(angleY)
      const cosX = Math.cos(angleX)
      const sinX = Math.sin(angleX)

      const centerX = mode === 'auth' ? w * 0.5 : tier === 'desktop' ? w * 0.71 : w * 0.5
      const centerY = mode === 'auth' ? h * 0.5 : tier === 'desktop' ? h * 0.5 : h * 0.31
      const scale = Math.min(w, h) * (tier === 'mobile' ? 0.18 : tier === 'tablet' ? 0.175 : 0.21)
      const fov = 5.4

      const renderItems: Array<{
        sx: number
        sy: number
        depth: number
        r: number
        color: string
        isDash: boolean
      }> = []

      const project = (
        px: number,
        py: number,
        pz: number,
        idx: number,
        rBase: number,
        color: string,
        isDash: boolean
      ) => {
        // Rotate Y then X
        const rx = px * cosY - pz * sinY
        const rz1 = px * sinY + pz * cosY
        const ry = py * cosX - rz1 * sinX
        const rz = py * sinX + rz1 * cosX

        const persp = fov / (fov - rz)
        let sx = centerX + rx * scale * persp
        let sy = centerY + ry * scale * persp

        if (!prefersReducedMotion) {
          if (pointerActive) {
            const dx = sx + dispX[idx] - pointerX
            const dy = sy + dispY[idx] - pointerY
            const dist = Math.hypot(dx, dy)
            const radius = tier === 'mobile' ? 85 : 125
            if (dist < radius && dist > 0.001) {
              const falloff = (1 - dist / radius) ** 2
              const push = falloff * 520
              velX[idx] += (dx / dist) * push * dt
              velY[idx] += (dy / dist) * push * dt
            }
          }

          const ax = -18 * dispX[idx] - 7.5 * velX[idx]
          const ay = -18 * dispY[idx] - 7.5 * velY[idx]
          velX[idx] += ax * dt
          velY[idx] += ay * dt
          dispX[idx] += velX[idx] * dt
          dispY[idx] += velY[idx] * dt
          sx += dispX[idx]
          sy += dispY[idx]
        }

        renderItems.push({
          sx,
          sy,
          depth: rz,
          r: rBase * scale * persp,
          color,
          isDash,
        })
      }

      particleSet.dots.forEach((d, i) => {
        project(d.x, d.y, d.z, i, d.size, d.colorHex, false)
      })
      particleSet.dashes.forEach((d, i) => {
        project(
          d.x,
          d.y,
          d.z,
          particleSet.dots.length + i,
          d.thickness * 1.4,
          d.colorHex,
          true
        )
      })

      renderItems.sort((a, b) => a.depth - b.depth)

      for (const item of renderItems) {
        const depthAlpha = Math.max(0.18, Math.min(0.95, (item.depth + 2.5) / 4.8))
        ctx.globalAlpha = depthAlpha
        ctx.fillStyle = item.color
        if (item.isDash) {
          ctx.fillRect(item.sx - item.r * 2.2, item.sy - item.r * 0.45, item.r * 4.4, item.r * 0.9)
        } else {
          ctx.beginPath()
          ctx.arc(item.sx, item.sy, Math.max(1.15, item.r), 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame)
      }
    }

    rafId = requestAnimationFrame(drawFrame)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [particleSet, prefersReducedMotion, tier, mode])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="h-full w-full block"
    />
  )
}
