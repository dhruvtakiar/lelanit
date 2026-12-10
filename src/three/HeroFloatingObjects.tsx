import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { ViewportTier } from '../hooks/useViewportAndMotion'

export interface HeroPointerRefState {
  ndcX: number
  ndcY: number
  active: boolean
}

interface StudioMaterials {
  matteBlack: THREE.MeshStandardMaterial
  charcoalDark: THREE.MeshStandardMaterial
  gunmetal: THREE.MeshStandardMaterial
  deepViolet: THREE.MeshPhysicalMaterial
  electricBlue: THREE.MeshPhysicalMaterial
  darkGlass: THREE.MeshPhysicalMaterial
  opticalGlass: THREE.MeshPhysicalMaterial
  crispTrim: THREE.MeshStandardMaterial
  fresnelLens: THREE.MeshStandardMaterial
  dispose: () => void
}

function createFloatingMaterials(): StudioMaterials {
  // fog: false keeps every floating element dark, crisp, and high-contrast against the pink-blue gradient
  const matteBlack = new THREE.MeshStandardMaterial({
    color: '#0c0c12',
    roughness: 0.38,
    metalness: 0.3,
    fog: false,
  })
  const charcoalDark = new THREE.MeshStandardMaterial({
    color: '#1e1e2a',
    roughness: 0.34,
    metalness: 0.48,
    fog: false,
  })
  const gunmetal = new THREE.MeshStandardMaterial({
    color: '#6b7085',
    roughness: 0.24,
    metalness: 0.84,
    fog: false,
  })
  const deepViolet = new THREE.MeshPhysicalMaterial({
    color: '#5b21b6',
    roughness: 0.26,
    metalness: 0.42,
    clearcoat: 0.55,
    clearcoatRoughness: 0.16,
    fog: false,
  })
  const electricBlue = new THREE.MeshPhysicalMaterial({
    color: '#2563eb',
    roughness: 0.22,
    metalness: 0.48,
    clearcoat: 0.6,
    clearcoatRoughness: 0.14,
    fog: false,
  })
  const darkGlass = new THREE.MeshPhysicalMaterial({
    color: '#141320',
    roughness: 0.14,
    metalness: 0.18,
    clearcoat: 0.95,
    clearcoatRoughness: 0.06,
    ior: 1.5,
    fog: false,
  })
  const opticalGlass = new THREE.MeshPhysicalMaterial({
    color: '#0d152e',
    roughness: 0.06,
    metalness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    ior: 1.54,
    reflectivity: 0.95,
    fog: false,
  })
  const crispTrim = new THREE.MeshStandardMaterial({
    color: '#cbd2e6',
    roughness: 0.25,
    metalness: 0.72,
    fog: false,
  })
  const fresnelLens = new THREE.MeshStandardMaterial({
    color: '#dbeafe',
    emissive: '#60a5fa',
    emissiveIntensity: 0.45,
    roughness: 0.2,
    fog: false,
  })

  const all = [
    matteBlack,
    charcoalDark,
    gunmetal,
    deepViolet,
    electricBlue,
    darkGlass,
    opticalGlass,
    crispTrim,
    fresnelLens,
  ]

  return {
    matteBlack,
    charcoalDark,
    gunmetal,
    deepViolet,
    electricBlue,
    darkGlass,
    opticalGlass,
    crispTrim,
    fresnelLens,
    dispose: () => {
      for (const m of all) m.dispose()
    },
  }
}

