import * as THREE from 'three'

export interface DotParticle {
  x: number
  y: number
  z: number
  scatterX: number
  scatterY: number
  scatterZ: number
  size: number
  phase: number
  speed: number
  colorHex: string
}

export interface DashParticle {
  x: number
  y: number
  z: number
  scatterX: number
  scatterY: number
  scatterZ: number
  length: number
  thickness: number
  axis: 'x' | 'y' | 'z'
  phase: number
  speed: number
  colorHex: string
}

export interface CubeParticleSet {
  dots: DotParticle[]
  dashes: DashParticle[]
}

const INK_SHADES = ['#0a0a0a', '#111113', '#1f1f23', '#2e2e33']
const AUTH_DARK_SHADES = ['#18181f', '#272732', '#e4e4e7', '#ffffff', '#a1a1aa']
const ACCENT_BLUE = '#2563eb'
const ACCENT_BLUE_BRIGHT = '#3b82f6'
const ACCENT_VIOLET = '#7c3aed'
const ACCENT_VIOLET_BRIGHT = '#8b5cf6'

/** Deterministic PRNG for consistent architectural cube composition */
function createSeededRandom(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s += 0x6d2b79f5
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pickParticleColor(
  rand: () => number,
  mode: 'hero' | 'auth' = 'hero',
  accentChance = 0.085
): string {
  const r = rand()
  if (mode === 'auth') {
    if (r < 0.09) return ACCENT_BLUE_BRIGHT
    if (r < 0.17) return ACCENT_VIOLET_BRIGHT
    return AUTH_DARK_SHADES[Math.floor(rand() * AUTH_DARK_SHADES.length)]
  }
  if (r < accentChance * 0.56) return ACCENT_BLUE
  if (r < accentChance) return ACCENT_VIOLET
  return INK_SHADES[Math.floor(rand() * INK_SHADES.length)]
}

function makeScatter(
  x: number,
  y: number,
  z: number,
  rand: () => number
): { scatterX: number; scatterY: number; scatterZ: number } {
  const len = Math.hypot(x, y, z) || 1
  const radial = 1.6 + rand() * 2.4
  return {
    scatterX: (x / len) * radial + (rand() - 0.5) * 2.4,
    scatterY: (y / len) * radial + (rand() - 0.5) * 1.9,
    scatterZ: (z / len) * radial + (rand() - 0.5) * 1.8,
  }
}

/**
 * Generates a spatial 3D cube formation composed of dots and short axis-aligned dashes.
 * In 'auth' mode, also adds ambient outer particles and luminous white/blue/violet dots
 * so the 3D environment remains clearly visible behind the dark translucent glass panel.
 */
export function generateCubeParticles(
  dotBudget: number,
  dashBudget: number,
  halfExtent = 1.52,
  mode: 'hero' | 'auth' = 'hero'
): CubeParticleSet {
  const rand = createSeededRandom(mode === 'auth' ? 20260824 : 20260719)
  const dots: DotParticle[] = []
  const dashes: DashParticle[] = []

  const cubeDotBudget = mode === 'auth' ? Math.floor(dotBudget * 0.76) : dotBudget

  // 1. Edge dots (12 edges of the cube)
  const edgeDotCount = Math.floor(cubeDotBudget * 0.28)
  const dotsPerEdge = Math.max(8, Math.floor(edgeDotCount / 12))
  const edgeDefinitions: Array<{
    fixedA: number
    fixedB: number
    axis: 'x' | 'y' | 'z'
  }> = []

  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      edgeDefinitions.push({ fixedA: a * halfExtent, fixedB: b * halfExtent, axis: 'x' })
      edgeDefinitions.push({ fixedA: a * halfExtent, fixedB: b * halfExtent, axis: 'y' })
      edgeDefinitions.push({ fixedA: a * halfExtent, fixedB: b * halfExtent, axis: 'z' })
    }
  }

  for (const edge of edgeDefinitions) {
    for (let i = 0; i < dotsPerEdge; i++) {
      const t = dotsPerEdge === 1 ? 0 : (i / (dotsPerEdge - 1)) * 2 - 1
      const coord = t * halfExtent
      const jitterA = (rand() - 0.5) * 0.065
      const jitterB = (rand() - 0.5) * 0.065
      const jitterAlong = (rand() - 0.5) * 0.04

      let x = 0
      let y = 0
      let z = 0
      if (edge.axis === 'x') {
        x = coord + jitterAlong
        y = edge.fixedA + jitterA
        z = edge.fixedB + jitterB
      } else if (edge.axis === 'y') {
        x = edge.fixedA + jitterA
        y = coord + jitterAlong
        z = edge.fixedB + jitterB
      } else {
        x = edge.fixedA + jitterA
        y = edge.fixedB + jitterB
        z = coord + jitterAlong
      }

      dots.push({
        x,
        y,
        z,
        ...makeScatter(x, y, z, rand),
        size: 0.017 + rand() * 0.008,
        phase: rand() * Math.PI * 2,
        speed: 0.5 + rand() * 0.7,
        colorHex: pickParticleColor(rand, mode, 0.095),
      })
    }
  }

  // 2. Face surface dots (6 faces, jittered grid so perspective planes read clearly)
  const faceDotCount = Math.floor(cubeDotBudget * 0.5)
  const dotsPerFace = Math.max(16, Math.floor(faceDotCount / 6))
  const gridSide = Math.max(4, Math.round(Math.sqrt(dotsPerFace)))

  for (const faceAxis of ['x', 'y', 'z'] as const) {
    for (const sign of [-1, 1]) {
      for (let gx = 0; gx < gridSide; gx++) {
        for (let gy = 0; gy < gridSide; gy++) {
          if (dots.length >= edgeDotCount + faceDotCount) break
          const u = ((gx + 0.5) / gridSide) * 2 - 1
          const v = ((gy + 0.5) / gridSide) * 2 - 1
          const cellJitter = (1.15 / gridSide) * halfExtent
          const cU = u * halfExtent * 0.94 + (rand() - 0.5) * cellJitter
          const cV = v * halfExtent * 0.94 + (rand() - 0.5) * cellJitter
          const normalOffset = sign * (halfExtent + (rand() - 0.5) * 0.06)

          let x = 0
          let y = 0
          let z = 0
          if (faceAxis === 'x') {
            x = normalOffset
            y = cU
            z = cV
          } else if (faceAxis === 'y') {
            x = cU
            y = normalOffset
            z = cV
          } else {
            x = cU
            y = cV
            z = normalOffset
          }

          dots.push({
            x,
            y,
            z,
            ...makeScatter(x, y, z, rand),
            size: 0.013 + rand() * 0.009,
            phase: rand() * Math.PI * 2,
            speed: 0.45 + rand() * 0.75,
            colorHex: pickParticleColor(rand, mode, 0.08),
          })
        }
      }
    }
  }

  // 3. Interior volumetric points for genuine depth parallax
  while (dots.length < cubeDotBudget) {
    const innerScale = halfExtent * 0.86
    const step = (innerScale * 2) / 4
    const ix = Math.floor(rand() * 5) * step - innerScale + (rand() - 0.5) * 0.22
    const iy = Math.floor(rand() * 5) * step - innerScale + (rand() - 0.5) * 0.22
    const iz = Math.floor(rand() * 5) * step - innerScale + (rand() - 0.5) * 0.22

    const x = THREE.MathUtils.clamp(ix, -innerScale, innerScale)
    const y = THREE.MathUtils.clamp(iy, -innerScale, innerScale)
    const z = THREE.MathUtils.clamp(iz, -innerScale, innerScale)

    dots.push({
      x,
      y,
      z,
      ...makeScatter(x, y, z, rand),
      size: 0.011 + rand() * 0.008,
      phase: rand() * Math.PI * 2,
      speed: 0.4 + rand() * 0.65,
      colorHex: pickParticleColor(rand, mode, 0.09),
    })
  }

  // 3b. Ambient outer spatial dots for auth immersive depth
  while (dots.length < dotBudget) {
    const x = (rand() - 0.5) * 8.6
    const y = (rand() - 0.5) * 5.6
    const z = (rand() - 0.5) * 4.4
    dots.push({
      x,
      y,
      z,
      ...makeScatter(x, y, z, rand),
      size: 0.009 + rand() * 0.009,
      phase: rand() * Math.PI * 2,
      speed: 0.35 + rand() * 0.55,
      colorHex: pickParticleColor(rand, mode, 0.14),
    })
  }

  // 4. Short dashes (subtle technical strokes along cube edges and outer planes)
  for (let i = 0; i < dashBudget; i++) {
    const onEdge = rand() < 0.6
    let x = 0
    let y = 0
    let z = 0
    let axis: 'x' | 'y' | 'z' = 'x'

    if (onEdge) {
      const edge = edgeDefinitions[Math.floor(rand() * edgeDefinitions.length)]
      axis = edge.axis
      const along = (rand() * 2 - 1) * halfExtent * 0.92
      const jitterA = (rand() - 0.5) * 0.08
      const jitterB = (rand() - 0.5) * 0.08

      if (axis === 'x') {
        x = along
        y = edge.fixedA + jitterA
        z = edge.fixedB + jitterB
      } else if (axis === 'y') {
        x = edge.fixedA + jitterA
        y = along
        z = edge.fixedB + jitterB
      } else {
        x = edge.fixedA + jitterA
        y = edge.fixedB + jitterB
        z = along
      }
    } else {
      const axes: Array<'x' | 'y' | 'z'> = ['x', 'y', 'z']
      const faceAxis = axes[Math.floor(rand() * 3)]
      const sign = rand() < 0.5 ? -1 : 1
      const cU = (rand() * 2 - 1) * halfExtent * 0.9
      const cV = (rand() * 2 - 1) * halfExtent * 0.9
      axis = axes.filter((a) => a !== faceAxis)[Math.floor(rand() * 2)]

      if (faceAxis === 'x') {
        x = sign * halfExtent
        y = cU
        z = cV
      } else if (faceAxis === 'y') {
        x = cU
        y = sign * halfExtent
        z = cV
      } else {
        x = cU
        y = cV
        z = sign * halfExtent
      }
    }

    dashes.push({
      x,
      y,
      z,
      ...makeScatter(x, y, z, rand),
      length: 0.075 + rand() * 0.065,
      thickness: 0.011 + rand() * 0.005,
      axis,
      phase: rand() * Math.PI * 2,
      speed: 0.45 + rand() * 0.6,
      colorHex: pickParticleColor(rand, mode, 0.11),
    })
  }

  return { dots, dashes }
}
