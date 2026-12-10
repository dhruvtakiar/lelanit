import { Component, type ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { ViewportTier } from '../hooks/useViewportAndMotion'
import { generateCubeParticles } from '../three/generateCubeParticles'
import { HeroFloatingObjects } from '../three/HeroFloatingObjects'
import { ParticleCubeFallback } from './ParticleCubeFallback'

interface PointerState {
  ndcX: number
  ndcY: number
  active: boolean
}

interface ParticleCubeSceneProps {
  mode: 'hero' | 'auth'
  tier: ViewportTier
  prefersReducedMotion: boolean
  pointerRef: React.RefObject<PointerState>
  gatherProgressRef?: React.RefObject<number>
}

function getSceneLayout(tier: ViewportTier, mode: 'hero' | 'auth') {
  if (mode === 'auth') {
    if (tier === 'mobile') {
      return {
        position: [0, 0, 0] as [number, number, number],
        scale: 0.72,
        cameraZ: 7.4,
        fogNear: 5.2,
        fogFar: 12.8,
        dotBudget: 560,
        dashBudget: 96,
        repulsionRadius: 1.0,
      }
    }
    if (tier === 'tablet') {
      return {
        position: [0, 0, 0] as [number, number, number],
        scale: 0.94,
        cameraZ: 7.1,
        fogNear: 5.0,
        fogFar: 12.4,
        dotBudget: 860,
        dashBudget: 148,
        repulsionRadius: 1.15,
      }
    }
    return {
      position: [0, 0, 0] as [number, number, number],
      scale: 1.12,
      cameraZ: 6.9,
      fogNear: 4.8,
      fogFar: 12.2,
      dotBudget: 1280,
      dashBudget: 210,
      repulsionRadius: 1.25,
    }
  }

  if (tier === 'mobile') {
    return {
      position: [0, 1.02, 0] as [number, number, number],
      scale: 0.64,
      cameraZ: 8.2,
      fogNear: 5.8,
      fogFar: 12.0,
      dotBudget: 580,
      dashBudget: 92,
      repulsionRadius: 1.02,
    }
  }
  if (tier === 'tablet') {
    return {
      position: [0, 1.08, 0] as [number, number, number],
      scale: 0.78,
      cameraZ: 8.0,
      fogNear: 5.5,
      fogFar: 11.7,
      dotBudget: 860,
      dashBudget: 140,
      repulsionRadius: 1.12,
    }
  }
  return {
    position: [1.94, -0.02, 0] as [number, number, number],
    scale: 1.06,
    cameraZ: 7.25,
    fogNear: 4.9,
    fogFar: 11.3,
    dotBudget: 1240,
    dashBudget: 196,
    repulsionRadius: 1.24,
  }
}

function ParticleCubeCluster({
  mode,
  tier,
  prefersReducedMotion,
  pointerRef,
  gatherProgressRef,
}: ParticleCubeSceneProps) {
  const layout = useMemo(() => getSceneLayout(tier, mode), [tier, mode])
  const { dots, dashes } = useMemo(
    () => generateCubeParticles(layout.dotBudget, layout.dashBudget, 1.5, mode),
    [layout.dotBudget, layout.dashBudget, mode]
  )

  const groupRef = useRef<THREE.Group>(null)
  const dotsMeshRef = useRef<THREE.InstancedMesh>(null)
  const dashesMeshRef = useRef<THREE.InstancedMesh>(null)
  const outerWireMatRef = useRef<THREE.LineBasicMaterial>(null)
  const innerWireMatRef = useRef<THREE.LineBasicMaterial>(null)
  const { camera, invalidate } = useThree()

  const outerEdgesGeo = useMemo(
    () => (mode === 'auth' ? new THREE.EdgesGeometry(new THREE.BoxGeometry(3.0, 3.0, 3.0)) : null),
    [mode]
  )
  const innerEdgesGeo = useMemo(
    () => (mode === 'auth' ? new THREE.EdgesGeometry(new THREE.BoxGeometry(2.05, 2.05, 2.05)) : null),
    [mode]
  )

  useEffect(() => {
    return () => {
      outerEdgesGeo?.dispose()
      innerEdgesGeo?.dispose()
    }
  }, [outerEdgesGeo, innerEdgesGeo])

  // Pre-allocated physics buffers stored in a ref (zero per-frame allocations)
  const physicsRef = useRef({
    dotDisp: new Float32Array(0),
    dotVel: new Float32Array(0),
    dashDisp: new Float32Array(0),
    dashVel: new Float32Array(0),
  })

  // Scratch math objects
  const scratch = useMemo(
    () => ({
      dummy: new THREE.Object3D(),
      raycaster: new THREE.Raycaster(),
      pointerVec: new THREE.Vector2(),
      invMatrix: new THREE.Matrix4(),
      localOrigin: new THREE.Vector3(),
      localDir: new THREE.Vector3(),
      worldCenter: new THREE.Vector3(),
      cameraForward: new THREE.Vector3(),
      interactionPlane: new THREE.Plane(),
      worldHit: new THREE.Vector3(),
      localHit: new THREE.Vector3(),
      quatX: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2),
      quatY: new THREE.Quaternion(),
      quatZ: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2),
    }),
    []
  )

  // Initialize instance colors & physics buffer sizes when particle budget changes
  useLayoutEffect(() => {
    physicsRef.current = {
      dotDisp: new Float32Array(dots.length * 3),
      dotVel: new Float32Array(dots.length * 3),
      dashDisp: new Float32Array(dashes.length * 3),
      dashVel: new Float32Array(dashes.length * 3),
    }

    const color = new THREE.Color()
    const dotsMesh = dotsMeshRef.current
    if (dotsMesh) {
      for (let i = 0; i < dots.length; i++) {
        color.set(dots[i].colorHex)
        dotsMesh.setColorAt(i, color)
      }
      if (dotsMesh.instanceColor) dotsMesh.instanceColor.needsUpdate = true
    }

    const dashesMesh = dashesMeshRef.current
    if (dashesMesh) {
      for (let i = 0; i < dashes.length; i++) {
        color.set(dashes[i].colorHex)
        dashesMesh.setColorAt(i, color)
      }
      if (dashesMesh.instanceColor) dashesMesh.instanceColor.needsUpdate = true
    }

    // Set initial static transforms immediately (vital for reduced-motion demand mode)
    const { dummy, quatX, quatY, quatZ } = scratch
    if (dotsMesh) {
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i]
        dummy.position.set(d.x, d.y, d.z)
        dummy.quaternion.identity()
        dummy.scale.setScalar(d.size)
        dummy.updateMatrix()
        dotsMesh.setMatrixAt(i, dummy.matrix)
      }
      dotsMesh.instanceMatrix.needsUpdate = true
    }

    if (dashesMesh) {
      for (let i = 0; i < dashes.length; i++) {
        const d = dashes[i]
        dummy.position.set(d.x, d.y, d.z)
        dummy.quaternion.copy(
          d.axis === 'x' ? quatX : d.axis === 'z' ? quatZ : quatY
        )
        dummy.scale.set(d.thickness, d.length, d.thickness)
        dummy.updateMatrix()
        dashesMesh.setMatrixAt(i, dummy.matrix)
      }
      dashesMesh.instanceMatrix.needsUpdate = true
    }

    invalidate()
  }, [dots, dashes, scratch, invalidate])

  // Keep camera Z synced smoothly on viewport changes
  useEffect(() => {
    camera.position.set(0, 0, layout.cameraZ)
    camera.updateProjectionMatrix()
    invalidate()
  }, [camera, layout.cameraZ, invalidate])

  useFrame((state, delta) => {
    const group = groupRef.current
    const dotsMesh = dotsMeshRef.current
    const dashesMesh = dashesMeshRef.current
    if (!group || !dotsMesh || !dashesMesh) return

    if (prefersReducedMotion) return

    const { dotDisp, dotVel, dashDisp, dashVel } = physicsRef.current
    if (dotDisp.length !== dots.length * 3 || dashDisp.length !== dashes.length * 3) return

    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime

    // Subtle suspended spatial motion
    group.rotation.y += dt * 0.135
    group.rotation.x = 0.42 + Math.sin(t * 0.34) * 0.075
    group.rotation.z = -0.18 + Math.cos(t * 0.27) * 0.045
    group.position.x = layout.position[0]
    group.position.y = layout.position[1] + Math.sin(t * 0.62) * 0.055
    group.position.z = layout.position[2]
    group.updateMatrixWorld()

    const {
      dummy,
      raycaster,
      pointerVec,
      invMatrix,
      localOrigin,
      localDir,
      worldCenter,
      cameraForward,
      interactionPlane,
      worldHit,
      localHit,
      quatX,
      quatY,
      quatZ,
    } = scratch

    const pointer = pointerRef.current
    let hasRay = false
    let hasPlaneHit = false

    if (pointer && pointer.active) {
      pointerVec.set(pointer.ndcX, pointer.ndcY)
      raycaster.setFromCamera(pointerVec, camera)

      invMatrix.copy(group.matrixWorld).invert()
      localOrigin.copy(raycaster.ray.origin).applyMatrix4(invMatrix)
      localDir.copy(raycaster.ray.direction).transformDirection(invMatrix).normalize()
      hasRay = true

      // Front-biased interaction plane facing camera for true localized 3D volume push
      group.getWorldPosition(worldCenter)
      camera.getWorldDirection(cameraForward)
      worldCenter.addScaledVector(cameraForward, -0.42)
      interactionPlane.setFromNormalAndCoplanarPoint(cameraForward, worldCenter)
      if (raycaster.ray.intersectPlane(interactionPlane, worldHit)) {
        localHit.copy(worldHit).applyMatrix4(invMatrix)
        hasPlaneHit = true
      }
    }

    const radius = layout.repulsionRadius
    const radiusSq = radius * radius
    const rayRadius = radius * 0.88
    const rayRadiusSq = rayRadius * rayRadius
    const stiffness = 17.5
    const damping = 7.2
    const pushStrength = 16.5

    const gather = gatherProgressRef ? Math.max(0, Math.min(1, gatherProgressRef.current)) : 1
    const scatterAmount = 1 - gather

    if (outerWireMatRef.current) {
      outerWireMatRef.current.opacity = 0.14 * gather
    }
    if (innerWireMatRef.current) {
      innerWireMatRef.current.opacity = 0.09 * gather
    }

    // Update dots
    for (let i = 0; i < dots.length; i++) {
      const d = dots[i]
      const i3 = i * 3

      const breath = Math.sin(t * d.speed + d.phase) * 0.015
      const restX = d.x + d.scatterX * scatterAmount + breath * 0.7
      const restY = d.y + d.scatterY * scatterAmount + Math.cos(t * d.speed * 0.85 + d.phase) * 0.015
      const restZ = d.z + d.scatterZ * scatterAmount + breath

      let fx = -stiffness * dotDisp[i3] - damping * dotVel[i3]
      let fy = -stiffness * dotDisp[i3 + 1] - damping * dotVel[i3 + 1]
      let fz = -stiffness * dotDisp[i3 + 2] - damping * dotVel[i3 + 2]

      if (hasRay) {
        const curX = restX + dotDisp[i3]
        const curY = restY + dotDisp[i3 + 1]
        const curZ = restZ + dotDisp[i3 + 2]

        // 1. 3D localized bubble repulsion around front-surface ray hit
        if (hasPlaneHit) {
          const hx = curX - localHit.x
          const hy = curY - localHit.y
          const hz = curZ - localHit.z
          const distSq = hx * hx + hy * hy + hz * hz
          if (distSq < radiusSq && distSq > 1e-6) {
            const dist = Math.sqrt(distSq)
            const falloff = 1 - dist / radius
            const mag = falloff * falloff * pushStrength
            fx += (hx / dist) * mag
            fy += (hy / dist) * mag
            fz += (hz / dist) * mag
          }
        }

        // 2. Gentle perpendicular clearance along the 3D cursor ray itself
        const ox = curX - localOrigin.x
        const oy = curY - localOrigin.y
        const oz = curZ - localOrigin.z
        const proj = ox * localDir.x + oy * localDir.y + oz * localDir.z
        const px = ox - localDir.x * proj
        const py = oy - localDir.y * proj
        const pz = oz - localDir.z * proj
        const perpSq = px * px + py * py + pz * pz
        if (perpSq < rayRadiusSq && perpSq > 1e-6) {
          const perp = Math.sqrt(perpSq)
          const falloff = 1 - perp / rayRadius
          const mag = falloff * falloff * (pushStrength * 0.42)
          fx += (px / perp) * mag
          fy += (py / perp) * mag
          fz += (pz / perp) * mag
        }
      }

      dotVel[i3] += fx * dt
      dotVel[i3 + 1] += fy * dt
      dotVel[i3 + 2] += fz * dt

      dotDisp[i3] += dotVel[i3] * dt
      dotDisp[i3 + 1] += dotVel[i3 + 1] * dt
      dotDisp[i3 + 2] += dotVel[i3 + 2] * dt

      dummy.position.set(restX + dotDisp[i3], restY + dotDisp[i3 + 1], restZ + dotDisp[i3 + 2])
      dummy.quaternion.identity()
      dummy.scale.setScalar(d.size)
      dummy.updateMatrix()
      dotsMesh.setMatrixAt(i, dummy.matrix)
    }
    dotsMesh.instanceMatrix.needsUpdate = true

    // Update short dashes
    for (let i = 0; i < dashes.length; i++) {
      const d = dashes[i]
      const i3 = i * 3

      const breath = Math.sin(t * d.speed + d.phase) * 0.012
      const restX = d.x + d.scatterX * scatterAmount + breath
      const restY = d.y + d.scatterY * scatterAmount - breath * 0.7
      const restZ = d.z + d.scatterZ * scatterAmount + breath * 0.5

      let fx = -stiffness * dashDisp[i3] - damping * dashVel[i3]
      let fy = -stiffness * dashDisp[i3 + 1] - damping * dashVel[i3 + 1]
      let fz = -stiffness * dashDisp[i3 + 2] - damping * dashVel[i3 + 2]

      if (hasRay && hasPlaneHit) {
        const curX = restX + dashDisp[i3]
        const curY = restY + dashDisp[i3 + 1]
        const curZ = restZ + dashDisp[i3 + 2]
        const hx = curX - localHit.x
        const hy = curY - localHit.y
        const hz = curZ - localHit.z
        const distSq = hx * hx + hy * hy + hz * hz
        if (distSq < radiusSq && distSq > 1e-6) {
          const dist = Math.sqrt(distSq)
          const falloff = 1 - dist / radius
          const mag = falloff * falloff * (pushStrength * 0.92)
          fx += (hx / dist) * mag
          fy += (hy / dist) * mag
          fz += (hz / dist) * mag
        }
      }

      dashVel[i3] += fx * dt
      dashVel[i3 + 1] += fy * dt
      dashVel[i3 + 2] += fz * dt

      dashDisp[i3] += dashVel[i3] * dt
      dashDisp[i3 + 1] += dashVel[i3 + 1] * dt
      dashDisp[i3 + 2] += dashVel[i3 + 2] * dt

      dummy.position.set(restX + dashDisp[i3], restY + dashDisp[i3 + 1], restZ + dashDisp[i3 + 2])
      dummy.quaternion.copy(
        d.axis === 'x' ? quatX : d.axis === 'z' ? quatZ : quatY
      )
      dummy.scale.set(d.thickness, d.length, d.thickness)
      dummy.updateMatrix()
      dashesMesh.setMatrixAt(i, dummy.matrix)
    }
    dashesMesh.instanceMatrix.needsUpdate = true
  })

  return (
    <>
      <fog
        attach="fog"
        args={[
          mode === 'auth' ? '#06060b' : '#fafafc',
          layout.fogNear,
          layout.fogFar,
        ]}
      />
      <group
        ref={groupRef}
        position={layout.position}
        scale={layout.scale}
        rotation={[0.42, 0.62, -0.18]}
      >
        {outerEdgesGeo && (
          <lineSegments geometry={outerEdgesGeo}>
            <lineBasicMaterial
              ref={outerWireMatRef}
              color="#8b5cf6"
              transparent
              opacity={0.14}
            />
          </lineSegments>
        )}
        {innerEdgesGeo && (
          <lineSegments geometry={innerEdgesGeo}>
            <lineBasicMaterial
              ref={innerWireMatRef}
              color="#3b82f6"
              transparent
              opacity={0.09}
            />
          </lineSegments>
        )}

        <instancedMesh
          ref={dotsMeshRef}
          args={[undefined, undefined, dots.length]}
          frustumCulled={false}
        >
          <icosahedronGeometry args={[1, 1]} />
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>

        <instancedMesh
          ref={dashesMeshRef}
          args={[undefined, undefined, dashes.length]}
          frustumCulled={false}
        >
          <cylinderGeometry args={[0.5, 0.5, 1, 6]} />
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>
      </group>
    </>
  )
}

