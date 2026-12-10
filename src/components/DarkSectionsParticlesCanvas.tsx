import { Component, type ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { ViewportTier } from '../hooks/useViewportAndMotion'

interface AmbientDot {
  x: number
  y: number
  z: number
  size: number
  opacity: number
  colorHex: string
  driftSpeed: number
  driftAmpX: number
  driftAmpY: number
  driftAmpZ: number
  twinkleSpeed: number
  phase: number
}

const SPAN_Y = 15.0
const HALF_SPAN_Y = SPAN_Y / 2

function createSeededRandom(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s += 0x6d2b79f5
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function generateAmbientDots(count: number): AmbientDot[] {
  const rand = createSeededRandom(20260914)
  const dots: AmbientDot[] = []
  const softWhites = ['#ffffff', '#f4f6ff', '#edeaff', '#eef2ff']

  for (let i = 0; i < count; i++) {
    const isBright = rand() < 0.14
    dots.push({
      x: (rand() * 2 - 1) * 10.6,
      y: (rand() * 2 - 1) * HALF_SPAN_Y,
      z: -6.4 + rand() * 8.2,
      size: isBright ? 0.026 + rand() * 0.018 : 0.015 + rand() * 0.018,
      opacity: isBright ? 0.72 + rand() * 0.24 : 0.26 + rand() * 0.38,
      colorHex: isBright ? '#ffffff' : softWhites[Math.floor(rand() * softWhites.length)],
      driftSpeed: 0.14 + rand() * 0.22,
      driftAmpX: 0.06 + rand() * 0.12,
      driftAmpY: 0.05 + rand() * 0.1,
      driftAmpZ: 0.04 + rand() * 0.08,
      twinkleSpeed: 0.45 + rand() * 0.75,
      phase: rand() * Math.PI * 2,
    })
  }

  return dots
}

function wrapY(val: number): number {
  const shifted = val + HALF_SPAN_Y
  const wrapped = ((shifted % SPAN_Y) + SPAN_Y) % SPAN_Y
  return wrapped - HALF_SPAN_Y
}

function AmbientWhiteDotsCluster({
  tier,
  prefersReducedMotion,
  scrollYRef,
}: {
  tier: ViewportTier
  prefersReducedMotion: boolean
  scrollYRef: React.RefObject<number>
}) {
  const count = tier === 'mobile' ? 250 : tier === 'tablet' ? 460 : 740
  const dots = useMemo(() => generateAmbientDots(count), [count])
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const smoothScrollRef = useRef(0)
  const { invalidate } = useThree()

  const dotMaterial = useMemo(() => {
    const mat = new THREE.MeshBasicMaterial({
      toneMapped: false,
      transparent: true,
      depthWrite: false,
    })
    mat.customProgramCacheKey = () => 'dark-bg-dot-opacity-v1'
    mat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nattribute float instanceOpacity;\nvarying float vInstanceOpacity;'
        )
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvInstanceOpacity = instanceOpacity;'
        )
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vInstanceOpacity;')
        .replace(
          '#include <color_fragment>',
          '#include <color_fragment>\ndiffuseColor.a *= vInstanceOpacity;'
        )
    }
    return mat
  }, [])

  useEffect(() => {
    return () => dotMaterial.dispose()
  }, [dotMaterial])

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return

    const color = new THREE.Color()
    const opacities = new Float32Array(dots.length)

    for (let i = 0; i < dots.length; i++) {
      const d = dots[i]
      color.set(d.colorHex)
      mesh.setColorAt(i, color)
      opacities[i] = d.opacity

      dummy.position.set(d.x, d.y, d.z)
      dummy.scale.setScalar(d.size)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }

    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.instanceMatrix.needsUpdate = true
    mesh.geometry.setAttribute('instanceOpacity', new THREE.InstancedBufferAttribute(opacities, 1))
    invalidate()
  }, [dots, dummy, invalidate])

  useFrame((state, delta) => {
    const mesh = meshRef.current
    if (!mesh || prefersReducedMotion) return

    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    const targetScroll = scrollYRef.current ?? 0
    smoothScrollRef.current = THREE.MathUtils.damp(smoothScrollRef.current, targetScroll, 6.5, dt)
    const scrollOffset = smoothScrollRef.current * 0.0024

    for (let i = 0; i < dots.length; i++) {
      const d = dots[i]
      const x = d.x + Math.sin(t * d.driftSpeed + d.phase) * d.driftAmpX
      const y = wrapY(
        d.y + scrollOffset + Math.cos(t * d.driftSpeed * 0.85 + d.phase) * d.driftAmpY
      )
      const z = d.z + Math.sin(t * d.driftSpeed * 0.65 + d.phase * 1.3) * d.driftAmpZ
      const pulse = 1 + Math.sin(t * d.twinkleSpeed + d.phase) * 0.14

      dummy.position.set(x, y, z)
      dummy.scale.setScalar(d.size * pulse)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }

    mesh.instanceMatrix.needsUpdate = true
  })

  return (
    <>
      <fog attach="fog" args={['#07070a', 6.5, 17.5]} />
      <instancedMesh
        ref={meshRef}
        args={[undefined, undefined, dots.length]}
        frustumCulled={false}
        material={dotMaterial}
      >
        <icosahedronGeometry args={[1, 1]} />
      </instancedMesh>
    </>
  )
}

