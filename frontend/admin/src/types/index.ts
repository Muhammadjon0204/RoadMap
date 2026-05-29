export type SpaceObjectType = 'Planet' | 'Star' | 'BlackHole' | 'NeutronStar' | 'Nebula'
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
  phaseNumber: number
  orderInPhase: number
  coordinateX: number
  coordinateY: number
  coordinateZ: number
  iconCode: string
  color: string
  glowColor: string
  isPublished: boolean
  publishedAt: string | null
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

export interface ApiResult<T> {
  isSuccess: boolean
  value?: T
  error?: { code: string; message: string }
}