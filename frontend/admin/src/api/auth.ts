import client from './client'
import type { LoginResponse, User } from '../types'

export const authApi = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const { data } = await client.post('/auth/login', { email, password })
    return data.value ?? data
  },
  me: async (): Promise<User> => {
    const { data } = await client.get('/auth/me')
    return data.value ?? data
  },
}