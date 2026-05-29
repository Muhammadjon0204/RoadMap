import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { LineSegments } from 'three'
import type { SpaceObject } from '../../types'

interface NodeConnectionsProps {
  nodes: SpaceObject[]
  coordinateScale?: number
}

const PHASE_COLORS: Record<number, string> = {
  1: '#818CF8',
  2: '#67E8F9',
  3: '#86EFAC',
  4: '#FCA5A5',
  5: '#FCD34D',
}

function ConnectionLine({
  geometry,
  color,
  opacity,
  animated,
}: {
  geometry: THREE.BufferGeometry
  color: string
  opacity: number
  animated: boolean
}) {
  const ref = useRef<LineSegments>(null)

  useFrame(({ clock }) => {
    if (!ref.current) return

    const material = ref.current.material as THREE.LineBasicMaterial

    if (animated) {
      material.opacity = opacity + Math.sin(clock.elapsedTime * 2.4) * 0.18
    } else {
      material.opacity = opacity
    }
  })

  return (
    <lineSegments ref={ref} geometry={geometry}>
      <lineBasicMaterial
        color={color}
        transparent
        opacity={opacity}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </lineSegments>
  )
}

export function NodeConnections({ nodes, coordinateScale = 18 }: NodeConnectionsProps) {
  const lines = useMemo(() => {
    const byPhase: Record<number, SpaceObject[]> = {}

    for (const node of nodes) {
      if (!byPhase[node.phaseNumber]) byPhase[node.phaseNumber] = []
      byPhase[node.phaseNumber].push(node)
    }

    const pairs: Array<{
      from: SpaceObject
      to: SpaceObject
      bothDone: boolean
      active: boolean
      locked: boolean
    }> = []

    for (const phase of Object.values(byPhase)) {
      const sorted = [...phase].sort((a, b) => a.orderInPhase - b.orderInPhase)

      for (let i = 0; i < sorted.length - 1; i++) {
        const from = sorted[i]
        const to = sorted[i + 1]

        pairs.push({
          from,
          to,
          bothDone: from.status === 'Completed' && to.status === 'Completed',
          active: from.status === 'InProgress' || to.status === 'InProgress',
          locked: from.status === 'Locked' || to.status === 'Locked',
        })
      }
    }

    return pairs.map(({ from, to, bothDone, active, locked }) => {
      const points = [
        new THREE.Vector3(
          from.coordinateX / coordinateScale,
          from.coordinateY / coordinateScale,
          from.coordinateZ / coordinateScale,
        ),
        new THREE.Vector3(
          to.coordinateX / coordinateScale,
          to.coordinateY / coordinateScale,
          to.coordinateZ / coordinateScale,
        ),
      ]

      const geometry = new THREE.BufferGeometry().setFromPoints(points)
      const phaseColor = PHASE_COLORS[from.phaseNumber] || '#818CF8'

      const color = bothDone || active ? phaseColor : '#ffffff'
      const opacity = locked ? 0.035 : bothDone ? 0.62 : active ? 0.48 : 0.08

      return {
        geometry,
        color,
        opacity,
        animated: active || bothDone,
        id: `${from.id}-${to.id}`,
      }
    })
  }, [nodes, coordinateScale])

  return (
    <>
      {lines.map(({ geometry, color, opacity, animated, id }) => (
        <ConnectionLine
          key={id}
          geometry={geometry}
          color={color}
          opacity={opacity}
          animated={animated}
        />
      ))}
    </>
  )
}