function DarkParticlesFallback({
  tier,
  prefersReducedMotion,
}: {
  tier: ViewportTier
  prefersReducedMotion: boolean
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const count = tier === 'mobile' ? 140 : tier === 'tablet' ? 240 : 340
  const dots = useMemo(() => generateAmbientDots(count), [count])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId = 0
    const start = performance.now()

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      canvas.width = Math.max(1, Math.floor(rect.width * dpr))
      canvas.height = Math.max(1, Math.floor(rect.height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })

    const render = (now: number) => {
      const t = (now - start) / 1000
      const rect = canvas.getBoundingClientRect()
      const w = rect.width
      const h = rect.height
      ctx.clearRect(0, 0, w, h)

      const scrollOffset = (window.scrollY || 0) * 0.0024
      const fov = 7.0
      const scale = Math.min(w, h) * 0.14

      for (const d of dots) {
        const dx = prefersReducedMotion ? d.x : d.x + Math.sin(t * d.driftSpeed + d.phase) * d.driftAmpX
        const dy = prefersReducedMotion
          ? wrapY(d.y + scrollOffset)
          : wrapY(d.y + scrollOffset + Math.cos(t * d.driftSpeed * 0.85 + d.phase) * d.driftAmpY)
        const persp = fov / Math.max(1.2, fov - d.z)
        const sx = w * 0.5 + dx * scale * persp
        const sy = h * 0.5 - dy * scale * persp
        const r = Math.max(0.8, d.size * scale * persp)
        const depthFade = Math.max(0.15, Math.min(1, (d.z + 9.2) / 10.5))

        ctx.globalAlpha = d.opacity * depthFade
        ctx.fillStyle = d.colorHex
        ctx.beginPath()
        ctx.arc(sx, sy, r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(render)
      }
    }

    rafId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
    }
  }, [dots, prefersReducedMotion])

  return <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />
}

class DarkWebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) return this.props.fallback
    return this.props.children
  }
}

function hasWebGL(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    )
  } catch {
    return false
  }
}

interface DarkSectionsParticlesCanvasProps {
  tier: ViewportTier
  prefersReducedMotion: boolean
}

/**
 * Full-width, continuous 3D white particle-dot universe spanning all dark-toned sections
 * below the hero without restarting between sections.
 */
export function DarkSectionsParticlesCanvas({
  tier,
  prefersReducedMotion,
}: DarkSectionsParticlesCanvasProps) {
  const [webglReady] = useState(() => hasWebGL())
  const scrollYRef = useRef(0)

  useEffect(() => {
    const updateScroll = () => {
      scrollYRef.current = window.scrollY
    }
    updateScroll()
    window.addEventListener('scroll', updateScroll, { passive: true })
    return () => window.removeEventListener('scroll', updateScroll)
  }, [])

  const fallback = (
    <DarkParticlesFallback tier={tier} prefersReducedMotion={prefersReducedMotion} />
  )

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1]"
    >
      <div className="sticky top-0 h-dvh w-full overflow-hidden">
        {webglReady ? (
          <DarkWebGLErrorBoundary fallback={fallback}>
            <Canvas
              dpr={tier === 'mobile' ? [1, 1.5] : [1, 2]}
              camera={{ position: [0, 0, 7.0], fov: 42, near: 0.1, far: 30 }}
              frameloop={prefersReducedMotion ? 'demand' : 'always'}
              gl={{
                antialias: true,
                alpha: true,
                powerPreference: 'high-performance',
              }}
            >
              <AmbientWhiteDotsCluster
                tier={tier}
                prefersReducedMotion={prefersReducedMotion}
                scrollYRef={scrollYRef}
              />
            </Canvas>
          </DarkWebGLErrorBoundary>
        ) : (
          fallback
        )}
      </div>
    </div>
  )
}