/** Offscreen Antigravity studio reflection map giving dark metallic & glass surfaces sharp specular highlights */
function StudioEnvironmentMap() {
  const gl = useThree((state) => state.gl)

  const envTarget = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    pmrem.compileEquirectangularShader()

    const envScene = new THREE.Scene()
    const disposables: Array<{ dispose: () => void }> = []

    const addPanel = (
      w: number,
      h: number,
      pos: [number, number, number],
      lookAt: [number, number, number],
      color: string,
      intensity: number
    ) => {
      const geo = new THREE.PlaneGeometry(w, h)
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide,
      })
      const mesh = new THREE.Mesh(geo, mat)
      mesh.position.set(pos[0], pos[1], pos[2])
      mesh.lookAt(lookAt[0], lookAt[1], lookAt[2])
      envScene.add(mesh)
      disposables.push(geo, mat)
    }

    const domeGeo = new THREE.SphereGeometry(18, 20, 14)
    const domeMat = new THREE.MeshBasicMaterial({
      color: '#2e2942',
      side: THREE.BackSide,
    })
    envScene.add(new THREE.Mesh(domeGeo, domeMat))
    disposables.push(domeGeo, domeMat)

    // High-contrast studio key strips for crisp metallic bevels and glass reflections
    addPanel(14, 8, [2, 8, 3], [0, 0, 0], '#ffffff', 2.2)
    addPanel(10, 8, [8, 2, 2], [0, 0, 0], '#93c5fd', 1.65)
    addPanel(10, 8, [-8, 1, 2], [0, 0, 0], '#f9a8d4', 1.55)
    addPanel(12, 8, [0, -8, 1], [0, 0, 0], '#c4b5fd', 1.15)

    const target = pmrem.fromScene(envScene, 0.04)
    pmrem.dispose()
    for (const item of disposables) item.dispose()
    return target
  }, [gl])

  useEffect(() => {
    return () => envTarget.dispose()
  }, [envTarget])

  return <primitive object={envTarget.texture} attach="environment" />
}

function createRoundedRectShape(width: number, height: number, radius: number) {
  const shape = new THREE.Shape()
  const x = -width / 2
  const y = -height / 2
  shape.moveTo(x + radius, y)
  shape.lineTo(x + width - radius, y)
  shape.quadraticCurveTo(x + width, y, x + width, y + radius)
  shape.lineTo(x + width, y + height - radius)
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  shape.lineTo(x + radius, y + height)
  shape.quadraticCurveTo(x, y + height, x, y + height - radius)
  shape.lineTo(x, y + radius)
  shape.quadraticCurveTo(x, y, x + radius, y)
  return shape
}

/** 1. Event Management & Concert Production — Stage Spotlight Fixture */
function StageSpotlightObject({
  materials,
  castShadow,
}: {
  materials: StudioMaterials
  castShadow: boolean
}) {
  return (
    <group>
      {/* Gunmetal mounting U-yoke */}
      <mesh position={[0, 0.44, 0]} material={materials.gunmetal} castShadow={castShadow}>
        <boxGeometry args={[0.7, 0.06, 0.1]} />
      </mesh>
      <mesh position={[-0.33, 0.19, 0]} material={materials.gunmetal} castShadow={castShadow}>
        <boxGeometry args={[0.06, 0.52, 0.095]} />
      </mesh>
      <mesh position={[0.33, 0.19, 0]} material={materials.gunmetal} castShadow={castShadow}>
        <boxGeometry args={[0.06, 0.52, 0.095]} />
      </mesh>

      {/* Barrel */}
      <group rotation={[0.32, 0, 0]}>
        <mesh
          rotation={[Math.PI / 2, 0, 0]}
          material={materials.matteBlack}
          castShadow={castShadow}
          receiveShadow={castShadow}
        >
          <cylinderGeometry args={[0.26, 0.23, 0.62, 26]} />
        </mesh>
        <mesh position={[0, 0, -0.18]} material={materials.charcoalDark}>
          <torusGeometry args={[0.245, 0.022, 10, 26]} />
        </mesh>
        <mesh position={[0, 0, 0.29]} material={materials.deepViolet}>
          <torusGeometry args={[0.265, 0.026, 12, 26]} />
        </mesh>
        <mesh position={[0, 0, 0.295]} rotation={[Math.PI / 2, 0, 0]} material={materials.fresnelLens}>
          <cylinderGeometry args={[0.225, 0.225, 0.03, 26]} />
        </mesh>
        {/* Barn doors */}
        <mesh
          position={[0, 0.3, 0.41]}
          rotation={[-0.45, 0, 0]}
          material={materials.charcoalDark}
          castShadow={castShadow}
        >
          <boxGeometry args={[0.42, 0.024, 0.2]} />
        </mesh>
        <mesh
          position={[0, -0.3, 0.41]}
          rotation={[0.45, 0, 0]}
          material={materials.charcoalDark}
          castShadow={castShadow}
        >
          <boxGeometry args={[0.42, 0.024, 0.2]} />
        </mesh>
      </group>
    </group>
  )
}

