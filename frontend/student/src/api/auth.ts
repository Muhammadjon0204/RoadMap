import client from './client'
import type { LoginResponse } from '../types'

export const authApi = {
  async login(email: string, password: string): Promise<LoginResponse> {
    const { data } = await client.post('/auth/login', { email, password })
    return data.value ?? data
  },

  async register(firstName: string, lastName: string, email: string, password: string) {
    const { data } = await client.post('/auth/register', { firstName, lastName, email, password })
    return data.value ?? data
  },
}