interface ErrorBoundaryState {
  hasError: boolean
}

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }
    return this.props.children
  }
}

function detectWebGLSupport(): boolean {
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

interface ParticleCubeCanvasProps {
  mode?: 'hero' | 'auth'
  tier: ViewportTier
  prefersReducedMotion: boolean
  gatherProgressRef?: React.RefObject<number>
}

export function ParticleCubeCanvas({
  mode = 'hero',
  tier,
  prefersReducedMotion,
  gatherProgressRef,
}: ParticleCubeCanvasProps) {
  const [webglReady] = useState(() => detectWebGLSupport())
  const containerRef = useRef<HTMLDivElement>(null)
  const pointerRef = useRef<PointerState>({ ndcX: 0, ndcY: 0, active: false })

  useEffect(() => {
    if (prefersReducedMotion) {
      pointerRef.current.active = false
      return
    }

    const handlePointerMove = (e: PointerEvent) => {
      const el = containerRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return

      const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1
      const ndcY = -(((e.clientY - rect.top) / rect.height) * 2 - 1)
      pointerRef.current.ndcX = ndcX
      pointerRef.current.ndcY = ndcY
      pointerRef.current.active = true
    }

    const handlePointerLeave = () => {
      pointerRef.current.active = false
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    document.addEventListener('pointerleave', handlePointerLeave)
    window.addEventListener('blur', handlePointerLeave)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      document.removeEventListener('pointerleave', handlePointerLeave)
      window.removeEventListener('blur', handlePointerLeave)
    }
  }, [prefersReducedMotion])

  const fallback = (
    <ParticleCubeFallback
      mode={mode}
      tier={tier}
      prefersReducedMotion={prefersReducedMotion}
    />
  )

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 z-0 overflow-hidden bg-transparent"
    >
      {webglReady ? (
        <WebGLErrorBoundary fallback={fallback}>
          <Canvas
            dpr={tier === 'mobile' ? [1, 1.5] : [1, 2]}
            shadows={mode === 'hero' && tier !== 'mobile' ? 'soft' : false}
            camera={{ position: [0, 0, 7.2], fov: 40, near: 0.1, far: 30 }}
            frameloop={prefersReducedMotion ? 'demand' : 'always'}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: 'high-performance',
            }}
          >
            {mode === 'hero' && (
              <HeroFloatingObjects
                tier={tier}
                prefersReducedMotion={prefersReducedMotion}
                pointerRef={pointerRef}
              />
            )}
            <ParticleCubeCluster
              mode={mode}
              tier={tier}
              prefersReducedMotion={prefersReducedMotion}
              pointerRef={pointerRef}
              gatherProgressRef={gatherProgressRef}
            />
          </Canvas>
        </WebGLErrorBoundary>
      ) : (
        fallback
      )}
    </div>
  )
}