/** 2. Experiential Marketing & Brand Activations — Architectural Stage Plinth & Orbital Installation */
function BrandActivationObject({
  materials,
  castShadow,
}: {
  materials: StudioMaterials
  castShadow: boolean
}) {
  return (
    <group>
      {/* Matte black stage plinth */}
      <mesh
        position={[0, -0.32, 0]}
        material={materials.matteBlack}
        castShadow={castShadow}
        receiveShadow={castShadow}
      >
        <cylinderGeometry args={[0.42, 0.46, 0.085, 32]} />
      </mesh>
      <mesh position={[0, -0.27, 0]} material={materials.gunmetal}>
        <cylinderGeometry args={[0.38, 0.38, 0.02, 32]} />
      </mesh>
      {/* Deep violet primary activation portal ring */}
      <mesh position={[0, 0.07, 0]} material={materials.deepViolet} castShadow={castShadow}>
        <torusGeometry args={[0.34, 0.058, 18, 42]} />
      </mesh>
      {/* Inner electric blue faceted core */}
      <mesh position={[0, 0.07, 0]} material={materials.electricBlue} castShadow={castShadow}>
        <icosahedronGeometry args={[0.145, 1]} />
      </mesh>
      {/* Outer gunmetal orbital ring */}
      <mesh
        position={[0, 0.07, 0]}
        rotation={[0.45, 0.5, 0.25]}
        material={materials.gunmetal}
      >
        <torusGeometry args={[0.46, 0.022, 12, 42]} />
      </mesh>
    </group>
  )
}

