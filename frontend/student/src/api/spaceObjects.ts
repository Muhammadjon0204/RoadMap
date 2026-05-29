import client from './client'
import type { SpaceObject } from '../types'

export const spaceObjectsApi = {
  async getSpiral(): Promise<SpaceObject[]> {
    const { data } = await client.get('/space-objects/spiral')
    if (Array.isArray(data)) return data
    if (Array.isArray(data.value)) return data.value
    if (Array.isArray(data.value?.items)) return data.value.items
    if (Array.isArray(data.items)) return data.items
    return []
  },

  async getById(id: string): Promise<SpaceObject> {
    const { data } = await client.get(`/space-objects/${id}`)
    return data.value ?? data
  },
}
