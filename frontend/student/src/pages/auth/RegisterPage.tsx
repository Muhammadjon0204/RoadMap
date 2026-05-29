import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { authApi } from '../../api/auth'
import { useAuthStore } from '../../store/auth'

const STAR_COUNT = 80

const stars = Array.from({ length: STAR_COUNT }, (_, i) => ({
  id: i,
  top: `${Math.random() * 100}%`,
  left: `${Math.random() * 100}%`,
  size: Math.random() * 1.5 + 0.5,
  opacity: Math.random() * 0.5 + 0.1,
  delay: `${Math.random() * 4}s`,
  duration: `${Math.random() * 3 + 2}s`,
}))

export default function RegisterPage() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('Пароли не совпадают')
      return
    }

    setLoading(true)
    try {
      await authApi.register(form.firstName, form.lastName, form.email, form.password)
      const res = await authApi.login(form.email, form.password)
      setAuth(res.accessToken, {
        id: res.userId,
        email: form.email,
        firstName: form.firstName,
        lastName: form.lastName,
        role: res.role,
      })
      navigate('/welcome')
    } catch {
      setError('Ошибка при регистрации. Попробуйте снова.')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-8" style={{ background: '#070818' }}>
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {stars.map((star) => (
          <div
            key={star.id}
            className="absolute rounded-full bg-white"
            style={{
              top: star.top,
              left: star.left,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
              animation: `twinkle ${star.duration} ${star.delay} infinite`,
            }}
          />
        ))}
      </div>

      <div className="relative max-w-md w-full mx-4">
        <div
          className="absolute -inset-1 rounded-2xl opacity-30 blur-xl"
          style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}
        />
        <div
          className="relative rounded-2xl p-8 border"
          style={{ background: '#0F0E2A', borderColor: 'rgba(99,102,241,0.4)' }}
        >
          <div className="flex flex-col items-center mb-6">
            <div
              className="w-14 h-14 rounded-xl flex items-center justify-center text-white font-bold text-xl mb-4"
              style={{ background: 'linear-gradient(135deg, #4f46e5, #7e22ce)' }}
            >
              C#
            </div>
            <h1 className="text-2xl font-bold text-white">Создать аккаунт</h1>
            <p className="text-indigo-400 text-sm mt-1">Начни своё космическое путешествие</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <input
                name="firstName"
                type="text"
                placeholder="Имя"
                value={form.firstName}
                onChange={handleChange}
                required
                className="px-4 py-3 rounded-lg text-white text-sm outline-none"
                style={inputStyle}
              />
              <input
                name="lastName"
                type="text"
                placeholder="Фамилия"
                value={form.lastName}
                onChange={handleChange}
                required
                className="px-4 py-3 rounded-lg text-white text-sm outline-none"
                style={inputStyle}
              />
            </div>

            <input
              name="email"
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              required
              className="px-4 py-3 rounded-lg text-white text-sm outline-none"
              style={inputStyle}
            />

            <div className="relative">
              <input
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Пароль"
                value={form.password}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 pr-12 rounded-lg text-white text-sm outline-none"
                style={inputStyle}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <input
              name="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              placeholder="Подтвердить пароль"
              value={form.confirmPassword}
              onChange={handleChange}
              required
              className="px-4 py-3 rounded-lg text-white text-sm outline-none"
              style={inputStyle}
            />

            {error && (
              <div
                className="px-4 py-3 rounded-lg text-sm"
                style={{
                  background: 'rgba(239,68,68,0.1)',
                  border: '1px solid rgba(239,68,68,0.3)',
                  color: '#f87171',
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg font-medium text-white transition-colors disabled:opacity-50 flex items-center justify-center gap-2 mt-1"
              style={{ background: '#4f46e5' }}
            >
              {loading && (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              )}
              {loading ? 'Регистрация...' : 'Зарегистрироваться'}
            </button>
          </form>

          <p className="text-center text-sm mt-6" style={{ color: 'rgba(255,255,255,0.4)' }}>
            Уже есть аккаунт?{' '}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 transition-colors">
              Войти
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