/** 3. Marketing & Promotions — Sculpted Charcoal & Violet Acoustic Broadcast Horn */
function MarketingHornObject({
  materials,
  castShadow,
}: {
  materials: StudioMaterials
  castShadow: boolean
}) {
  const hornGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.06, -0.44),
      new THREE.Vector2(0.085, -0.22),
      new THREE.Vector2(0.14, 0.02),
      new THREE.Vector2(0.25, 0.22),
      new THREE.Vector2(0.4, 0.36),
      new THREE.Vector2(0.36, 0.36),
      new THREE.Vector2(0.21, 0.21),
      new THREE.Vector2(0.11, 0.02),
      new THREE.Vector2(0.055, -0.22),
      new THREE.Vector2(0.04, -0.44),
    ]
    return new THREE.LatheGeometry(pts, 32)
  }, [])

  useEffect(() => {
    return () => hornGeo.dispose()
  }, [hornGeo])

  return (
    <group rotation={[0, 0, -Math.PI / 3]}>
      <mesh
        geometry={hornGeo}
        material={materials.charcoalDark}
        castShadow={castShadow}
        receiveShadow={castShadow}
      />
      <mesh position={[0, -0.46, 0]} material={materials.matteBlack} castShadow={castShadow}>
        <cylinderGeometry args={[0.095, 0.08, 0.18, 24]} />
      </mesh>
      <mesh position={[0, 0.36, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.deepViolet}>
        <torusGeometry args={[0.385, 0.026, 12, 32]} />
      </mesh>
      <mesh position={[0, 0.55, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.electricBlue}>
        <torusGeometry args={[0.24, 0.02, 10, 28]} />
      </mesh>
    </group>
  )
}

/** 4. Graphic Designing — Geometric Dark Metallic Ring & Deep-Violet Crystal */
function GraphicDesignObject({
  materials,
  castShadow,
}: {
  materials: StudioMaterials
  castShadow: boolean
}) {
  return (
    <group>
      <mesh
        rotation={[0.5, 0.35, 0.2]}
        material={materials.gunmetal}
        castShadow={castShadow}
        receiveShadow={castShadow}
      >
        <torusGeometry args={[0.42, 0.04, 18, 44]} />
      </mesh>
      <mesh
        rotation={[0.4, 0.6, 0.2]}
        material={materials.deepViolet}
        castShadow={castShadow}
        receiveShadow={castShadow}
      >
        <octahedronGeometry args={[0.24, 0]} />
      </mesh>
      <mesh position={[0.34, 0.22, 0.14]} material={materials.electricBlue} castShadow={castShadow}>
        <sphereGeometry args={[0.09, 18, 18]} />
      </mesh>
      <mesh position={[-0.32, -0.22, -0.12]} material={materials.matteBlack} castShadow={castShadow}>
        <sphereGeometry args={[0.075, 16, 16]} />
      </mesh>
    </group>
  )
}

/** 5. Video Editing & Creative Production — Cinema Camera */
function CinemaCameraObject({
  materials,
  castShadow,
}: {
  materials: StudioMaterials
  castShadow: boolean
}) {
  return (
    <group>
      <mesh material={materials.matteBlack} castShadow={castShadow} receiveShadow={castShadow}>
        <boxGeometry args={[0.64, 0.48, 0.74]} />
      </mesh>
      <mesh position={[0, 0.34, 0.15]} material={materials.gunmetal} castShadow={castShadow}>
        <cylinderGeometry args={[0.028, 0.028, 0.18, 14]} />
      </mesh>
      <mesh position={[0, 0.34, -0.15]} material={materials.gunmetal} castShadow={castShadow}>
        <cylinderGeometry args={[0.028, 0.028, 0.18, 14]} />
      </mesh>
      <mesh position={[0, 0.44, 0]} material={materials.charcoalDark} castShadow={castShadow}>
        <boxGeometry args={[0.12, 0.065, 0.52]} />
      </mesh>
      <mesh
        position={[0, -0.02, 0.4]}
        rotation={[Math.PI / 2, 0, 0]}
        material={materials.gunmetal}
      >
        <cylinderGeometry args={[0.22, 0.23, 0.065, 24]} />
      </mesh>
      <mesh
        position={[0, -0.02, 0.54]}
        rotation={[Math.PI / 2, 0, 0]}
        material={materials.charcoalDark}
        castShadow={castShadow}
      >
        <cylinderGeometry args={[0.2, 0.21, 0.24, 24]} />
      </mesh>
      <mesh
        position={[0, -0.02, 0.56]}
        rotation={[Math.PI / 2, 0, 0]}
        material={materials.deepViolet}
      >
        <cylinderGeometry args={[0.214, 0.214, 0.05, 24]} />
      </mesh>
      <mesh position={[0, -0.02, 0.72]} material={materials.matteBlack} castShadow={castShadow}>
        <boxGeometry args={[0.54, 0.4, 0.16]} />
      </mesh>
      <mesh position={[0, -0.02, 0.67]} scale={[1, 1, 0.35]} material={materials.opticalGlass}>
        <sphereGeometry args={[0.175, 22, 16]} />
      </mesh>
    </group>
  )
}

/** 6. Website Design & Development — Sleek Dark-Obsidian Glass Spatial UI Card */
function DigitalInterfaceObject({
  materials,
  castShadow,
}: {
  materials: StudioMaterials
  castShadow: boolean
}) {
  const cardGeo = useMemo(() => {
    const shape = createRoundedRectShape(1.06, 0.74, 0.09)
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.018,
      bevelThickness: 0.018,
    })
    geo.center()
    return geo
  }, [])

  useEffect(() => {
    return () => cardGeo.dispose()
  }, [cardGeo])

  return (
    <group>
      <mesh geometry={cardGeo} material={materials.darkGlass} castShadow={castShadow} receiveShadow={castShadow} />
      <mesh position={[-0.36, 0.24, 0.044]} material={materials.electricBlue}>
        <sphereGeometry args={[0.025, 14, 14]} />
      </mesh>
      <mesh position={[-0.29, 0.24, 0.044]} material={materials.deepViolet}>
        <sphereGeometry args={[0.025, 14, 14]} />
      </mesh>
      <mesh position={[-0.22, 0.24, 0.044]} material={materials.crispTrim}>
        <sphereGeometry args={[0.025, 14, 14]} />
      </mesh>
      <mesh position={[0.14, 0.24, 0.042]} material={materials.crispTrim}>
        <boxGeometry args={[0.5, 0.04, 0.016]} />
      </mesh>
      <mesh position={[-0.13, 0.01, 0.044]} material={materials.charcoalDark} castShadow={castShadow}>
        <boxGeometry args={[0.56, 0.23, 0.022]} />
      </mesh>
      <mesh position={[0.3, 0.01, 0.044]} material={materials.deepViolet} castShadow={castShadow}>
        <boxGeometry args={[0.21, 0.23, 0.022]} />
      </mesh>
      <mesh position={[-0.22, -0.21, 0.044]} material={materials.electricBlue}>
        <boxGeometry args={[0.34, 0.075, 0.022]} />
      </mesh>
    </group>
  )
}

