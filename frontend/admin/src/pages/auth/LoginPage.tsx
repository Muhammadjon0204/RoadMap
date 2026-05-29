import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authApi } from '../../api/auth'
import { useAuthStore } from '../../store/auth'
import type { User } from '../../types'

export default function LoginPage() {
    const navigate = useNavigate()
    const setAuth = useAuthStore(s => s.setAuth)
    const [email, setEmail] = useState('admin@space.dev')
    const [password, setPassword] = useState('Admin123!')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        try {
            const res = await authApi.login(email, password)
            if (!res?.accessToken) { setError('Токен не получен'); return }

            const user: User = {
                id: res.userId,
                email: email,
                firstName: 'Admin',
                lastName: '',
                role: res.role,
            }

            setAuth(res.accessToken, user)
            navigate('/nodes')
        } catch (err) {
            console.error(err)
            setError('Неверный email или пароль')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-[#070818] flex items-center justify-center p-4">
            {/* Stars background */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                {Array.from({ length: 80 }).map((_, i) => (
                    <div
                        key={i}
                        className="absolute rounded-full bg-white"
                        style={{
                            width: Math.random() * 2 + 0.5 + 'px',
                            height: Math.random() * 2 + 0.5 + 'px',
                            left: Math.random() * 100 + '%',
                            top: Math.random() * 100 + '%',
                            opacity: Math.random() * 0.7 + 0.1,
                        }}
                    />
                ))}
            </div>

            <div className="relative w-full max-w-md">
                {/* Glow */}
                <div className="absolute -inset-1 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl blur-xl opacity-30" />

                <div className="relative bg-[#0F0E2A] border border-indigo-900/40 rounded-2xl p-8">
                    {/* Logo */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-700 mb-4 text-white font-bold text-xl">
                            C#
                        </div>
                        <h1 className="text-2xl font-bold text-white">SpaceLearning</h1>
                        <p className="text-indigo-400 text-sm mt-1">Admin Panel</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-indigo-300 mb-1.5">
                                Email
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-white/30 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                                placeholder="admin@space.dev"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-indigo-300 mb-1.5">
                                Пароль
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-white/30 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        {error && (
                            <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-2.5 text-red-400 text-sm">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-lg transition flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Вход...
                                </>
                            ) : 'Войти в систему'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}