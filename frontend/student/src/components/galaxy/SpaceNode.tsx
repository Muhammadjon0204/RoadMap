import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Mesh, Points } from 'three'
import type { SpaceObject } from '../../types'
import { useGalaxyStore } from '../../store/galaxy'

interface SpaceNodeProps {
  node: SpaceObject
  coordinateScale?: number
}

function getBaseRadius(type: SpaceObject['type']): number {
  switch (type) {
    case 'NeutronStar': return 1.8
    case 'BlackHole': return 3.2
    case 'Star': return 10.5
    case 'Nebula': return 2.8
    default: return 3.2
  }
}

function getRadius(node: SpaceObject): number {
  const base = getBaseRadius(node.type)

  if (node.status === 'InProgress') return base * 1.22
  if (node.status === 'Locked') return base * 0.92

  return base
}

function getColor(node: SpaceObject): string {
  return node.color || '#818CF8'
}

function getGlowColor(node: SpaceObject): string {
  return node.glowColor || node.color || '#818CF8'
}

function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}

function makePlanetTexture(baseColor: string, seed: number, type: 'surface' | 'clouds' | 'normal') {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size

  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const base = new THREE.Color(baseColor)
  const dark = base.clone().multiplyScalar(0.42)
  const mid = base.clone().multiplyScalar(0.82)
  const light = base.clone().lerp(new THREE.Color('#ffffff'), 0.35)

  const gradient = ctx.createLinearGradient(0, 0, size, size)

  if (type === 'clouds') {
    gradient.addColorStop(0, 'rgba(255,255,255,0.04)')
    gradient.addColorStop(0.5, 'rgba(255,255,255,0.22)')
    gradient.addColorStop(1, 'rgba(255,255,255,0.06)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)

    for (let i = 0; i < 120; i++) {
      const x = seededRandom(seed + i * 9.1) * size
      const y = seededRandom(seed + i * 4.7) * size
      const w = 40 + seededRandom(seed + i * 3.2) * 120
      const h = 8 + seededRandom(seed + i * 7.6) * 34

      ctx.beginPath()
      ctx.ellipse(x, y, w, h, seededRandom(seed + i) * Math.PI, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255,255,255,${0.025 + seededRandom(seed + i * 5.5) * 0.12})`
      ctx.fill()
    }
  } else if (type === 'normal') {
    ctx.fillStyle = '#8080ff'
    ctx.fillRect(0, 0, size, size)

    for (let i = 0; i < 2200; i++) {
      const x = seededRandom(seed + i * 1.3) * size
      const y = seededRandom(seed + i * 2.7) * size
      const r = 1 + seededRandom(seed + i * 8.1) * 4
      const v = Math.floor(100 + seededRandom(seed + i * 6.2) * 80)

      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fillStyle = `rgb(${v},${v},255)`
      ctx.fill()
    }
  } else {
    gradient.addColorStop(0, `#${dark.getHexString()}`)
    gradient.addColorStop(0.45, `#${mid.getHexString()}`)
    gradient.addColorStop(1, `#${light.getHexString()}`)
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)

    for (let i = 0; i < 28; i++) {
      const y = seededRandom(seed + i * 11.3) * size
      const height = 10 + seededRandom(seed + i * 5.8) * 42

      ctx.beginPath()
      ctx.ellipse(
        size / 2,
        y,
        size * (0.45 + seededRandom(seed + i * 2.4) * 0.45),
        height,
        seededRandom(seed + i * 3.1) * 0.25,
        0,
        Math.PI * 2,
      )

      const bandColor = base.clone().lerp(
        new THREE.Color(seededRandom(seed + i) > 0.5 ? '#ffffff' : '#000000'),
        0.18,
      )

      ctx.fillStyle = `rgba(${Math.floor(bandColor.r * 255)}, ${Math.floor(
        bandColor.g * 255,
      )}, ${Math.floor(bandColor.b * 255)}, ${0.12 + seededRandom(seed + i * 9.7) * 0.23})`
      ctx.fill()
    }

    for (let i = 0; i < 900; i++) {
      const x = seededRandom(seed + i * 1.91) * size
      const y = seededRandom(seed + i * 2.73) * size
      const r = 0.5 + seededRandom(seed + i * 8.31) * 2.2
      const alpha = 0.04 + seededRandom(seed + i * 6.41) * 0.16

      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fillStyle = seededRandom(seed + i * 3.17) > 0.5
        ? `rgba(255,255,255,${alpha})`
        : `rgba(0,0,0,${alpha})`
      ctx.fill()
    }
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.anisotropy = 8
  texture.needsUpdate = true

  return texture
}

function Atmosphere({
  radius,
  color,
  active,
  locked,
}: {
  radius: number
  color: string
  active: boolean
  locked: boolean
}) {
  return (
    <mesh scale={active ? 1.105 : 1.075}>
      <sphereGeometry args={[radius, 128, 128]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={locked ? 0.055 : active ? 0.16 : 0.09}
        blending={THREE.AdditiveBlending}
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  )
}

function PlanetClouds({
  radius,
  texture,
  locked,
}: {
  radius: number
  texture: THREE.Texture
  locked: boolean
}) {
  const ref = useRef<Mesh>(null)

  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = clock.elapsedTime * 0.025
      ref.current.rotation.x = Math.sin(clock.elapsedTime * 0.09) * 0.025
    }
  })

  return (
    <mesh ref={ref} scale={1.021}>
      <sphereGeometry args={[radius, 128, 128]} />
      <meshStandardMaterial
        map={texture}
        transparent
        opacity={locked ? 0.09 : 0.24}
        roughness={1}
        metalness={0}
        depthWrite={false}
      />
    </mesh>
  )
}