interface FloatingElementSpec {
  id: string
  position: [number, number, number]
  rotation: [number, number, number]
  scale: number
  floatSpeed: number
  floatAmpY: number
  floatAmpX: number
  rotSpeed: number
  rotAmp: number
  phase: number
  children: ReactNode
}

function FloatingServiceElement({
  spec,
  pointerRef,
  prefersReducedMotion,
}: {
  spec: FloatingElementSpec
  pointerRef: React.RefObject<HeroPointerRefState>
  prefersReducedMotion: boolean
}) {
  const groupRef = useRef<THREE.Group>(null)
  const smoothPointer = useRef({ x: 0, y: 0 })

  useFrame((state, delta) => {
    const group = groupRef.current
    if (!group || prefersReducedMotion) return

    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    const pointer = pointerRef.current

    const targetPx = pointer?.active ? pointer.ndcX : 0
    const targetPy = pointer?.active ? pointer.ndcY : 0
    smoothPointer.current.x = THREE.MathUtils.damp(smoothPointer.current.x, targetPx, 2.4, dt)
    smoothPointer.current.y = THREE.MathUtils.damp(smoothPointer.current.y, targetPy, 2.4, dt)

    const depthFactor = THREE.MathUtils.clamp(0.08 + (spec.position[2] + 1.0) * 0.04, 0.05, 0.16)
    const bobY = Math.sin(t * spec.floatSpeed + spec.phase) * spec.floatAmpY
    const driftX = Math.cos(t * spec.floatSpeed * 0.72 + spec.phase) * spec.floatAmpX

    group.position.set(
      spec.position[0] + driftX + smoothPointer.current.x * depthFactor,
      spec.position[1] + bobY + smoothPointer.current.y * depthFactor,
      spec.position[2]
    )

    if (spec.rotAmp > 0) {
      group.rotation.set(
        spec.rotation[0] +
          Math.sin(t * spec.rotSpeed + spec.phase) * spec.rotAmp -
          smoothPointer.current.y * 0.05,
        spec.rotation[1] +
          Math.cos(t * spec.rotSpeed * 0.85 + spec.phase) * spec.rotAmp * 1.15 +
          smoothPointer.current.x * 0.06,
        spec.rotation[2]
      )
    }
  })

  return (
    <group
      ref={groupRef}
      position={spec.position}
      rotation={spec.rotation}
      scale={spec.scale}
    >
      {spec.children}
    </group>
  )
}

