import client from './client'
import type { UserProgress } from '../types'

export const progressApi = {
  async start(objectId: string) {
    const { data } = await client.post(`/progress/start/${objectId}`)
    return data.value ?? data
  },

  async complete(objectId: string) {
    const { data } = await client.post(`/progress/complete/${objectId}`)
    return data.value ?? data
  },

  async getMyProgress(): Promise<UserProgress[]> {
    const { data } = await client.get('/progress/me')
    if (Array.isArray(data)) return data
    if (Array.isArray(data.value)) return data.value
    return []
  },
}