function PlanetRingSystem({
  radius,
  color,
  completed,
  locked,
}: {
  radius: number
  color: string
  completed: boolean
  locked: boolean
}) {
  const groupRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.z = Math.sin(clock.elapsedTime * 0.12) * 0.035
    }
  })

  const baseOpacity = locked ? 0.045 : completed ? 0.2 : 0.12

  return (
    <group ref={groupRef} rotation={[Math.PI / 3, 0.22, 0]}>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i}>
          <torusGeometry
            args={[
              radius * (1.42 + i * 0.115),
              radius * (0.008 + i * 0.003),
              12,
              220,
            ]}
          />
          <meshBasicMaterial
            color={i === 1 || i === 3 ? '#ffffff' : color}
            transparent
            opacity={Math.max(baseOpacity - i * 0.014, locked ? 0.018 : 0.035)}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}

      <mesh>
        <torusGeometry args={[radius * 1.78, radius * 0.018, 16, 240]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={locked ? 0.025 : completed ? 0.13 : 0.075}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}

function OrbitalParticles({ radius, color }: { radius: number; color: string }) {
  const ref = useRef<Points>(null)

  const positions = useMemo(() => {
    const count = 48
    const array = new Float32Array(count * 3)

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2
      const r = radius * (1.85 + Math.random() * 0.45)

      array[i * 3] = Math.cos(angle) * r
      array[i * 3 + 1] = (Math.random() - 0.5) * radius * 0.22
      array[i * 3 + 2] = Math.sin(angle) * r
    }

    return array
  }, [radius])

  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = clock.elapsedTime * 0.58
      ref.current.rotation.x = Math.sin(clock.elapsedTime * 0.35) * 0.22
    }
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={0.11}
        sizeAttenuation
        transparent
        opacity={0.78}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  )
}