interface HeroFloatingObjectsProps {
  tier: ViewportTier
  prefersReducedMotion: boolean
  pointerRef: React.RefObject<HeroPointerRefState>
}

/**
 * Renders 6 dark, clearly visible dimensional service objects scattered independently
 * throughout the hero composition — strictly outside the cube and clear of hero text.
 */
export function HeroFloatingObjects({
  tier,
  prefersReducedMotion,
  pointerRef,
}: HeroFloatingObjectsProps) {
  const materials = useMemo(() => createFloatingMaterials(), [])

  useEffect(() => {
    return () => materials.dispose()
  }, [materials])

  const castShadow = tier !== 'mobile'

  const elements = useMemo<FloatingElementSpec[]>(() => {
    if (tier === 'mobile') {
      return [
        {
          id: 'mobile-spotlight',
          position: [-1.02, 2.22, 0.05],
          rotation: [0.24, 0.56, -0.12],
          scale: 0.28,
          floatSpeed: 0.34,
          floatAmpY: 0.04,
          floatAmpX: 0.018,
          rotSpeed: 0.2,
          rotAmp: 0.055,
          phase: 0.5,
          children: <StageSpotlightObject materials={materials} castShadow={false} />,
        },
        {
          id: 'mobile-camera',
          position: [1.02, 2.24, 0.05],
          rotation: [0.22, -0.66, -0.08],
          scale: 0.29,
          floatSpeed: 0.38,
          floatAmpY: 0.04,
          floatAmpX: 0.018,
          rotSpeed: 0.22,
          rotAmp: 0.06,
          phase: 2.1,
          children: <CinemaCameraObject materials={materials} castShadow={false} />,
        },
        {
          id: 'mobile-design',
          position: [0.95, -0.18, 0.1],
          rotation: [0.3, -0.44, 0.16],
          scale: 0.28,
          floatSpeed: 0.3,
          floatAmpY: 0.036,
          floatAmpX: 0.018,
          rotSpeed: 0.24,
          rotAmp: 0.07,
          phase: 4.0,
          children: <GraphicDesignObject materials={materials} castShadow={false} />,
        },
      ]
    }

    if (tier === 'tablet') {
      return [
        {
          id: 'tablet-spotlight',
          position: [-2.05, 2.02, 0.05],
          rotation: [0.24, 0.56, -0.12],
          scale: 0.34,
          floatSpeed: 0.34,
          floatAmpY: 0.048,
          floatAmpX: 0.022,
          rotSpeed: 0.2,
          rotAmp: 0.06,
          phase: 0.4,
          children: <StageSpotlightObject materials={materials} castShadow={castShadow} />,
        },
        {
          id: 'tablet-camera',
          position: [2.08, 2.04, 0.05],
          rotation: [0.22, -0.66, -0.08],
          scale: 0.34,
          floatSpeed: 0.38,
          floatAmpY: 0.048,
          floatAmpX: 0.022,
          rotSpeed: 0.22,
          rotAmp: 0.06,
          phase: 1.9,
          children: <CinemaCameraObject materials={materials} castShadow={castShadow} />,
        },
        {
          id: 'tablet-activation',
          position: [-1.92, -0.05, 0.1],
          rotation: [0.16, 0.42, 0.06],
          scale: 0.33,
          floatSpeed: 0.3,
          floatAmpY: 0.042,
          floatAmpX: 0.02,
          rotSpeed: 0.18,
          rotAmp: 0.055,
          phase: 3.4,
          children: <BrandActivationObject materials={materials} castShadow={castShadow} />,
        },
        {
          id: 'tablet-ui',
          position: [1.96, -0.05, 0.1],
          rotation: [0.1, -0.44, 0.04],
          scale: 0.34,
          floatSpeed: 0.32,
          floatAmpY: 0.042,
          floatAmpX: 0.02,
          rotSpeed: 0.16,
          rotAmp: 0.04,
          phase: 4.9,
          children: <DigitalInterfaceObject materials={materials} castShadow={castShadow} />,
        },
      ]
    }

    // Desktop: 6 dark, distinct service elements spread across the whole hero outside the cube
    return [
      {
        id: 'event-spotlight',
        position: [-2.88, 1.66, 0.2],
        rotation: [0.26, 0.56, -0.12],
        scale: 0.38,
        floatSpeed: 0.33,
        floatAmpY: 0.05,
        floatAmpX: 0.024,
        rotSpeed: 0.2,
        rotAmp: 0.055,
        phase: 0.3,
        children: <StageSpotlightObject materials={materials} castShadow={castShadow} />,
      },
      {
        id: 'marketing-horn',
        position: [-0.95, 1.84, 0.2],
        rotation: [0.24, -0.42, 0.12],
        scale: 0.36,
        floatSpeed: 0.36,
        floatAmpY: 0.048,
        floatAmpX: 0.022,
        rotSpeed: 0.19,
        rotAmp: 0.052,
        phase: 1.4,
        children: <MarketingHornObject materials={materials} castShadow={castShadow} />,
      },
      {
        id: 'video-camera',
        position: [1.82, 1.98, -0.1],
        rotation: [0.2, -0.62, -0.08],
        scale: 0.36,
        floatSpeed: 0.39,
        floatAmpY: 0.048,
        floatAmpX: 0.022,
        rotSpeed: 0.22,
        rotAmp: 0.055,
        phase: 2.6,
        children: <CinemaCameraObject materials={materials} castShadow={castShadow} />,
      },
      {
        id: 'web-ui-card',
        position: [-1.45, -1.24, 0.22],
        rotation: [0.08, 0.32, -0.04],
        scale: 0.4,
        floatSpeed: 0.31,
        floatAmpY: 0.045,
        floatAmpX: 0.02,
        rotSpeed: 0.16,
        rotAmp: 0.036,
        phase: 3.7,
        children: <DigitalInterfaceObject materials={materials} castShadow={castShadow} />,
      },
      {
        id: 'brand-activation',
        position: [-2.78, -1.86, 0.15],
        rotation: [0.18, 0.42, -0.06],
        scale: 0.38,
        floatSpeed: 0.34,
        floatAmpY: 0.048,
        floatAmpX: 0.022,
        rotSpeed: 0.21,
        rotAmp: 0.058,
        phase: 4.8,
        children: <BrandActivationObject materials={materials} castShadow={castShadow} />,
      },
      {
        id: 'graphic-design-prism',
        position: [-0.55, -1.96, 0.32],
        rotation: [0.32, 0.44, 0.16],
        scale: 0.38,
        floatSpeed: 0.29,
        floatAmpY: 0.048,
        floatAmpX: 0.024,
        rotSpeed: 0.24,
        rotAmp: 0.072,
        phase: 5.7,
        children: <GraphicDesignObject materials={materials} castShadow={castShadow} />,
      },
    ]
  }, [tier, materials, castShadow])

  return (
    <>
      <StudioEnvironmentMap />

      {/* Studio lighting tuned for crisp highlights and rich dark silhouettes */}
      <ambientLight intensity={0.52} color="#f3eeff" />
      <hemisphereLight args={['#ffffff', '#d8b4fe', 0.78]} />
      <directionalLight
        position={[4.5, 6.0, 5.5]}
        intensity={1.85}
        color="#ffffff"
        castShadow={castShadow}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-camera-near={1}
        shadow-camera-far={20}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
      />
      <directionalLight position={[-4.5, 2.5, 3.5]} intensity={0.8} color="#f5d0fe" />
      <pointLight position={[2.8, 1.4, 2.8]} intensity={0.95} distance={10} decay={2} color="#93c5fd" />

      <group>
        {elements.map((spec) => (
          <FloatingServiceElement
            key={spec.id}
            spec={spec}
            pointerRef={pointerRef}
            prefersReducedMotion={prefersReducedMotion}
          />
        ))}
      </group>
    </>
  )
}
