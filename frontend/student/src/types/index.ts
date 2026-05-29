export type SpaceObjectType = 'Planet' | 'Star' | 'BlackHole' | 'NeutronStar' | 'Nebula'
export type SpaceObjectStatus = 'Locked' | 'Available' | 'InProgress' | 'Completed'
export type ContentType = 'Video' | 'Markdown' | 'Link' | 'Quiz'

export interface Material {
  id: string
  title: string
  contentType: ContentType
  url: string
  markdownContent: string
  durationMinutes: number
  order: number
}

export interface SpaceObject {
  id: string
  title: string
  description: string
  type: SpaceObjectType
  status: SpaceObjectStatus
  phaseNumber: number
  orderInPhase: number
  coordinateX: number
  coordinateY: number
  coordinateZ: number
  iconCode: string
  color: string
  glowColor: string
  isPublished: boolean
  materialCount: number
  isAccessible: boolean
  materials?: Material[]
}

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: string
}

export interface LoginResponse {
  accessToken: string
  expiresAt: string
  userId: string
  role: string
}

export interface UserProgress {
  spaceObjectId: string
  status: 'NotStarted' | 'InProgress' | 'Completed'
  startedAt: string | null
  completedAt: string | null
}
