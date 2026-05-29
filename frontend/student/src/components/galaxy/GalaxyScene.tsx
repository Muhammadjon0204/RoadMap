import { forwardRef, Suspense, useImperativeHandle, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette, ChromaticAberration } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import * as THREE from 'three'
import type { SpaceObject } from '../../types'
import { SpaceNode } from './SpaceNode'

interface GalaxySceneProps {
  nodes: SpaceObject[]
}

export interface GalaxySceneHandle {
  zoomIn: () => void
  zoomOut: () => void
  reset: () => void
}

const SCENE_BACKGROUND = '#03040d'

const PLANET_PRESETS = [
  { orbit: 145, speed: 0.038, tilt: 0.16, ellipse: 1.22 },
  { orbit: 118, speed: 0.052, tilt: -0.22, ellipse: 1.06 },
  { orbit: 92, speed: 0.068, tilt: 0.31, ellipse: 1.34 },
  { orbit: 68, speed: 0.086, tilt: -0.14, ellipse: 1.16 },
  { orbit: 48, speed: 0.11, tilt: 0.24, ellipse: 1.0 },
]

function CinematicStars() {
  const pointsRef = useRef<THREE.Points>(null)
  const materialRef = useRef<THREE.PointsMaterial>(null)

  const starCount = 4200

  const positions = useMemo(() => {
    const array = new Float32Array(starCount * 3)

    for (let i = 0; i < starCount; i++) {
      const radius = 260 + Math.random() * 900
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)

      array[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      array[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta)
      array[i * 3 + 2] = radius * Math.cos(phi)
    }

    return array
  }, [])

  useFrame((state) => {
    const elapsed = state.clock.elapsedTime

    if (pointsRef.current) {
      pointsRef.current.rotation.y = elapsed * 0.004
      pointsRef.current.rotation.x = Math.sin(elapsed * 0.04) * 0.012
    }

    if (materialRef.current) {
      materialRef.current.opacity = 0.46 + Math.sin(elapsed * 0.7) * 0.08
    }
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={materialRef}
        size={0.38}
        sizeAttenuation
        color="#ffffff"
        transparent
        opacity={0.52}
        depthWrite={false}
        depthTest
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

function GalaxyLighting() {
  return (
    <>
      <ambientLight intensity={0.025} />
      <hemisphereLight args={['#172554', '#020617', 0.28]} />

      <directionalLight position={[120, 80, 90]} intensity={2.1} color="#dbeafe" />
      <directionalLight position={[-90, -40, -70]} intensity={0.24} color="#4c1d95" />

      <pointLight position={[0, 0, 0]} intensity={1.25} distance={180} color="#6366f1" />
    </>
  )
}

function CinematicPostProcessing() {
  return (
    <EffectComposer multisampling={4}>
      <Bloom
        intensity={1.38}
        luminanceThreshold={0.22}
        luminanceSmoothing={0.88}
        mipmapBlur
      />

      <ChromaticAberration
        blendFunction={BlendFunction.NORMAL}
        offset={[0.00055, 0.00055]}
      />

      <Vignette eskil={false} offset={0.18} darkness={0.66} />
    </EffectComposer>
  )
}

function OrbitRing({
  radius,
  ellipse,
  color,
  tilt,
  opacity,
}: {
  radius: number
  ellipse: number
  color: string
  tilt: number
  opacity: number
}) {
  const geometry = useMemo(() => {
    const points: THREE.Vector3[] = []
    const segments = 240

    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2
      points.push(
        new THREE.Vector3(
          Math.cos(a) * radius * ellipse,
          0,
          Math.sin(a) * radius,
        ),
      )
    }

    return new THREE.BufferGeometry().setFromPoints(points)
  }, [radius, ellipse])

  return (
    <lineLoop geometry={geometry} rotation={[tilt, 0, 0]}>
      <lineBasicMaterial
        color={color}
        transparent
        opacity={opacity}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </lineLoop>
  )
}

function OrbitingNode({
  node,
  preset,
  index,
}: {
  node: SpaceObject
  preset: typeof PLANET_PRESETS[number]
  index: number
}) {
  const orbitRef = useRef<THREE.Group>(null)
  const phaseOffset = index * 1.35

  const visualNode = useMemo<SpaceObject>(() => {
    return {
      ...node,
      type: 'Planet',
      coordinateX: preset.orbit * preset.ellipse,
      coordinateY: 0,
      coordinateZ: 0,
    }
  }, [node, preset])

  useFrame(({ clock }) => {
    if (!orbitRef.current) return

    orbitRef.current.rotation.y = clock.elapsedTime * preset.speed + phaseOffset
    orbitRef.current.rotation.x = preset.tilt
  })

  return (
    <group ref={orbitRef}>
      <SpaceNode node={visualNode} coordinateScale={1} />
    </group>
  )
}

function StarSystem({ nodes }: { nodes: SpaceObject[] }) {
  const systemRef = useRef<THREE.Group>(null)

  const sortedLessons = useMemo(() => {
    return [...nodes]
      .sort((a, b) => a.orderInPhase - b.orderInPhase)
      .slice(0, 5)
  }, [nodes])

  const phase = sortedLessons[0]?.phaseNumber ?? 1

  const allLessonsCompleted =
    sortedLessons.length > 0 && sortedLessons.every((x) => x.status === 'Completed')

  const examNode = useMemo<SpaceObject>(() => {
    return {
      id: `phase-${phase}-exam-visual`,
      title: `Экзамен недели ${phase}`,
      description: 'Экзамен откроется после прохождения всех планет этой недели.',
      type: 'Star',
      status: allLessonsCompleted ? 'Available' : 'InProgress',
      phaseNumber: phase,
      orderInPhase: 6,
      coordinateX: 0,
      coordinateY: 0,
      coordinateZ: 0,
      iconCode: '⭐',
      color: '#facc15',
      glowColor: '#fde68a',
      isPublished: true,
      materialCount: 0,
      isAccessible: allLessonsCompleted,
    }
  }, [phase, allLessonsCompleted])

  useFrame(({ clock }) => {
    if (systemRef.current) {
      systemRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.045) * 0.035
    }
  })

  return (
    <group ref={systemRef} position={[0, 0, 0]}>
      <pointLight
        position={[0, 0, 0]}
        intensity={allLessonsCompleted ? 4.8 : 3.2}
        distance={150}
        color={examNode.glowColor}
        decay={2}
      />

      <SpaceNode node={examNode} coordinateScale={1} />

      {sortedLessons.map((node, index) => {
        const preset = PLANET_PRESETS[index] ?? PLANET_PRESETS[PLANET_PRESETS.length - 1]
        const color = node.glowColor || node.color || '#818CF8'

        return (
          <group key={node.id}>
            <OrbitRing
              radius={preset.orbit}
              ellipse={preset.ellipse}
              color={color}
              tilt={preset.tilt}
              opacity={node.status === 'Locked' ? 0.055 : 0.14}
            />

            <OrbitingNode node={node} preset={preset} index={index} />
          </group>
        )
      })}

      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[102, 103, 260]} />
        <meshBasicMaterial
          color="#818cf8"
          transparent
          opacity={0.035}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}

export const GalaxyScene = forwardRef<GalaxySceneHandle, GalaxySceneProps>(function GalaxyScene({ nodes }, ref) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const controlsRef = useRef<any>(null)

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768
  const cameraPos: [number, number, number] = isMobile ? [0, 55, 145] : [0, 95, 190]

  useImperativeHandle(ref, () => ({
    zoomIn: () => {
      if (controlsRef.current) {
        controlsRef.current.dollyIn(1.4)
        controlsRef.current.update()
      }
    },
    zoomOut: () => {
      if (controlsRef.current) {
        controlsRef.current.dollyOut(1.4)
        controlsRef.current.update()
      }
    },
    reset: () => {
      if (controlsRef.current) {
        controlsRef.current.reset()
      }
    },
  }))

  return (
    <Canvas
      camera={{ position: cameraPos, fov: 58, near: 0.1, far: 1800 }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.12,
        outputColorSpace: THREE.SRGBColorSpace,
      }}
      dpr={[1, 2]}
      style={{ background: SCENE_BACKGROUND, width: '100%', height: '100%' }}
    >
      <color attach="background" args={[SCENE_BACKGROUND]} />
      <fog attach="fog" args={[SCENE_BACKGROUND, 260, 980]} />

      <Suspense fallback={null}>
        <GalaxyLighting />
        <CinematicStars />
        <StarSystem nodes={nodes} />
        <CinematicPostProcessing />
      </Suspense>

      <OrbitControls
        ref={controlsRef}
        enablePan
        enableZoom
        enableRotate
        minDistance={35}
        maxDistance={520}
        zoomSpeed={2.1}
        rotateSpeed={0.55}
        panSpeed={0.7}
        enableDamping
        dampingFactor={0.065}
      />
    </Canvas>
  )
})