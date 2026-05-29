import client from './client'
import type { SpaceObject, Material } from '../types'

export const spaceObjectsApi = {
    getAll: async (): Promise<SpaceObject[]> => {
        const { data } = await client.get('/space-objects/admin')
        console.log('Admin response:', data)
        // бэкенд возвращает { isSuccess, value: [...] } или { items: [...] } или сам массив
        if (Array.isArray(data)) return data
        if (Array.isArray(data.value)) return data.value
        if (Array.isArray(data.items)) return data.items
        if (Array.isArray(data.value?.items)) return data.value.items
        return []
    },
    getById: async (id: string): Promise<SpaceObject> => {
        const { data } = await client.get(`/space-objects/${id}`)
        return data.value
    },
    create: async (payload: Partial<SpaceObject>): Promise<SpaceObject> => {
        const { data } = await client.post('/space-objects', payload)
        return data.value
    },
    update: async (id: string, payload: Partial<SpaceObject>): Promise<SpaceObject> => {
        const { data } = await client.put(`/space-objects/${id}`, payload)
        return data.value
    },
    publish: async (id: string): Promise<void> => {
        await client.post(`/space-objects/${id}/publish`)
    },
    delete: async (id: string): Promise<void> => {
        await client.delete(`/space-objects/${id}`)
    },
    addMaterial: async (id: string, payload: Partial<Material>): Promise<void> => {
        await client.post(`/space-objects/${id}/materials`, payload)
    },
}