function SolarCorona({
  radius,
  color,
  locked,
}: {
  radius: number
  color: string
  locked: boolean
}) {
  const groupRef = useRef<THREE.Group>(null)

  const layers = useMemo(() => {
    return Array.from({ length: 18 }).map((_, i) => ({
      key: i,
      scale: 1.12 + i * 0.045,
      opacity: Math.max(0.105 - i * 0.0048, 0.018),
      rotation: seededRandom(i * 77) * Math.PI * 2,
    }))
  }, [])

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.z = clock.elapsedTime * 0.035
      groupRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.15) * 0.08
    }
  })

  return (
    <group ref={groupRef}>
      {layers.map((layer) => (
        <mesh key={layer.key} scale={layer.scale} rotation={[0, 0, layer.rotation]}>
          <sphereGeometry args={[radius, 64, 64]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={locked ? layer.opacity * 0.45 : layer.opacity}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
            depthWrite={false}
          />
        </mesh>
      ))}

      <mesh scale={1.42}>
        <sphereGeometry args={[radius, 96, 96]} />
        <meshBasicMaterial
          color="#fff3b0"
          transparent
          opacity={locked ? 0.035 : 0.07}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}

function NebulaCloud({
  radius,
  color,
  locked,
}: {
  radius: number
  color: string
  locked: boolean
}) {
  const groupRef = useRef<THREE.Group>(null)

  const blobs = useMemo(() => {
    return Array.from({ length: 11 }).map((_, i) => ({
      key: i,
      scale: 0.35 + Math.random() * 1.15,
      opacity: 0.08 + Math.random() * 0.24,
      position: [
        (Math.random() - 0.5) * radius * 2.8,
        (Math.random() - 0.5) * radius * 1.7,
        (Math.random() - 0.5) * radius * 2.8,
      ] as [number, number, number],
    }))
  }, [radius])

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = clock.elapsedTime * 0.025
      groupRef.current.rotation.x = Math.sin(clock.elapsedTime * 0.06) * 0.11
    }
  })

  return (
    <group ref={groupRef}>
      {blobs.map((blob) => (
        <mesh key={blob.key} position={blob.position} scale={blob.scale}>
          <sphereGeometry args={[radius, 48, 48]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={locked ? blob.opacity * 0.35 : blob.opacity}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  )
}

export function SpaceNode({ node, coordinateScale = 18 }: SpaceNodeProps) {
  const meshRef = useRef<Mesh>(null)
  const diskRef = useRef<Mesh>(null)
  const secondDiskRef = useRef<Mesh>(null)

  const [hovered, setHovered] = useState(false)
  const selectNode = useGalaxyStore((s) => s.selectNode)

  const locked = node.status === 'Locked'
  const isActive = node.status === 'InProgress'
  const isCompleted = node.status === 'Completed'

  const radius = getRadius(node)
  const color = getColor(node)
  const glowColor = getGlowColor(node)

  const numericIdSeed = String(node.id)
    .split('')
    .reduce((sum, char) => sum + char.charCodeAt(0), 0)

  const textureSeed = numericIdSeed * 91 + node.phaseNumber * 17 + node.orderInPhase * 7

  const planetSurface = useMemo(
    () => makePlanetTexture(color, textureSeed, 'surface'),
    [color, textureSeed],
  )

  const planetClouds = useMemo(
    () => makePlanetTexture('#ffffff', textureSeed + 500, 'clouds'),
    [textureSeed],
  )

  const planetNormal = useMemo(
    () => makePlanetTexture(color, textureSeed + 900, 'normal'),
    [color, textureSeed],
  )

  const position: [number, number, number] = [
    node.coordinateX / coordinateScale,
    node.coordinateY / coordinateScale,
    node.coordinateZ / coordinateScale,
  ]

  useFrame(({ clock }) => {
    const t = clock.elapsedTime

    if (meshRef.current) {
      const hoverScale = hovered ? 1.08 : 1
      const activePulse = isActive ? 1 + Math.sin(t * 1.9) * 0.035 : 1

      meshRef.current.scale.setScalar(hoverScale * activePulse)

      if (node.type === 'NeutronStar') {
        meshRef.current.rotation.y += 0.105
        meshRef.current.rotation.x += 0.052
      } else if (node.type === 'BlackHole') {
        meshRef.current.rotation.y += 0.014
      } else if (node.type === 'Star') {
        meshRef.current.rotation.y += 0.015
        meshRef.current.rotation.x += 0.004
      } else {
        meshRef.current.rotation.y += isCompleted ? 0.007 : 0.0035
      }
    }

    if (diskRef.current) diskRef.current.rotation.z += 0.055
    if (secondDiskRef.current) secondDiskRef.current.rotation.z -= 0.038
  })

  function renderMaterial() {
    switch (node.type) {
      case 'Star':
        return (
          <meshStandardMaterial
            color={locked ? '#f59e0b' : color}
            emissive={locked ? '#fbbf24' : color}
            emissiveIntensity={locked ? 0.85 : 1.45}
            roughness={0.45}
            metalness={0}
            transparent={locked}
            opacity={locked ? 0.9 : 1}
          />
        )

      case 'BlackHole':
        return (
          <meshStandardMaterial
            color="#000000"
            emissive="#020006"
            emissiveIntensity={locked ? 0.03 : 0.05}
            roughness={0.16}
            metalness={0.75}
            transparent={locked}
            opacity={locked ? 0.8 : 1}
          />
        )

      case 'NeutronStar':
        return (
          <meshStandardMaterial
            color={locked ? '#cbd5e1' : '#ffffff'}
            emissive={glowColor}
            emissiveIntensity={locked ? 0.65 : 2.35}
            roughness={0.2}
            metalness={0.03}
            transparent={locked}
            opacity={locked ? 0.78 : 1}
          />
        )

      case 'Nebula':
        return (
          <meshBasicMaterial
            color={color}
            transparent
            opacity={locked ? 0.11 : 0.22}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        )

      default:
        return (
          <meshStandardMaterial
            map={planetSurface || undefined}
            normalMap={planetNormal || undefined}
            normalScale={new THREE.Vector2(locked ? 0.35 : 0.55, locked ? 0.35 : 0.55)}
            color={locked ? '#9ca3af' : '#ffffff'}
            roughness={locked ? 0.96 : 0.92}
            metalness={0.015}
            emissive={glowColor}
            emissiveIntensity={locked ? 0.025 : isCompleted ? 0.06 : isActive ? 0.035 : 0.008}
            transparent={locked}
            opacity={locked ? 0.72 : 1}
          />
        )
    }
  }

  return (
    <group position={position}>
      <pointLight
        color={glowColor}
        intensity={
          locked ? (
            node.type === 'Star' ? 1.65 :
            node.type === 'NeutronStar' ? 1.25 :
            node.type === 'BlackHole' ? 0.45 :
            0.28
          ) :
          node.type === 'NeutronStar' ? 7.5 :
          node.type === 'Star' ? 3.8 :
          node.type === 'BlackHole' ? 2.1 :
          isActive ? 2.2 :
          isCompleted ? 1.15 : 0.42
        }
        distance={
          node.type === 'NeutronStar' ? 55 :
          node.type === 'Star' ? 52 :
          node.type === 'BlackHole' ? 38 : 24
        }
        decay={2}
      />

      {node.type === 'Nebula' && (
        <NebulaCloud radius={radius} color={color} locked={locked} />
      )}

      <mesh
        ref={meshRef}
        onClick={() => selectNode(node.id)}
        onPointerOver={() => {
          setHovered(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHovered(false)
          document.body.style.cursor = 'default'
        }}
      >
        <sphereGeometry args={[radius, 128, 128]} />
        {renderMaterial()}
      </mesh>

      {node.type === 'Planet' && (
        <>
          {planetClouds && <PlanetClouds radius={radius} texture={planetClouds} locked={locked} />}
          <Atmosphere radius={radius} color={glowColor} active={isActive} locked={locked} />
          <PlanetRingSystem radius={radius} color={glowColor} completed={isCompleted} locked={locked} />
        </>
      )}

      {node.type === 'Star' && (
        <>
          <Atmosphere radius={radius} color={glowColor} active={!locked} locked={locked} />
          <SolarCorona radius={radius} color={glowColor} locked={locked} />
        </>
      )}

      {node.type === 'NeutronStar' && (
        <>
          <Atmosphere radius={radius} color={glowColor} active={!locked} locked={locked} />
          <mesh rotation={[Math.PI / 2.8, 0, 0]}>
            <torusGeometry args={[radius * 1.75, 0.04, 12, 128]} />
            <meshBasicMaterial
              color={glowColor}
              transparent
              opacity={locked ? 0.28 : 0.78}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </>
      )}

      {node.type === 'BlackHole' && (
        <>
          <mesh ref={diskRef} rotation={[Math.PI / 2.15, 0.18, 0]}>
            <torusGeometry args={[radius * 1.85, 0.18, 20, 180]} />
            <meshBasicMaterial
              color="#ff9f1c"
              transparent
              opacity={locked ? 0.25 : 0.82}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>

          <mesh ref={secondDiskRef} rotation={[Math.PI / 2.65, -0.28, 0]}>
            <torusGeometry args={[radius * 2.25, 0.095, 20, 180]} />
            <meshBasicMaterial
              color="#fef3c7"
              transparent
              opacity={locked ? 0.18 : 0.48}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>

          <mesh scale={1.18}>
            <sphereGeometry args={[radius, 96, 96]} />
            <meshBasicMaterial
              color="#000000"
              transparent
              opacity={locked ? 0.86 : 0.98}
              depthWrite={false}
            />
          </mesh>
        </>
      )}

      {(isActive || isCompleted) && node.type !== 'BlackHole' && (
        <OrbitalParticles radius={radius} color={glowColor} />
      )}
    </group>
  )
}