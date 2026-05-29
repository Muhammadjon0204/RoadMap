import axios from 'axios'

const client = axios.create({
  baseURL: 'http://localhost:5120/api',
})

client.interceptors.request.use((config) => {
  // Читаем из zustand persist ('auth' ключ) или напрямую из 'token'
  let token: string | null = null
  try {
    const stored = localStorage.getItem('auth')
    const parsed = stored ? JSON.parse(stored) : null
    token = parsed?.state?.token ?? parsed?.token ?? null
  } catch {
    // ignore JSON parse errors
  }
  if (!token) token = localStorage.getItem('token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth')
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default client
